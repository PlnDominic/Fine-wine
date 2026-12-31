"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Download, Eye, Edit, Trash2, RefreshCw } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface Sale {
  id: string
  created_at: string
  sale_date?: string
  total_amount: number
  payment_type: string
  invoice_url?: string
  client: {
    id: string
    name: string
  }
}

export default function SalesPage() {
  const router = useRouter()
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchSales = async () => {
    const { data, error } = await supabaseClient
      .from('sales')
      .select(`
        *,
        client:client_id (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching sales:', error)
      return
    }
    setSales(data || [])
    setLoading(false)
  }

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session && !error) {
        // Only redirect if there's no session and no error (explicit logout)
        router.push('/login')
        return
      }
    }

    checkSession()
    fetchSales()

    // Add window focus listener to refresh data when user returns to page
    const handleFocus = () => {
      fetchSales()
    }

    window.addEventListener('focus', handleFocus)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [router])

  const handleDownloadInvoice = async (sale: Sale) => {
    if (!sale.invoice_url) return

    try {
      const { data, error } = await supabaseClient.storage
        .from('documents')
        .download(sale.invoice_url)

      if (error) {
        console.error('Error downloading invoice:', error)
        alert('Failed to download invoice')
        return
      }

      // Create a download link
      const url = window.URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = `invoice-${sale.id}.${sale.invoice_url.split('.').pop()}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error in invoice download:', error)
      alert('Failed to download invoice')
    }
  }

  const handleDeleteSale = async (saleId: string) => {
    if (!confirm('Are you sure you want to delete this sale? This action cannot be undone.')) {
      return
    }

    setDeleting(saleId)
    
    try {
      console.log('Starting deletion process for sale:', saleId)

      // Step 1: Check and handle associated payments
      console.log('Step 1: Checking for associated payments...')
      const { data: paymentsData, error: paymentsCheckError } = await supabaseClient
        .from('payments')
        .select('id')
        .eq('sale_id', saleId)

      if (paymentsCheckError) {
        console.error('Error checking payments:', paymentsCheckError)
        throw new Error(`Failed to check associated payments: ${paymentsCheckError.message}`)
      }

      console.log(`Found ${paymentsData?.length || 0} associated payments`)

      // Handle payments if any exist
      if (paymentsData && paymentsData.length > 0) {
        const deletePayments = confirm(
          `This sale has ${paymentsData.length} associated payment(s). Do you want to delete them as well?`
        )
        
        if (deletePayments) {
          console.log('Deleting associated payments...')
          const { error: paymentsError } = await supabaseClient
            .from('payments')
            .delete()
            .eq('sale_id', saleId)

          if (paymentsError) {
            console.error('Error deleting payments:', paymentsError)
            throw new Error(`Failed to delete associated payments: ${paymentsError.message}`)
          }
          console.log('Associated payments deleted successfully')
        } else {
          console.log('Unlinking payments from sale...')
          const { error: updatePaymentsError } = await supabaseClient
            .from('payments')
            .update({ sale_id: null })
            .eq('sale_id', saleId)

          if (updatePaymentsError) {
            console.error('Error updating payments:', updatePaymentsError)
            throw new Error(`Failed to unlink associated payments: ${updatePaymentsError.message}`)
          }
          console.log('Payments unlinked successfully')
        }
      }

      // Step 2: Delete sale_items (CRITICAL - must be done before deleting sale)
      console.log('Step 2: Deleting sale items...')
      const { count: itemsCount } = await supabaseClient
        .from('sale_items')
        .select('*', { count: 'exact', head: true })
        .eq('sale_id', saleId)

      console.log(`Found ${itemsCount || 0} sale items to delete`)

      const { error: itemsError } = await supabaseClient
        .from('sale_items')
        .delete()
        .eq('sale_id', saleId)

      if (itemsError) {
        console.error('Error deleting sale items:', itemsError)
        throw new Error(`Failed to delete sale items: ${itemsError.message}`)
      }
      console.log('Sale items deleted successfully')

      // Step 3: Delete the sale record
      console.log('Step 3: Deleting sale record...')
      const { error: saleError } = await supabaseClient
        .from('sales')
        .delete()
        .eq('id', saleId)

      if (saleError) {
        console.error('Error deleting sale:', saleError)
        throw new Error(`Failed to delete sale: ${saleError.message}`)
      }
      console.log('Sale record deleted successfully')

      // Step 4: Refresh data
      console.log('Step 4: Refreshing sales data...')
      await new Promise(resolve => setTimeout(resolve, 1000)) // Wait for DB consistency
      await fetchSales()
      
      alert('Sale and all associated records deleted successfully!')
      console.log('Deletion process completed successfully')

    } catch (error) {
      console.error('Error in delete operation:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      alert(`Failed to delete sale: ${errorMessage}`)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
          Sales
        </h2>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={fetchSales}
            className="rounded-xl border-ink/10 hover:bg-ink/10"
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link href="/sales/new">
            <Button className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              <Plus className="mr-2 h-4 w-4" />
              New Sale
            </Button>
          </Link>
        </div>
      </div>

      <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">All Sales</CardTitle>
          <CardDescription>View and manage all sales records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl overflow-hidden border border-ink/10">
            <Table>
              <TableHeader className="bg-ink/5">
                <TableRow className="hover:bg-ink/5 border-ink/10">
                  <TableHead className="text-ink/70">Date</TableHead>
                  <TableHead className="text-ink/70">Client</TableHead>
                  <TableHead className="text-ink/70">Payment Type</TableHead>
                  <TableHead className="text-ink/70">Invoice</TableHead>
                  <TableHead className="text-ink/70 text-right">Total</TableHead>
                  <TableHead className="text-ink/70 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.length === 0 ? (
                  <TableRow className="hover:bg-ink/5 border-ink/10">
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-6">
                      No sales recorded yet. Click "New Sale" to create your first sale.
                    </TableCell>
                  </TableRow>
                ) : (
                  sales.map((sale) => (
                    <TableRow
                      key={sale.id}
                      className="hover:bg-ink/5 border-ink/10"
                    >
                      <TableCell>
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
                      </TableCell>
                      <TableCell>{sale.client.name}</TableCell>
                      <TableCell className="capitalize">{sale.payment_type}</TableCell>
                      <TableCell>
                        {sale.invoice_url ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                            onClick={() => handleDownloadInvoice(sale)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        ) : (
                          <span className="text-muted-foreground">No invoice</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        GHS {sale.total_amount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                            onClick={() => router.push(`/sales/${sale.id}`)}
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-blue-700 dark:hover:text-blue-400"
                            onClick={() => router.push(`/sales/${sale.id}/edit`)}
                            title="Edit Sale"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          {sale.invoice_url && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                              onClick={() => handleDownloadInvoice(sale)}
                              title="Download Invoice"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-red-700 dark:hover:text-red-400"
                            onClick={() => handleDeleteSale(sale.id)}
                            disabled={deleting === sale.id}
                            title="Delete Sale"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 