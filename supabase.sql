-- =====================================================================
-- NUESTRA HISTORIA · 20∞  —  Script de Supabase (pégalo completo en
-- SQL Editor → New query → Run). Es seguro volver a ejecutarlo.
-- =====================================================================

-- ---------- TABLAS ----------
create table if not exists public.memories (
  id          uuid primary key default gen_random_uuid(),
  year        int  not null,
  category    text not null,
  title       text not null,
  note        text,
  image_url   text,
  author      text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.videos (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  url          text,
  description  text,
  dedication   text,
  is_featured  boolean not null default false,
  author       text not null,
  created_at   timestamptz not null default now()
);

-- kind: 'scan' (archivo físico) | 'digital' (buzón) | 'capsule' (cápsula del tiempo)
create table if not exists public.letters (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('scan','digital','capsule')),
  title       text,
  body        text,
  image_url   text,
  to_person   text,
  open_at     timestamptz,
  author      text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.songs (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  artist       text,
  from_person  text,
  to_person    text,
  story        text,
  spotify_url  text,
  author       text not null,
  created_at   timestamptz not null default now()
);

-- kind: 'trip' (pasaporte / bucket list) | 'wish' (muro de deseos)
-- status: 'pending' | 'doing' | 'done'
create table if not exists public.wishes (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('trip','wish')),
  title       text not null,
  note        text,
  status      text not null default 'pending' check (status in ('pending','doing','done')),
  done_date   date,
  image_url   text,
  reactions   jsonb not null default '[]'::jsonb,
  replies     jsonb not null default '[]'::jsonb,
  author      text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.trivia (
  id          uuid primary key default gen_random_uuid(),
  question    text not null,
  options     jsonb not null,
  answer      int  not null,
  hint        text,
  author      text not null,
  created_at  timestamptz not null default now()
);

-- ---------- SEGURIDAD (RLS) ----------
-- La app usa la llave "anon" (sin login de Supabase; el PIN es solo una puerta
-- visual). Por eso las políticas permiten todo al rol anon. Mantén en secreto
-- la URL de la app y no publiques tus llaves en repositorios públicos.
do $$
declare t text;
begin
  foreach t in array array['memories','videos','letters','songs','wishes','trivia'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "nh_all_%1$s" on public.%1$I', t);
    execute format('create policy "nh_all_%1$s" on public.%1$I for all to anon using (true) with check (true)', t);
  end loop;
end $$;

-- ---------- TIEMPO REAL ----------
do $$
declare t text;
begin
  foreach t in array array['memories','videos','letters','songs','wishes','trivia'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- ---------- STORAGE (bucket público "memories") ----------
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do update set public = true;

drop policy if exists "nh_storage_read"   on storage.objects;
drop policy if exists "nh_storage_insert" on storage.objects;
drop policy if exists "nh_storage_update" on storage.objects;
drop policy if exists "nh_storage_delete" on storage.objects;

create policy "nh_storage_read"   on storage.objects for select to anon using (bucket_id = 'memories');
create policy "nh_storage_insert" on storage.objects for insert to anon with check (bucket_id = 'memories');
create policy "nh_storage_update" on storage.objects for update to anon using (bucket_id = 'memories');
create policy "nh_storage_delete" on storage.objects for delete to anon using (bucket_id = 'memories');

-- ---------- (OPCIONAL) VIDEO DESTACADO INICIAL ----------
insert into public.videos (title, description, dedication, is_featured, author)
select 'Video del 5.º Aniversario',
       'Ficha técnica: edítala desde la app.',
       'Dedicatoria: escríbela desde la app.',
       true, 'Sergio'
where not exists (select 1 from public.videos);
