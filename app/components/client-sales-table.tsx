"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Sale } from "@/types"

interface ClientSalesTableProps {
  sales: Sale[]
}

export function ClientSalesTable({ sales }: ClientSalesTableProps) {
  return (
    <div className="rounded-md border border-ink/10">
      <Table>
        <TableHeader className="bg-ink/5">
          <TableRow className="hover:bg-ink/5 border-ink/10">
            <TableHead className="text-ink/70">Date</TableHead>
            <TableHead className="text-ink/70">Status</TableHead>
            <TableHead className="text-ink/70">Amount</TableHead>
            <TableHead className="text-ink/70 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sales.map((sale) => (
            <TableRow key={sale.id} className="hover:bg-ink/5 border-ink/10">
              <TableCell>{new Date(sale.created_at).toLocaleDateString()}</TableCell>
              <TableCell>
                <span className={cn(
                  "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                  {
                    "bg-green-500/10 text-green-700 dark:text-green-400": sale.status === "completed",
                    "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400": sale.status === "pending",
                    "bg-red-500/10 text-red-700 dark:text-red-400": sale.status === "cancelled"
                  }
                )}>
                  {sale.status}
                </span>
              </TableCell>
              <TableCell>GHS {sale.total_amount.toFixed(2)}</TableCell>
              <TableCell className="text-right">
                <Link href={`/sales/${sale.id}`}>
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-ink/10">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 