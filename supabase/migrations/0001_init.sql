-- Extensões
create extension if not exists unaccent;
create extension if not exists pg_trgm;

-- unaccent é STABLE; wrapper IMMUTABLE para uso em coluna gerada
-- (dicionário padrão é estável na prática; padrão recomendado pela Supabase)
create or replace function public.f_unaccent(text) returns text
language sql immutable strict parallel safe as $$ select public.unaccent($1) $$;

-- Tipos
create type character_t as enum ('jason','lucia','both');
create type status_t as enum ('draft','pending','approved','rejected');
create type confidence_t as enum ('confirmed','community','unverified');
create type role_t as enum ('user','moderator','admin');

-- Perfis
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar_url text,
  role role_t not null default 'user',
  xp int not null default 0,
  reputation int not null default 0,
  spoiler_chapter int not null default 0,   -- até qual capítulo pode ver
  locale text not null default 'pt-BR',
  created_at timestamptz default now()
);

-- Estrutura da campanha
create table chapters (
  id serial primary key,
  number int unique not null,               -- 1..5
  slug text unique not null,
  title_pt text not null, title_en text not null,
  summary_pt text, summary_en text
);

create table missions (
  id text primary key,
  chapter_id int references chapters not null,
  order_index int not null,
  slug text unique not null,
  title_pt text not null, title_en text not null,
  summary_pt text, summary_en text,
  character character_t not null,
  giver text,                               -- quem passa a missão
  location text,
  is_optional boolean default false,
  cover_url text,
  status status_t default 'approved',
  confidence confidence_t default 'unverified',
  search tsvector generated always as (
    to_tsvector('simple', public.f_unaccent(coalesce(title_pt,'')||' '||coalesce(title_en,'')||' '||coalesce(summary_pt,'')))
  ) stored,
  created_at timestamptz default now(),
  unique (chapter_id, order_index)
);
create index on missions using gin(search);

-- Variáveis ocultas que definem o final
create table flags (
  key text primary key,                     -- ex: 'relationship', 'criminal_profile', 'loyalty_x'
  label_pt text not null, label_en text not null,
  kind text not null check (kind in ('score','boolean')),
  min_value int default -100, max_value int default 100,
  default_value int default 0
);

-- Ponto de decisão dentro de uma missão
create table decisions (
  id text primary key,
  mission_id text references missions on delete cascade not null,
  order_index int not null,
  prompt_pt text not null, prompt_en text not null,
  kind text not null check (kind in ('dialogue','action','approach','timed','hidden')),
  impact int not null default 1 check (impact between 1 and 5),  -- estrelas
  status status_t default 'approved',
  confidence confidence_t default 'unverified'
);

create table options (
  id text primary key,
  decision_id text references decisions on delete cascade not null,
  label_pt text not null, label_en text not null,
  consequence_pt text, consequence_en text,  -- o que acontece na hora
  long_term_pt text, long_term_en text,      -- o que muda depois
  video_url text,                            -- YouTube com timestamp
  pick_rate numeric(5,2) default 0,          -- % da comunidade (calculado)
  status status_t default 'approved',
  confidence confidence_t default 'unverified'
);

-- Efeitos de cada opção
create table option_effects (
  option_id text references options on delete cascade,
  flag_key text references flags,
  delta int not null,                        -- score: soma; boolean: 1 = true, 0 = false
  primary key (option_id, flag_key)
);

create table option_unlocks (                -- liga escolha a missão desbloqueada/bloqueada
  option_id text references options on delete cascade,
  mission_id text references missions on delete cascade,
  effect text not null check (effect in ('unlocks','locks','alters')),
  note_pt text, note_en text,
  primary key (option_id, mission_id)
);

-- Finais
create table endings (
  id text primary key,
  slug text unique not null,
  title_pt text not null, title_en text not null,
  description_pt text, description_en text,
  priority int not null default 0,           -- maior vence em empate
  is_canon boolean default false,
  rarity numeric(5,2) default 0,
  status status_t default 'approved',
  confidence confidence_t default 'unverified'
);

create table ending_conditions (
  id serial primary key,
  ending_id text references endings on delete cascade,
  flag_key text references flags,
  op text not null check (op in ('>=','<=','=','>','<')),
  value int not null
);

-- Progresso do jogador (cada campanha = uma run)
create table runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete cascade not null,
  name text not null default 'Minha campanha',
  is_public boolean default false,
  share_slug text unique default substr(md5(random()::text),1,8),
  predicted_ending text references endings,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table run_picks (
  run_id uuid references runs on delete cascade,
  decision_id text references decisions on delete cascade,
  option_id text references options on delete cascade not null,
  picked_at timestamptz default now(),
  primary key (run_id, decision_id)
);

-- Comunidade
create table submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles not null,
  type text not null check (type in ('new_mission','new_decision','new_option','correction','new_ending')),
  target_id text,                            -- registro corrigido, se houver
  payload jsonb not null,                    -- validado por Zod
  evidence_url text not null,                -- vídeo/print obrigatório
  status status_t default 'pending',
  score int default 0,
  reviewer_id uuid references profiles,
  review_note text,
  created_at timestamptz default now()
);

create table votes (
  user_id uuid references profiles on delete cascade,
  submission_id uuid references submissions on delete cascade,
  value smallint not null check (value in (-1, 1)),
  primary key (user_id, submission_id)
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete cascade not null,
  target_type text not null check (target_type in ('mission','decision','option','ending')),
  target_id text not null,
  body text not null check (char_length(body) between 1 and 1000),
  has_spoiler boolean default false,
  parent_id uuid references comments on delete cascade,
  is_hidden boolean default false,
  created_at timestamptz default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles,
  target_type text not null, target_id text not null,
  reason text not null,
  resolved boolean default false,
  created_at timestamptz default now()
);

-- Gamificação
create table achievements (
  key text primary key,
  title_pt text not null, title_en text not null,
  description_pt text, description_en text,
  xp int not null default 50,
  icon text not null
);

create table user_achievements (
  user_id uuid references profiles on delete cascade,
  achievement_key text references achievements,
  unlocked_at timestamptz default now(),
  primary key (user_id, achievement_key)
);

create table audit_log (
  id bigserial primary key,
  actor_id uuid references profiles,
  action text not null,
  entity text not null, entity_id text,
  diff jsonb,
  created_at timestamptz default now()
);

-- Estatística de escolhas (atualizada a cada 15 min via pg_cron)
create materialized view option_stats as
select o.id as option_id,
       count(rp.*) as picks,
       round(100.0 * count(rp.*) / nullif(sum(count(rp.*)) over (partition by o.decision_id),0), 2) as pct
from options o left join run_picks rp on rp.option_id = o.id
group by o.id, o.decision_id;
