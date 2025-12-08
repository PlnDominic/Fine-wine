import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

interface ClientSalesTableProps {
  sales: {
    id: string
    date: string
    amount: number
    status: string
    items: number
  }[]
}

export function ClientSalesTable({ sales }: ClientSalesTableProps) {
  if (!sales) return null

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Items</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sales.map((sale) => (
            <TableRow key={sale.id}>
              <TableCell>{format(new Date(sale.date), 'MMM d, yyyy')}</TableCell>
              <TableCell>GH₵{sale.amount.toFixed(2)}</TableCell>
              <TableCell>
                <Badge variant={
                  sale.status === 'completed' ? 'success' : 
                  sale.status === 'pending' ? 'default' : 
                  'destructive'
                }>
                  {sale.status}
                </Badge>
              </TableCell>
              <TableCell>{sale.items}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
