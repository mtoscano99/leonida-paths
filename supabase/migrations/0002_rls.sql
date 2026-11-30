-- RLS conforme spec (seção 4). Função auxiliar is_mod().
create or replace function public.is_mod()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role in ('moderator','admin')
  );
$$;

alter table profiles enable row level security;
alter table chapters enable row level security;
alter table missions enable row level security;
alter table flags enable row level security;
alter table decisions enable row level security;
alter table options enable row level security;
alter table option_effects enable row level security;
alter table option_unlocks enable row level security;
alter table endings enable row level security;
alter table ending_conditions enable row level security;
alter table runs enable row level security;
alter table run_picks enable row level security;
alter table submissions enable row level security;
alter table votes enable row level security;
alter table comments enable row level security;
alter table reports enable row level security;
alter table achievements enable row level security;
alter table user_achievements enable row level security;
alter table audit_log enable row level security;

-- Conteúdo: todos leem o aprovado; moderador lê tudo; escrita só mod/admin
create policy "read approved chapters" on chapters for select using (true);
create policy "write chapters mod" on chapters for all using (is_mod()) with check (is_mod());

create policy "read approved missions" on missions for select using (status = 'approved' or is_mod());
create policy "write missions mod" on missions for all using (is_mod()) with check (is_mod());

create policy "read flags" on flags for select using (true);
create policy "write flags mod" on flags for all using (is_mod()) with check (is_mod());

create policy "read approved decisions" on decisions for select using (status = 'approved' or is_mod());
create policy "write decisions mod" on decisions for all using (is_mod()) with check (is_mod());

create policy "read approved options" on options for select using (status = 'approved' or is_mod());
create policy "write options mod" on options for all using (is_mod()) with check (is_mod());

create policy "read effects" on option_effects for select using (true);
create policy "write effects mod" on option_effects for all using (is_mod()) with check (is_mod());

create policy "read unlocks" on option_unlocks for select using (true);
create policy "write unlocks mod" on option_unlocks for all using (is_mod()) with check (is_mod());

create policy "read approved endings" on endings for select using (status = 'approved' or is_mod());
create policy "write endings mod" on endings for all using (is_mod()) with check (is_mod());

create policy "read conditions" on ending_conditions for select using (true);
create policy "write conditions mod" on ending_conditions for all using (is_mod()) with check (is_mod());

create policy "read achievements" on achievements for select using (true);
create policy "write achievements mod" on achievements for all using (is_mod()) with check (is_mod());

-- Perfis
create policy "read profiles" on profiles for select using (true);
create policy "update own profile" on profiles for update using (id = auth.uid());
create policy "admin write profiles" on profiles for all using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Runs e picks: dono, ou público
create policy "read runs" on runs for select using (user_id = auth.uid() or is_public);
create policy "write own runs" on runs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "read run_picks" on run_picks for select using (
  exists (select 1 from runs r where r.id = run_id and (r.user_id = auth.uid() or r.is_public))
);
create policy "write own run_picks" on run_picks for all using (
  exists (select 1 from runs r where r.id = run_id and r.user_id = auth.uid())
) with check (
  exists (select 1 from runs r where r.id = run_id and r.user_id = auth.uid())
);

-- Submissions: todos veem pending e approved; dono vê as suas; insert logado; status só mod
create policy "read submissions" on submissions for select using (status in ('pending','approved') or user_id = auth.uid() or is_mod());
create policy "insert submissions" on submissions for insert with check (user_id = auth.uid());
create policy "moderate submissions" on submissions for update using (is_mod()) with check (is_mod());

-- Votos: todos leem; logado vota 1x, nunca no próprio envio
create policy "read votes" on votes for select using (true);
create policy "insert vote" on votes for insert with check (
  user_id = auth.uid() and not exists (select 1 from submissions s where s.id = submission_id and s.user_id = auth.uid())
);
create policy "change own vote" on votes for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own vote" on votes for delete using (user_id = auth.uid());

-- Comentários
create policy "read comments" on comments for select using (not is_hidden or is_mod() or user_id = auth.uid());
create policy "insert comment" on comments for insert with check (user_id = auth.uid());
create policy "edit own comment" on comments for update using (user_id = auth.uid() or is_mod()) with check (user_id = auth.uid() or is_mod());
create policy "delete own comment" on comments for delete using (user_id = auth.uid() or is_mod());

-- Conquistas do usuário
create policy "read user_achievements" on user_achievements for select using (true);
create policy "write own achievements" on user_achievements for insert with check (user_id = auth.uid());

-- Reports e audit
create policy "read reports mod" on reports for select using (is_mod());
create policy "insert report" on reports for insert with check (auth.uid() is not null);
create policy "resolve report mod" on reports for update using (is_mod()) with check (is_mod());
create policy "read audit mod" on audit_log for select using (is_mod());

-- Perfil automático no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, left(lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9_]', '_', 'g')), 14) || '_' || substr(new.id::text, 1, 4))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Audit log via trigger nas tabelas de conteúdo
create or replace function public.log_content_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log (actor_id, action, entity, entity_id, diff)
  values (auth.uid(), tg_op, tg_table_name, coalesce(new.id::text, old.id::text),
          case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['missions','decisions','options','endings','chapters'] loop
    execute format('drop trigger if exists audit_%I on %I; create trigger audit_%I after insert or update or delete on %I for each row execute function public.log_content_change();', t, t, t, t);
  end loop;
end $$;

-- Score das submissions = soma dos votos
create or replace function public.refresh_submission_score()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update submissions set score = coalesce((select sum(value) from votes where submission_id = coalesce(new.submission_id, old.submission_id)), 0)
  where id = coalesce(new.submission_id, old.submission_id);
  return coalesce(new, old);
end;
$$;

drop trigger if exists votes_score on votes;
create trigger votes_score after insert or update or delete on votes
  for each row execute function public.refresh_submission_score();
