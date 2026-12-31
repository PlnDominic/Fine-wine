"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { Eye, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useEffect, useState, forwardRef, useImperativeHandle } from "react"
import { supabaseClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

interface Payment {
  id: string
  created_at: string
  payment_date?: string
  amount: number
  payment_method: string
  reference: string
  client: {
    id: string
    name: string
  } | null
  sale: {
    id: string
    status: string
    total_amount: number
    client: {
      id: string
      name: string
    }
  }
}

interface ClientCredit {
  [key: string]: {
    totalSales: number
    totalPayments: number
    balance: number
  }
}

interface PaymentsTableRef {
  refreshPayments: () => void
}

export const PaymentsTable = forwardRef<PaymentsTableRef>((props, ref) => {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [clientCredits, setClientCredits] = useState<ClientCredit>({})
  const [deleting, setDeleting] = useState<string | null>(null)
  const router = useRouter()

  const fetchPayments = async () => {
    console.log('PaymentsTable: Fetching payments...')
    setLoading(true)
    // Fetch payments with client and sale information
    const { data, error } = await supabaseClient
      .from('payments')
      .select(`
        *,
        client:client_id (
          id,
          name
        ),
        sale:sale_id (
          id,
          status,
          total_amount,
          client:client_id (
            id,
            name
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments:', error)
      return
    }

    console.log('PaymentsTable: Fetched', data?.length || 0, 'payments')
    setPayments(data || [])

    // Get unique client IDs
    const clientIds = [...new Set(data?.map(payment => payment.client?.id).filter(Boolean))]

    // Fetch sales and payments for each client
    const creditInfo: ClientCredit = {}
    
    await Promise.all(clientIds.map(async (clientId) => {
      // Fetch total sales
      const { data: salesData } = await supabaseClient
        .from('sales')
        .select('total_amount')
        .eq('client_id', clientId)

      const totalSales = salesData?.reduce((acc, sale) => acc + (sale.total_amount || 0), 0) || 0

      // Fetch total payments
      const { data: paymentsData } = await supabaseClient
        .from('payments')
        .select('amount')
        .eq('client_id', clientId)

      const totalPayments = paymentsData?.reduce((acc, payment) => acc + (payment.amount || 0), 0) || 0

      creditInfo[clientId] = {
        totalSales,
        totalPayments,
        balance: totalSales - totalPayments
      }
    }))

    setClientCredits(creditInfo)
    setLoading(false)
  }

  useEffect(() => {
    fetchPayments()
  }, [])

  // Add effect to handle forced refresh
  useEffect(() => {
    const handleRefresh = () => {
      if (localStorage.getItem('force-refresh')) {
        console.log('PaymentsTable: Force refresh detected')
        fetchPayments()
      }
    }

    // Check on window focus and route changes
    window.addEventListener('focus', handleRefresh)
    window.addEventListener('popstate', handleRefresh)
    
    return () => {
      window.removeEventListener('focus', handleRefresh)
      window.removeEventListener('popstate', handleRefresh)
    }
  }, [])

  useImperativeHandle(ref, () => ({
    refreshPayments: fetchPayments
  }))

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Are you sure you want to delete this payment? This action cannot be undone.')) {
      return
    }

    setDeleting(paymentId)
    try {
      const { error } = await supabaseClient
        .from('payments')
        .delete()
        .eq('id', paymentId)

      if (error) {
        console.error('Error deleting payment:', error)
        alert('Failed to delete payment')
        return
      }

      // Refresh payments data
      const { data, error: fetchError } = await supabaseClient
        .from('payments')
        .select(`
          *,
          client:client_id (
            id,
            name
          ),
          sale:sale_id (
            id,
            status,
            total_amount,
            client:client_id (
              id,
              name
            )
          )
        `)
        .order('created_at', { ascending: false })

      if (fetchError) {
        console.error('Error refreshing payments:', fetchError)
      } else {
        setPayments(data || [])
      }

      alert('Payment deleted successfully')
    } catch (error) {
      console.error('Error in delete operation:', error)
      alert('Failed to delete payment')
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return <div className="text-center py-4">Loading payments...</div>
  }

  return (
    <div className="rounded-xl overflow-hidden border border-ink/10 bg-paper/40 backdrop-blur-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-ink/5">
            <TableRow className="hover:bg-ink/5 border-ink/10">
              <TableHead className="text-ink/70 whitespace-nowrap">Date</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Payment ID</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Client</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Payment Amount</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Related Sale</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Method</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Status</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Credit Balance</TableHead>
              <TableHead className="text-right text-ink/70 whitespace-nowrap">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow className="hover:bg-ink/5 border-ink/10">
                <TableCell colSpan={9} className="text-center text-muted-foreground py-6">
                  No payments recorded yet. Click "Record Payment" to add your first payment.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => {
                const clientId = payment.client?.id
                const creditInfo = clientId ? clientCredits[clientId] : null
                return (
                <TableRow key={payment.id} className="hover:bg-ink/5 border-ink/10">
                  <TableCell className="whitespace-nowrap">
                    {payment.payment_date ? 
                      format(new Date(payment.payment_date), "MMM dd, yyyy") :
                      format(new Date(payment.created_at), "MMM dd, yyyy")
                    }
                  </TableCell>
                  <TableCell className="whitespace-nowrap">#{payment.id}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{payment.client?.name || 'N/A'}</TableCell>
                  <TableCell className="whitespace-nowrap">GH₵{payment.amount.toFixed(2)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {payment.sale?.total_amount ? (
                      <span className="text-green-700 dark:text-green-400">GH₵{payment.sale.total_amount.toFixed(2)}</span>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{payment.payment_method}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant={payment.sale?.status === "completed" ? "outline" : "destructive"}
                      className={
                        payment.sale?.status === "completed"
                          ? "border-green-500/50 text-green-700 dark:text-green-400"
                          : "bg-orange-500/20 text-orange-700 dark:text-orange-400 hover:bg-orange-500/30 border-0"
                      }
                    >
                      {payment.sale?.status === "completed" ? "Completed" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {creditInfo ? (
                      <div className="text-sm">
                        <span className={creditInfo.balance > 0 ? "text-orange-700 dark:text-orange-400" : "text-green-700 dark:text-green-400"}>
                          GH₵{creditInfo.balance.toFixed(2)}
                        </span>
                      </div>
                    ) : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-ink/10">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-paper/90 backdrop-blur-md border-ink/10">
                        <DropdownMenuItem onClick={() => router.push(`/payments/${payment.id}`)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/payments/${payment.id}/edit`)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Payment
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-700 dark:text-red-400"
                          onClick={() => handleDeletePayment(payment.id)}
                          disabled={deleting === payment.id}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {deleting === payment.id ? 'Deleting...' : 'Delete Payment'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
})
