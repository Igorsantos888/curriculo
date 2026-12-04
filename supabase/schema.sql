create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  target_role text,
  email text,
  phone text,
  city text,
  linkedin text,
  summary text,
  experiences jsonb default '[]'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.documents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  title text not null,
  type text not null,
  template_id text not null,
  payload jsonb not null,
  is_pro boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;
alter table public.documents enable row level security;

create policy "Usuários gerenciam o próprio perfil" on public.profiles
  for all using (auth.uid() = id);

create policy "Usuários gerenciam seus documentos" on public.documents
  for all using (auth.uid() = user_id);
