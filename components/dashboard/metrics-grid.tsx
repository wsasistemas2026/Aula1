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
