"use client"

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Download, Edit } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface SaleItem {
  id: string
  quantity: number
  unit_price: number
  total_price: number
  wine: {
    id: string
    name: string
  }
}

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
  items: SaleItem[]
}

export default function SaleDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [sale, setSale] = useState<Sale | null>(null)
  const [loading, setLoading] = useState(true)
  const resolvedParams = use(params)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    const fetchSale = async () => {
      const { data, error } = await supabaseClient
        .from('sales')
        .select(`
          *,
          client:clients!client_id (
            id,
            name
          ),
          items:sale_items (
            id,
            quantity,
            unit_price,
            total_price,
            wine:wines!wine_id (
              id,
              name
            )
          )
        `)
        .eq('id', resolvedParams.id)
        .single()

      if (error) {
        console.error('Error fetching sale:', error)
        return
      }
      setSale(data)
      setLoading(false)
    }

    checkSession()
    fetchSale()
  }, [resolvedParams.id, router])

  const handleDownloadInvoice = async () => {
    if (!sale?.invoice_url) {
      alert('No invoice available for this sale')
      return
    }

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

  const handleEditSale = () => {
    router.push(`/sales/${resolvedParams.id}/edit`)
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (!sale) {
    return <div>Sale not found</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
            Sale Details
          </h2>
          <p className="text-ink/60 mt-2">View and manage sale information</p>
        </div>
        <div className="flex gap-3">
          <Link href="/sales">
            <Button variant="outline" className="rounded-xl border-ink/10 hover:bg-ink/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Sales
            </Button>
          </Link>
          {sale.invoice_url && (
            <Button 
              variant="outline" 
              className="rounded-xl border-ink/10 hover:bg-ink/10"
              onClick={handleDownloadInvoice}
            >
              <Download className="h-4 w-4 mr-2" />
              Download Invoice
            </Button>
          )}
          <Button 
            className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            onClick={handleEditSale}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Sale
          </Button>
        </div>
      </div>

      <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Sale Information</CardTitle>
          <CardDescription>
            Sale to {sale.client.name} on {sale.sale_date ? 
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
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-ink/70">Client</p>
              <p className="font-medium">{sale.client.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-ink/70">Payment Type</p>
              <p className="font-medium capitalize">{sale.payment_type}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-ink/70">Sale Date</p>
              <p className="font-medium">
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
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-ink/70">Invoice Status</p>
              <p className="font-medium">
                {sale.invoice_url ? (
                  <span className="text-green-700 dark:text-green-400">Available</span>
                ) : (
                  <span className="text-yellow-700 dark:text-yellow-400">Not Available</span>
                )}
              </p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-ink/10">
            <Table>
              <TableHeader className="bg-ink/5">
                <TableRow className="hover:bg-ink/5 border-ink/10">
                  <TableHead className="text-ink/70">Product</TableHead>
                  <TableHead className="text-ink/70">Price (GHS)</TableHead>
                  <TableHead className="text-ink/70">Quantity</TableHead>
                  <TableHead className="text-ink/70 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sale.items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-ink/5 border-ink/10">
                    <TableCell>{item.wine.name}</TableCell>
                    <TableCell>GHS {item.unit_price.toFixed(2)}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell className="text-right">
                      GHS {item.total_price.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-between font-medium text-lg p-4 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-ink/10">
            <span>Total Amount</span>
            <span>GH₵ {sale.total_amount.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 