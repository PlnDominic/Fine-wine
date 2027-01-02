"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye } from "lucide-react"

import { Sale } from "@/types"

interface ClientSalesTableProps {
  sales: Sale[]
}

export function ClientSalesTable({ sales }: ClientSalesTableProps) {
  if (!sales) return null

  return (
    <div className="card-surface rounded-2xl overflow-hidden border border-border/60 bg-card">
      <Table>
        <TableHeader className="">
          <TableRow className="hover:bg-ink/5 border-ink/10">
            <TableHead className="text-ink/70">Date</TableHead>
            <TableHead className="text-ink/70">Amount (GHS)</TableHead>
            <TableHead className="text-ink/70">Description</TableHead>
            <TableHead className="text-right text-ink/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sales.map((sale) => (
            <TableRow key={sale.id} className="hover:bg-ink/5 border-ink/10">
              <TableCell>{new Date(sale.date).toLocaleDateString()}</TableCell>
              <TableCell>GH₵{sale.amount.toFixed(2)}</TableCell>
              <TableCell>{sale.description || '-'}</TableCell>
              <TableCell className="text-right">
                <Link href={`/sales/${sale.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg border-ink/10 hover:bg-ink/10 hover:text-tint "
                  >
                    <Eye className="h-4 w-4 mr-1" /> View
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
