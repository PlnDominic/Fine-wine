"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface RecentSale {
  id: string
  created_at: string
  sale_date?: string
  total_amount: number
  client: {
    name: string
  }
}

interface RecentSalesProps {
  sales: RecentSale[]
}

export function RecentSales({ sales }: RecentSalesProps) {
  return (
    <div className="space-y-8">
      {sales.map((sale) => (
        <div key={sale.id} className="flex items-center">
          <Avatar className="h-9 w-9 bg-gradient-to-br from-green-500/20 to-emerald-600/20 border border-ink/10">
            <AvatarFallback className="text-green-700 dark:text-green-400">
              {sale.client.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{sale.client.name}</p>
            <p className="text-sm text-muted-foreground">
              {sale.sale_date ? 
                new Date(sale.sale_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                }) :
                new Date(sale.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })
              }
            </p>
          </div>
          <div className="ml-auto font-medium">
            GHS {sale.total_amount.toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  )
} 