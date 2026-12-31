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
          stroke="url(#greenGradient)"
          strokeWidth={3}
          dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: '#10b981' }}
        />
        <defs>
          <linearGradient id="greenGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
            <stop offset="100%" stopColor="#059669" stopOpacity={1} />
          </linearGradient>
        </defs>
      </LineChart>
    </ResponsiveContainer>
  )
} 