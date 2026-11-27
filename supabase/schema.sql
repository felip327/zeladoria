-- Zeladoria Patrimônio — modelagem mínima (Supabase / PostgreSQL)
-- Rode no SQL Editor do Supabase.

create table if not exists chamados_prediais (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  sala_bloco text not null,
  descricao text not null,
  foto_base64 text,
  resolvido boolean default false
);

-- Segurança (RLS): cada usuário só enxerga e altera os próprios chamados.
alter table chamados_prediais enable row level security;

create policy "Usuário lê seus chamados"
  on chamados_prediais for select
  using (auth.uid() = user_id);

create policy "Usuário cria seus chamados"
  on chamados_prediais for insert
  with check (auth.uid() = user_id);

create policy "Usuário atualiza seus chamados"
  on chamados_prediais for update
  using (auth.uid() = user_id);

create policy "Usuário remove seus chamados"
  on chamados_prediais for delete
  using (auth.uid() = user_id);
