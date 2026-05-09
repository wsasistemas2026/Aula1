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
