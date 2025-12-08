import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

interface ClientPaymentsTableProps {
  payments: {
    id: string
    date: string
    amount: number
    payment_method: string
    reference: string
  }[]
}

export function ClientPaymentsTable({ payments }: ClientPaymentsTableProps) {
  if (!payments) return null

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Payment Method</TableHead>
            <TableHead>Reference</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{format(new Date(payment.date), 'MMM d, yyyy')}</TableCell>
              <TableCell>GH₵{payment.amount.toFixed(2)}</TableCell>
              <TableCell>
                <Badge variant="default">
                  {payment.payment_method}
                </Badge>
              </TableCell>
              <TableCell>{payment.reference}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
