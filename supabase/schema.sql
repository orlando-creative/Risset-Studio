-- ============================================================================
-- RISSET STUDIO — Esquema de Supabase para solicitudes de contacto
-- Ejecutar en Supabase Dashboard → SQL Editor
-- ============================================================================

-- Extensión para UUID (habitualmente ya habilitada en Supabase)
create extension if not exists pgcrypto;

-- Tabla principal de solicitudes
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  business_name text,
  email text not null,
  phone text not null,
  service text not null,
  budget text,
  message text not null,
  privacy_accepted boolean not null default false,
  created_at timestamptz not null default now(),

  -- Validaciones del lado del servidor
  constraint contact_requests_full_name_len check (char_length(trim(full_name)) between 3 and 120),
  constraint contact_requests_business_name_len check (business_name is null or char_length(business_name) <= 120),
  constraint contact_requests_email_format check (
    char_length(email) <= 160
    and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  constraint contact_requests_phone_len check (char_length(regexp_replace(phone, '\D', '', 'g')) between 7 and 15),
  constraint contact_requests_service_len check (char_length(trim(service)) between 3 and 100),
  constraint contact_requests_budget_len check (budget is null or char_length(budget) <= 100),
  constraint contact_requests_message_len check (char_length(trim(message)) between 15 and 2000),
  constraint contact_requests_privacy_required check (privacy_accepted = true)
);

-- Índice para consultar las solicitudes más recientes desde el panel privado
create index if not exists contact_requests_created_at_idx
  on public.contact_requests (created_at desc);

-- Habilitar Row Level Security (RLS)
alter table public.contact_requests enable row level security;

-- Eliminar política previa si se vuelve a ejecutar este script
drop policy if exists "Permitir insercion publica controlada" on public.contact_requests;

-- Única política pública: solo permitir INSERT validado (nunca SELECT, UPDATE ni DELETE)
create policy "Permitir insercion publica controlada"
  on public.contact_requests
  for insert
  to anon, authenticated
  with check (
    privacy_accepted = true
    and char_length(trim(full_name)) between 3 and 120
    and char_length(trim(message)) between 15 and 2000
    and char_length(trim(service)) between 3 and 100
    and char_length(email) <= 160
  );

-- Garantizar privilegios mínimos explícitos
revoke all on table public.contact_requests from anon, authenticated;
grant insert on table public.contact_requests to anon, authenticated;

-- Nota de seguridad:
-- * Los visitantes NO pueden leer, editar ni eliminar solicitudes existentes.
-- * Para revisar las solicitudes enviadas, usa Supabase Dashboard (Table Editor)
--   o un backend privado que utilice la clave service_role (nunca en el frontend).
