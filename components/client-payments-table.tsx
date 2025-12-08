"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"
import { Payment } from "@/types"

interface ClientPaymentsTableProps {
  payments: Payment[]
}

export function ClientPaymentsTable({ payments }: ClientPaymentsTableProps) {
  if (!payments) return null

  return (
    <div className="rounded-xl overflow-hidden border border-white/10">
      <Table>
        <TableHeader className="bg-white/5">
          <TableRow className="hover:bg-white/5 border-white/10">
            <TableHead className="text-white/70">Date</TableHead>
            <TableHead className="text-white/70">Amount (GHS)</TableHead>
            <TableHead className="text-white/70">Payment Method</TableHead>
            <TableHead className="text-white/70">Reference</TableHead>
            <TableHead className="text-right text-white/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id} className="hover:bg-white/5 border-white/10">
              <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
              <TableCell>GH₵{payment.amount.toFixed(2)}</TableCell>
              <TableCell>{payment.payment_method}</TableCell>
              <TableCell>{payment.reference}</TableCell>
              <TableCell className="text-right">
                <Link href={`/payments/${payment.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg bg-white/5 border-white/10 hover:bg-white/10 hover:text-green-400"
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
