"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

const recentActivity = [
  {
    id: "1",
    type: "sale",
    client: "ABC Restaurant",
    amount: 1250.0,
    date: new Date(2023, 4, 22),
    status: "completed",
  },
  {
    id: "2",
    type: "payment",
    client: "XYZ Bar",
    amount: 750.0,
    date: new Date(2023, 4, 21),
    status: "completed",
  },
  {
    id: "3",
    type: "sale",
    client: "123 Lounge",
    amount: 2100.0,
    date: new Date(2023, 4, 20),
    status: "credit",
  },
  {
    id: "4",
    type: "payment",
    client: "ABC Restaurant",
    amount: 1000.0,
    date: new Date(2023, 4, 19),
    status: "completed",
  },
  {
    id: "5",
    type: "sale",
    client: "City Club",
    amount: 3200.0,
    date: new Date(2023, 4, 18),
    status: "credit",
  },
]

export function RecentActivityTable() {
  return (
    <div className="rounded-xl overflow-hidden border border-ink/10">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-ink/5">
            <TableRow className="hover:bg-ink/5 border-ink/10">
              <TableHead className="text-ink/70 whitespace-nowrap">Type</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Client</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Amount</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Status</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentActivity.map((activity) => (
              <TableRow key={activity.id} className="hover:bg-ink/5 border-ink/10">
                <TableCell className="whitespace-nowrap">
                  <Badge
                    variant="secondary"
                    className={
                      activity.type === "sale"
                        ? "bg-green-500/20 text-green-700 dark:text-green-400 hover:bg-green-500/30"
                        : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/30"
                    }
                  >
                    {activity.type === "sale" ? "Sale" : "Payment"}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium whitespace-nowrap">{activity.client}</TableCell>
                <TableCell className="whitespace-nowrap">GH₵{activity.amount.toFixed(2)}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <Badge
                    variant={activity.status === "completed" ? "outline" : "destructive"}
                    className={
                      activity.status === "completed"
                        ? "border-green-500/50 text-green-700 dark:text-green-400"
                        : "bg-red-500/20 text-red-700 dark:text-red-400 hover:bg-red-500/30 border-0"
                    }
                  >
                    {activity.status === "completed" ? "Paid" : "Credit"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(activity.date, { addSuffix: true })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
