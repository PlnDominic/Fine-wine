"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Edit, Phone, Mail, MapPin, Plus, Receipt, FileText, User, Calendar, Tag, Users, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ClientSalesTable } from "@/components/client-sales-table"
import { ClientPaymentsTable } from "@/components/client-payments-table"
import { ClientDocumentsTable } from "@/components/client-documents-table"
import { supabaseClient } from "@/lib/supabase"
import { useState, useEffect } from "react"
import { Client, Sale, Payment, Document } from "@/types"
import { getSession } from "@/lib/supabase"
import { use } from "react"

export default function ClientDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [client, setClient] = useState<Client | null>(null)
  const [sales, setSales] = useState<Sale[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return false
      }
      return true
    }

    const fetchClientData = async () => {
      try {
        const hasSession = await checkSession()
        if (!hasSession) return

        // Fetch client details
        const { data: clientData, error: clientError } = await supabaseClient
          .from('clients')
          .select('*')
          .eq('id', resolvedParams.id)
          .single()

        if (clientError) {
          console.error('Error fetching client:', clientError)
          setError('Failed to fetch client details')
          setLoading(false)
          return
        }

        if (!clientData) {
          setError('Client not found')
          setLoading(false)
          return
        }

        setClient(clientData)

        // Fetch sales with proper error handling
        const { data: salesData, error: salesError } = await supabaseClient
          .from('sales')
          .select(`
            id,
            client_id,
            total_amount,
            status,
            invoice_url,
            created_by,
            created_at,
            updated_at,
            client:clients!client_id(id, name),
            items:sale_items(
              id,
              sale_id,
              quantity,
              unit_price,
              total_price,
              wine:wines!wine_id(
                id,
                name
              )
            )
          `)
          .eq('client_id', resolvedParams.id)
          .order('created_at', { ascending: false })

        if (salesError) {
          console.error('Error fetching sales:', salesError)
        } else {
          const formattedSales = salesData?.map(sale => ({
            ...sale,
            client: sale.client?.[0],
            amount: sale.total_amount,
            date: sale.created_at,
            description: `Sale to ${sale.client?.[0]?.name}`,
            items: sale.items?.map(item => ({
              ...item,
              price: item.unit_price,
              product_name: item.wine?.[0]?.name || `Wine #${item.wine?.[0]?.id}`
            }))
          })) || []
          setSales(formattedSales)
        }

        // Fetch payments with proper error handling
        const { data: paymentsData, error: paymentsError } = await supabaseClient
          .from('payments')
          .select('*')
          .eq('client_id', resolvedParams.id)
          .order('created_at', { ascending: false })

        if (paymentsError) {
          console.error('Error fetching payments:', paymentsError)
        } else {
          const formattedPayments = paymentsData?.map(payment => ({
            ...payment,
            date: payment.payment_date || payment.created_at,
            reference: payment.reference || payment.receipt_url
          })) || []
          setPayments(formattedPayments)
        }

        // Fetch documents with proper error handling
        const { data: documentsData, error: documentsError } = await supabaseClient
          .from('documents')
          .select('*')
          .eq('client_id', resolvedParams.id)
          .order('created_at', { ascending: false })

        if (documentsError) {
          console.error('Error fetching documents:', documentsError)
        } else {
          setDocuments(documentsData || [])
        }

        setLoading(false)
      } catch (error) {
        console.error('Error:', error)
        setError('An unexpected error occurred')
        setLoading(false)
      }
    }

    fetchClientData()
  }, [resolvedParams.id, router])

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-2">
        <div className="text-lg">Loading...</div>
        <div className="text-sm text-muted-foreground">Please wait while we fetch the client details</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-2">
        <div className="text-lg text-red-700 dark:text-red-400">{error}</div>
        <Link href="/clients">
          <Button variant="outline" size="sm" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Clients
          </Button>
        </Link>
      </div>
    </div>
  )

  if (!client) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-2">
        <div className="text-lg">Client not found</div>
        <Link href="/clients">
          <Button variant="outline" size="sm" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Clients
          </Button>
        </Link>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{client.name}</h1>
          <p className="text-sm text-muted-foreground">Client ID: #{client.id}</p>
        </div>
        <div className="flex space-x-2">
          <Link href="/clients">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Clients
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 relative">
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-purple-500/20 flex items-center justify-center mr-3">
                <User className="h-4 w-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <span className="font-medium">{client.name}</span>
                <p className="text-xs text-muted-foreground">Client</p>
              </div>
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-purple-500/20 flex items-center justify-center mr-3">
                <Calendar className="h-4 w-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <span className="font-medium">{new Date(client.created_at).toLocaleDateString()}</span>
                <p className="text-xs text-muted-foreground">Joined</p>
              </div>
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-purple-500/20 flex items-center justify-center mr-3">
                <Tag className="h-4 w-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <span className="font-medium">{client.company || 'N/A'}</span>
                <p className="text-xs text-muted-foreground">Company</p>
              </div>
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-purple-500/20 flex items-center justify-center mr-3">
                <Users className="h-4 w-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <span className="font-medium">{sales.length}</span>
                <p className="text-xs text-muted-foreground">Total Sales</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Financials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 relative">
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-green-500/20 flex items-center justify-center mr-3">
                <Receipt className="h-4 w-4" />
              </div>
              <span className="font-medium">Total Sales: GHS {(sales.reduce((acc, sale) => acc + (sale.amount || 0), 0)).toFixed(2)}</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-green-500/20 flex items-center justify-center mr-3">
                <Receipt className="h-4 w-4" />
              </div>
              <span className="font-medium">Total Payments: GHS {(payments.reduce((acc, payment) => acc + (payment.amount || 0), 0)).toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 relative">
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center mr-3">
                <Phone className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              </div>
              {client.phone || 'N/A'}
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center mr-3">
                <Mail className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              </div>
              {client.email || 'N/A'}
            </div>
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center mr-3">
                <MapPin className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              </div>
              {client.address || 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 relative">
            <div className="flex items-center text-sm">
              <div className="h-8 w-8 rounded-lg bg-red-500/20 flex items-center justify-center mr-3">
                <Receipt className="h-4 w-4" />
              </div>
              <span className="font-medium">GHS {((sales.reduce((acc, sale) => acc + (sale.amount || 0), 0)) - (payments.reduce((acc, payment) => acc + (payment.amount || 0), 0))).toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end space-x-2">
        <Link href={`/sales/new?client=${client.id}`}>
          <Button variant="outline" size="sm" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-purple-700 dark:hover:text-purple-400">
            <Plus className="mr-2 h-4 w-4" />
            New Sale
          </Button>
        </Link>
        <Link href={`/documents/upload?client=${client.id}`}>
          <Button variant="outline" size="sm" className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-purple-700 dark:hover:text-purple-400">
            <Upload className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <Tabs defaultValue="sales" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sales">Sales History</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>
          <TabsContent value="sales">
            <ClientSalesTable sales={sales} />
          </TabsContent>
          <TabsContent value="payments">
            <div className="rounded-md border border-ink/10">
              <ClientPaymentsTable payments={payments} />
            </div>
          </TabsContent>
          <TabsContent value="documents">
            <div className="rounded-md border border-ink/10">
              <ClientDocumentsTable documents={documents} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
