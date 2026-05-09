'use client'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const supabaseClient = createClient()

export function OAuthButtons() {
  const supabase = supabaseClient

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
