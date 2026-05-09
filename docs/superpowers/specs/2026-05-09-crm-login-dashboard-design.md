# CRM Login & Dashboard — Design Spec

**Data:** 2026-05-09  
**Status:** Aprovado

---

## Visão Geral

Sistema de autenticação com três métodos de login (Google, GitHub, email/senha via Supabase) que dá acesso a um Dashboard CRM com métricas e gráfico. Interface moderna com suporte a dark/light mode.

---

## Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js (App Router) |
| Autenticação | Supabase Auth + `@supabase/ssr` |
| UI Components | Shadcn/UI |
| Gráficos | Recharts |
| Estilização | Tailwind CSS |
| Tema | next-themes |

---

## Arquitetura

- **Supabase Auth** gerencia os três métodos: Google OAuth, GitHub OAuth e email/senha. Sessões armazenadas em cookies seguros via `@supabase/ssr`.
- **Middleware Next.js** verifica a sessão em toda requisição: redireciona `/` e rotas protegidas para `/login` se não houver sessão ativa, ou para `/dashboard` se já autenticado acessando `/` ou `/login`.
- **Tela de Login** (`/login`) — página pública com formulário email/senha e botões OAuth.
- **Dashboard** (`/dashboard`) — página protegida com header, cards de métricas e gráfico.
- **Callback OAuth** (`/auth/callback`) — rota de retorno usada pelo Supabase após autenticação social.

---

## Páginas e Rotas

| Rota | Tipo | Descrição |
|------|------|-----------|
| `/` | Pública | Redireciona para `/dashboard` (autenticado) ou `/login` (não autenticado) |
| `/login` | Pública | Formulário email/senha + botões Google e GitHub |
| `/dashboard` | Protegida | Dashboard com métricas e gráfico |
| `/auth/callback` | Pública | Route Handler (`route.ts`) — processa o retorno OAuth do Supabase |

---

## Componentes

```
/components
  /auth
    LoginForm       → Formulário email/senha com validação e mensagem de erro inline
    OAuthButtons    → Botões "Entrar com Google" e "Entrar com GitHub"
  /dashboard
    MetricCard      → Card reutilizável com título, valor e ícone
    MetricsGrid     → Grade com 4 MetricCards (dados placeholder)
    Chart           → Gráfico de linha com Recharts (dados placeholder)
  /layout
    Header          → Avatar do usuário, nome, botão logout, toggle dark/light
```

---

## Dados Placeholder do Dashboard

| Card | Valor |
|------|-------|
| Total de Clientes | 1.284 |
| Novos este mês | 48 |
| Vendas do mês | R$ 32.500 |
| Taxa de conversão | 24% |

O gráfico exibirá dados mensais fictícios (últimos 6 meses).

---

## Fluxo de Autenticação

1. Usuário acessa `/dashboard` → middleware sem sessão → redireciona para `/login`
2. **Email/senha:** Supabase valida → sessão em cookie → redireciona para `/dashboard`
3. **OAuth:** Supabase redireciona para Google/GitHub → retorna para `/auth/callback` → sessão criada → redireciona para `/dashboard`
4. **Logout:** Supabase encerra sessão → redireciona para `/login`

---

## Tratamento de Erros

| Cenário | Comportamento |
|---------|--------------|
| Credenciais inválidas | Mensagem inline no formulário: "Email ou senha incorretos" |
| Falha OAuth | `/auth/callback` redireciona para `/login?error=oauth_failed` → mensagem exibida inline na tela de login |
| Sessão expirada | Middleware redireciona automaticamente para `/login` |

---

## Tema

- Dark mode e light mode com toggle no header do dashboard
- `next-themes` + Shadcn/UI com suporte nativo a ambos os temas
- Shadcn/UI usa variáveis CSS — troca de tema sem flash (SSR-safe)

---

## Testes

Nenhum teste automatizado nesta versão inicial. Foco na entrega funcional. Testes podem ser adicionados em iteração futura.

---

## Fora de Escopo (Esta Versão)

- Dados reais de CRM (clientes, vendas, tarefas)
- CRUD de usuários/clientes
- Notificações
- Perfil editável
