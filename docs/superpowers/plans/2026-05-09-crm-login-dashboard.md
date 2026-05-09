# CRM Login & Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js CRM with Supabase Auth (Google, GitHub, email/password), a protected dashboard with metric cards and a line chart, and dark/light theme toggle.

**Architecture:** Next.js App Router with server components for data fetching and client components only where interactivity is required. Supabase Auth manages sessions via secure cookies using `@supabase/ssr`. A middleware layer enforces route protection before any page renders.

**Tech Stack:** Next.js 15 (App Router), Supabase Auth + `@supabase/ssr`, Shadcn/UI, Recharts, next-themes, Tailwind CSS, TypeScript.

> **Note:** Per the spec, no automated tests in this version. TDD steps are omitted.

---

## File Map

```
app/
  layout.tsx
  page.tsx
  login/page.tsx
  dashboard/page.tsx
  auth/callback/route.ts
components/
  auth/login-form.tsx
  auth/oauth-buttons.tsx
  dashboard/metric-card.tsx
  dashboard/metrics-grid.tsx
  dashboard/chart.tsx
  layout/header.tsx
lib/
  supabase/client.ts
  supabase/server.ts
middleware.ts
.env.local
```

---

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `components.json` (auto-generated)

- [ ] **Step 1: Create Next.js project**

Run inside `aula1/` directory:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --yes
```
Expected: project scaffold created with `app/`, `components/`, `public/`, `next.config.ts`, `tailwind.config.ts`.

- [ ] **Step 2: Install dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr next-themes recharts lucide-react
```
Expected: packages added to `node_modules/`.

- [ ] **Step 3: Initialize Shadcn/UI**

```bash
npx shadcn@latest init --defaults
```
When prompted, accept all defaults (New York style, zinc color). This creates `components.json` and updates `tailwind.config.ts` and `app/globals.css`.

- [ ] **Step 4: Add Shadcn/UI components**

```bash
npx shadcn@latest add button input label card separator avatar
```
Expected: components created in `components/ui/`.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: initialize Next.js project with Shadcn/UI and dependencies"
```

---

### Task 2: Environment Variables

**Files:**
- Create: `.env.local`

- [ ] **Step 1: Create Supabase project**

Go to [https://supabase.com/dashboard](https://supabase.com/dashboard), create a new project, then navigate to **Project Settings → API** and copy:
- Project URL
- `anon` public key

- [ ] **Step 2: Create `.env.local`**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace the placeholder values with those from your Supabase dashboard.

- [ ] **Step 3: Add `.env.local` to `.gitignore`**

Verify that `.gitignore` already contains `.env.local` (it should be there from `create-next-app`). If not, add it:
```
.env.local
```

- [ ] **Step 4: Configure Google OAuth in Supabase**

In Supabase dashboard → **Authentication → Providers → Google**:
1. Enable Google provider
2. Add Client ID and Client Secret from [Google Cloud Console](https://console.cloud.google.com/) (create OAuth 2.0 credentials)
3. Set Authorized redirect URI in Google Cloud to: `https://<your-supabase-project>.supabase.co/auth/v1/callback`

- [ ] **Step 5: Configure GitHub OAuth in Supabase**

In Supabase dashboard → **Authentication → Providers → GitHub**:
1. Enable GitHub provider
2. Add Client ID and Client Secret from [GitHub Developer Settings](https://github.com/settings/developers) (create OAuth App)
3. Set Authorization callback URL in GitHub to: `https://<your-supabase-project>.supabase.co/auth/v1/callback`

- [ ] **Step 6: Commit**

```bash
git add .gitignore
git commit -m "chore: add env template and gitignore for secrets"
```

---

### Task 3: Supabase Client Utilities

**Files:**
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`

- [ ] **Step 1: Create browser client**

Create `lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 2: Create server client**

Create `lib/supabase/server.ts`:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/
git commit -m "feat: add Supabase browser and server client utilities"
```

---

### Task 4: Middleware (Route Protection)

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Create middleware**

Create `middleware.ts` at the project root:
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(
      new URL(user ? '/dashboard' : '/login', request.url)
    )
  }

  if (request.nextUrl.pathname.startsWith('/dashboard') && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (request.nextUrl.pathname === '/login' && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/', '/login', '/dashboard/:path*'],
}
```

- [ ] **Step 2: Commit**

```bash
git add middleware.ts
git commit -m "feat: add Next.js middleware for route protection"
```

---

### Task 5: OAuth Callback Route Handler

**Files:**
- Create: `app/auth/callback/route.ts`

- [ ] **Step 1: Create callback handler**

Create `app/auth/callback/route.ts`:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}/dashboard`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_failed`)
}
```

- [ ] **Step 2: Commit**

```bash
git add app/auth/
git commit -m "feat: add OAuth callback Route Handler"
```

---

### Task 6: Root Layout with ThemeProvider

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css` (already set up by Shadcn/UI init — verify only)

- [ ] **Step 1: Update root layout**

Replace the contents of `app/layout.tsx`:
```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CRM Dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add ThemeProvider to root layout"
```

---

### Task 7: Login Components

**Files:**
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/oauth-buttons.tsx`

- [ ] **Step 1: Create login form**

Create `components/auth/login-form.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Email ou senha incorretos')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 2: Create OAuth buttons**

Create `components/auth/oauth-buttons.tsx`:
```typescript
'use client'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function OAuthButtons() {
  const supabase = createClient()

  async function signInWith(provider: 'google' | 'github') {
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="w-full"
        onClick={() => signInWith('google')}
        type="button"
      >
        Entrar com Google
      </Button>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => signInWith('github')}
        type="button"
      >
        Entrar com GitHub
      </Button>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/auth/
git commit -m "feat: add LoginForm and OAuthButtons components"
```

---

### Task 8: Login Page

**Files:**
- Create: `app/login/page.tsx`

- [ ] **Step 1: Create login page**

Create `app/login/page.tsx`:
```typescript
import { LoginForm } from '@/components/auth/login-form'
import { OAuthButtons } from '@/components/auth/oauth-buttons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl text-center">CRM — Entrar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error === 'oauth_failed' && (
            <p className="text-sm text-destructive text-center">
              Não foi possível autenticar. Tente novamente.
            </p>
          )}
          <LoginForm />
          <div className="flex items-center gap-2">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">ou</span>
            <Separator className="flex-1" />
          </div>
          <OAuthButtons />
        </CardContent>
      </Card>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/login/
git commit -m "feat: add login page with email/password and OAuth"
```

---

### Task 9: Dashboard Header

**Files:**
- Create: `components/layout/header.tsx`

- [ ] **Step 1: Create header**

Create `components/layout/header.tsx`:
```typescript
'use client'

import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Moon, Sun } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export function Header({ user }: { user: User }) {
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const initials = user.email?.slice(0, 2).toUpperCase() ?? 'U'
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined

  return (
    <header className="border-b bg-card px-6 py-3 flex items-center justify-between">
      <h1 className="font-semibold text-lg">CRM Dashboard</h1>
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Alternar tema"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
        <Avatar className="h-8 w-8">
          <AvatarImage src={avatarUrl} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <span className="text-sm text-muted-foreground">{user.email}</span>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          Sair
        </Button>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/
git commit -m "feat: add dashboard Header with theme toggle and logout"
```

---

### Task 10: Metric Card Components

**Files:**
- Create: `components/dashboard/metric-card.tsx`
- Create: `components/dashboard/metrics-grid.tsx`

- [ ] **Step 1: Create MetricCard**

Create `components/dashboard/metric-card.tsx`:
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string
  icon: LucideIcon
}

export function MetricCard({ title, value, icon: Icon }: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Create MetricsGrid**

Create `components/dashboard/metrics-grid.tsx`:
```typescript
import { MetricCard } from './metric-card'
import { Users, UserPlus, DollarSign, TrendingUp } from 'lucide-react'

const metrics = [
  { title: 'Total de Clientes', value: '1.284', icon: Users },
  { title: 'Novos este mês', value: '48', icon: UserPlus },
  { title: 'Vendas do mês', value: 'R$ 32.500', icon: DollarSign },
  { title: 'Taxa de conversão', value: '24%', icon: TrendingUp },
]

export function MetricsGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric) => (
        <MetricCard key={metric.title} {...metric} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/dashboard/metric-card.tsx components/dashboard/metrics-grid.tsx
git commit -m "feat: add MetricCard and MetricsGrid dashboard components"
```

---

### Task 11: Chart Component

**Files:**
- Create: `components/dashboard/chart.tsx`

- [ ] **Step 1: Create chart**

Create `components/dashboard/chart.tsx`:
```typescript
'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const data = [
  { mes: 'Dez', vendas: 18000 },
  { mes: 'Jan', vendas: 22000 },
  { mes: 'Fev', vendas: 19500 },
  { mes: 'Mar', vendas: 27000 },
  { mes: 'Abr', vendas: 30000 },
  { mes: 'Mai', vendas: 32500 },
]

export function Chart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Vendas dos últimos 6 meses</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              formatter={(value: number) =>
                `R$ ${value.toLocaleString('pt-BR')}`
              }
            />
            <Line
              type="monotone"
              dataKey="vendas"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/dashboard/chart.tsx
git commit -m "feat: add Chart component with Recharts placeholder data"
```

---

### Task 12: Dashboard Page

**Files:**
- Create: `app/dashboard/page.tsx`

- [ ] **Step 1: Create dashboard page**

Create `app/dashboard/page.tsx`:
```typescript
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { MetricsGrid } from '@/components/dashboard/metrics-grid'
import { Chart } from '@/components/dashboard/chart'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} />
      <main className="p-6 space-y-6">
        <MetricsGrid />
        <Chart />
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/dashboard/
git commit -m "feat: add protected dashboard page"
```

---

### Task 13: Root Page and Final Smoke Test

**Files:**
- Create: `app/page.tsx`

- [ ] **Step 1: Create root page**

Create `app/page.tsx`:
```typescript
import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect('/login')
}
```

- [ ] **Step 2: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add root page redirect"
```

- [ ] **Step 3: Start the dev server**

```bash
npm run dev
```
Expected: server starts at `http://localhost:3000` with no build errors.

- [ ] **Step 4: Manual smoke test**

Verify each flow:
1. Open `http://localhost:3000` → should redirect to `/login`
2. Submit wrong credentials → should show "Email ou senha incorretos"
3. Click "Entrar com Google" → should redirect to Google OAuth
4. After OAuth login → should land on `/dashboard`
5. Dashboard shows 4 metric cards and line chart
6. Toggle dark/light button in header switches theme
7. Click "Sair" → should redirect to `/login`
8. Access `/dashboard` without session → should redirect to `/login`

- [ ] **Step 5: Final commit**

```bash
git add .
git commit -m "chore: complete CRM login and dashboard implementation"
```
