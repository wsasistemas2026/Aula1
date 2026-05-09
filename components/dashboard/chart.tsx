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
              formatter={(value) =>
                typeof value === 'number'
                  ? `R$ ${value.toLocaleString('pt-BR')}`
                  : value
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
