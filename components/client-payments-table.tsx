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
    <div className="rounded-xl overflow-hidden border border-ink/10">
      <Table>
        <TableHeader className="bg-ink/5">
          <TableRow className="hover:bg-ink/5 border-ink/10">
            <TableHead className="text-ink/70">Date</TableHead>
            <TableHead className="text-ink/70">Amount (GHS)</TableHead>
            <TableHead className="text-ink/70">Payment Method</TableHead>
            <TableHead className="text-ink/70">Reference</TableHead>
            <TableHead className="text-right text-ink/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id} className="hover:bg-ink/5 border-ink/10">
              <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
              <TableCell>GH₵{payment.amount.toFixed(2)}</TableCell>
              <TableCell>{payment.payment_method}</TableCell>
              <TableCell>{payment.reference}</TableCell>
              <TableCell className="text-right">
                <Link href={`/payments/${payment.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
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
