-- Área de membros: tabelas, segurança (RLS) e armazenamento

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nome text not null,
  config jsonb not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.admins (email text primary key check (email = lower(email)));

create table public.acessos (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.produtos(id) on delete cascade,
  nome text,
  email text,
  telefone text,
  status text not null default 'ativo' check (status in ('ativo','revogado')),
  origem text not null default 'manual',
  pedido_ref text,
  criado_em timestamptz not null default now(),
  ultimo_acesso timestamptz,
  constraint acesso_tem_contato check (email is not null or telefone is not null)
);
create unique index acessos_email_uq on public.acessos (produto_id, email) where email is not null;
create unique index acessos_tel_uq on public.acessos (produto_id, telefone) where telefone is not null;
create index acessos_produto_idx on public.acessos (produto_id);

create table public.compras (
  acesso_id uuid not null references public.acessos(id) on delete cascade,
  entregavel_id text not null,
  pedido_ref text,
  criado_em timestamptz not null default now(),
  primary key (acesso_id, entregavel_id)
);

create table public.tentativas (
  id bigserial primary key,
  ip text not null,
  ts timestamptz not null default now()
);
create index tentativas_ip_ts_idx on public.tentativas (ip, ts);

create table public.setup_codes (
  email text primary key,
  hash text not null,
  usado_em timestamptz
);

-- normaliza e-mail (minúsculo) e telefone (só dígitos, sem 55 na frente)
create or replace function public.normaliza_acesso() returns trigger
language plpgsql set search_path = '' as $$
declare d text;
begin
  new.email := nullif(lower(btrim(coalesce(new.email, ''))), '');
  d := regexp_replace(coalesce(new.telefone, ''), '\D', '', 'g');
  if length(d) > 11 and left(d, 2) = '55' then d := substr(d, 3); end if;
  new.telefone := nullif(d, '');
  return new;
end $$;
create trigger acessos_normaliza before insert or update on public.acessos
for each row execute function public.normaliza_acesso();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.produtos enable row level security;
alter table public.admins enable row level security;
alter table public.acessos enable row level security;
alter table public.compras enable row level security;
alter table public.tentativas enable row level security;
alter table public.setup_codes enable row level security;

create policy "admin gerencia produtos" on public.produtos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin gerencia acessos" on public.acessos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin gerencia compras" on public.compras for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
-- admins, tentativas e setup_codes: sem política = só o servidor (service role) acessa

-- armazenamento: PDFs privados, capas públicas
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('pdfs', 'pdfs', false, 52428800, array['application/pdf']),
  ('capas', 'capas', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

create policy "admin gerencia arquivos" on storage.objects for all to authenticated
  using (bucket_id in ('pdfs','capas') and (select public.is_admin()))
  with check (bucket_id in ('pdfs','capas') and (select public.is_admin()));

insert into public.admins (email) values ('ecodigital.contato@gmail.com');
