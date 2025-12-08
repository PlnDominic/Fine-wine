"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Payment } from "@/types"

interface ClientPaymentsTableProps {
  payments: Payment[]
}

export function ClientPaymentsTable({ payments }: ClientPaymentsTableProps) {
  return (
    <Table>
      <TableHeader className="bg-white/5">
        <TableRow className="hover:bg-white/5 border-white/10">
          <TableHead className="text-white/70">Date</TableHead>
          <TableHead className="text-white/70">Method</TableHead>
          <TableHead className="text-white/70">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((payment) => (
          <TableRow key={payment.id} className="hover:bg-white/5 border-white/10">
            <TableCell>{new Date(payment.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="capitalize">{payment.payment_method}</TableCell>
            <TableCell>GHS {payment.amount.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
} 