'use client'

import { useTheme } from 'next-themes'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Moon, Sun } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

const supabaseClient = createClient()

export function Header({ user }: { user: User }) {
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const supabase = supabaseClient

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Logout failed:', error)
      return
    }
    router.refresh()
    router.push('/login')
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
