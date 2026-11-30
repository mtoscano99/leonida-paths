# Leonida Paths

Site de fãs que mapeia todas as escolhas da campanha do GTA 6: missões, decisões,
consequências e finais, com simulador "Qual vai ser o meu final?", comparador de
caminhos, sistema de spoilers, comunidade com votação e moderação.

**Projeto de fãs, sem afiliação com a Rockstar Games ou a Take-Two Interactive.
GTA e Grand Theft Auto são marcas de seus respectivos donos.**

## Stack

Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 ·
Framer Motion · React Flow (@xyflow/react) + elkjs · Zustand · TanStack Query ·
React Hook Form + Zod · Supabase (Postgres + Auth + Storage) · next-intl (pt-BR/en) ·
Vitest · PWA.

## Rodando local

```bash
npm install
npm run dev        # sem Supabase: roda com os dados-semente embutidos
npm test           # testes do motor de finais (lib/engine)
npm run build      # build de produção
```

## Supabase (opcional em dev)

1. Crie um projeto no Supabase (free).
2. No SQL Editor, rode `supabase/migrations/0001_init.sql`, depois
   `supabase/migrations/0002_rls.sql`, depois `supabase/seed.sql`.
3. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL`
   e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Em Authentication → Providers, ative Google, Discord e E-mail (magic link),
   com redirect para `<site>/auth/callback`.

Sem essas variáveis o site funciona em modo visitante: mapa, simulador,
comparador, spoilers, busca, SEO e PWA. Contas, envios, votos e admin ligam
quando o banco é conectado.

## Conteúdo e fontes

O conteúdo inicial foi levantado em guias públicos de walkthrough (links em
`src/lib/data/sources.ts` e exibidos em cada decisão/final). Níveis de
confiança: `confirmed` (coberto por guia estabelecido), `community` (reportado,
não confirmado), `unverified` (a validar). A comunidade envia ramificações com
prova em vídeo e a moderação aprova — aí o conteúdo passa a vir do banco.

## Motor de finais

`src/lib/engine/endings.ts` é uma função TypeScript pura (cliente e servidor),
com testes em `endings.test.ts`. As flags modelam a mecânica real do jogo:
relação Jason & Lucia, Family Savings (BuckMe) e perfil criminal de cada um.

## Deploy

Vercel (free): importe o repositório e faça deploy. Defina
`NEXT_PUBLIC_SITE_URL` e, quando houver, as chaves do Supabase.


Deploy: Vercel (branch main).
