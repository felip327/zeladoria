# Zeladoria Patrimônio — MVP (Exercício Individual • Aluno 06)

## 1. Problema real (situação-problema)

Equipamentos danificados nas salas de aula (cadeiras, projetores, tomadas) demoram a ser consertados por falta de registro visual.

## 2. Solução proposta

Aplicativo híbrido mobile-first em que qualquer aluno ou funcionário abre um **chamado predial com foto**, informando sala/bloco e descrição. A equipe de manutenção acompanha a lista de pendências e marca cada chamado como resolvido.

## 3. Escopo do MVP

| Recurso | Entrega no MVP |
| --- | --- |
| Autenticação | Login / Cadastro com Supabase Auth |
| CRUD | Criar, listar, marcar como resolvido e excluir chamados (`chamados_prediais`) |
| Hardware nativo | Câmera — `@capacitor/camera` |
| Segurança | RLS ativado: cada usuário só acessa os próprios chamados |
| Fora do escopo (versões futuras) | Perfil de gestor, notificações, Supabase Storage para fotos, filtros e relatórios |

## 4. Stack

- React + Vite
- Tailwind CSS
- Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/camera`)
- Supabase (`@supabase/supabase-js`)

## 5. Jornada de telas (protótipo mobile-first)

1. **Login** — e-mail e senha, com opção de cadastro.
2. **Lista de Pendências** — feed dos chamados (CRUD): status, foto anexada, marcar resolvido e excluir.
3. **Abrir Chamado com Foto** — sala/bloco, descrição e captura da foto pela câmera nativa.

Fluxo: `Login → Lista de Pendências → Abrir Chamado com Foto → Lista de Pendências`

## 6. Modelagem Supabase

Arquivo completo (com RLS): [`supabase/schema.sql`](supabase/schema.sql)

```sql
create table chamados_prediais (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  sala_bloco text not null,
  descricao text not null,
  foto_base64 text,
  resolvido boolean default false
);
```

## 7. Como rodar

```bash
npm install
cp .env.example .env   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

Sem o `.env`, o app roda em modo protótipo com dados fictícios.

### Build mobile (Capacitor)

```bash
npm run build
npx cap add android
npx cap sync
npx cap open android
```

## 8. Repositório

`mvp-aluno06-zeladoria-patrimonio` — visibilidade: público.
