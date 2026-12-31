"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface OverviewProps {
  data: {
    month: string
    total: number
  }[]
}

export function Overview({ data }: OverviewProps) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data}>
        <XAxis
          dataKey="month"
          stroke="#8e8e93"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#8e8e93"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `GH₵ ${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--paper) / 0.8)',
            border: '1px solid hsl(var(--ink) / 0.1)',
            borderRadius: '8px',
            color: 'white'
          }}
          formatter={(value) => [`GH₵ ${value}`, 'Sales']}
        />
        <Line
          type="monotone"
          dataKey="total"
          stroke="hsl(var(--primary))"
          strokeWidth={3}
          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
} 