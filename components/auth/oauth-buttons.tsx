'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const supabaseClient = createClient()

export function OAuthButtons() {
  const supabase = supabaseClient
  const [error, setError] = useState<string | null>(null)

  async function signInWith(provider: 'google' | 'github') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError('Não foi possível autenticar. Tente novamente.')
    }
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
      {error && <p className="text-sm text-destructive text-center">{error}</p>}
    </div>
  )
}
