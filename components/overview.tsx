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
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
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
          stroke="#10b981"
          strokeWidth={3}
          dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: '#10b981' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
} 