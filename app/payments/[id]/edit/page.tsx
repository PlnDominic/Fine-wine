"use client"

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface Payment {
  id: string
  created_at: string
  payment_date?: string
  amount: number
  payment_method: string
  reference?: string
  sale_id?: string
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

interface Client {
  id: string
  name: string
}

interface Sale {
  id: string
  total_amount: number
  created_at: string
}

export default function EditPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [payment, setPayment] = useState<Payment | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const resolvedParams = use(params)

  // Form state
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [paymentDate, setPaymentDate] = useState("")
  const [reference, setReference] = useState("")
  const [selectedClient, setSelectedClient] = useState("")
  const [selectedSale, setSelectedSale] = useState("")

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    const fetchData = async () => {
      // Fetch payment data
      const { data: paymentData, error: paymentError } = await supabaseClient
        .from('payments')
        .select(`
          *,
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
        .eq('id', resolvedParams.id)
        .single()

      if (paymentError) {
        console.error('Error fetching payment:', paymentError)
        return
      }

      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabaseClient
        .from('clients')
        .select('id, name')
        .order('name')

      if (clientsError) {
        console.error('Error fetching clients:', clientsError)
        return
      }

      setPayment(paymentData)
      setClients(clientsData || [])
      
      // Set form state
      setAmount(paymentData.amount.toString())
      setPaymentMethod(paymentData.payment_method)
      setPaymentDate(paymentData.payment_date || paymentData.created_at.split('T')[0])
      setReference(paymentData.reference || "")
      setSelectedClient(paymentData.client_id || paymentData.sale?.client?.id || "")
      setSelectedSale(paymentData.sale_id || "")
      
      setLoading(false)
    }

    checkSession()
    fetchData()
  }, [resolvedParams.id, router])

  useEffect(() => {
    const fetchClientSales = async () => {
      if (!selectedClient || selectedClient === "none") {
        setSales([])
        return
      }

      const { data, error } = await supabaseClient
        .from('sales')
        .select('id, total_amount, created_at')
        .eq('client_id', selectedClient)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching sales:', error)
        return
      }

      setSales(data || [])
    }

    fetchClientSales()
  }, [selectedClient])

  const handleSave = async () => {
    if (!amount || !paymentMethod || !paymentDate) {
      alert('Please fill in all required fields')
      return
    }

    setSaving(true)
    try {
      console.log('Updating payment with data:', {
        amount: parseFloat(amount),
        payment_method: paymentMethod,
        payment_date: paymentDate,
        reference: reference || null,
        sale_id: selectedSale === "none" ? null : selectedSale || null
      })

      const { data, error } = await supabaseClient
        .from('payments')
        .update({
          amount: parseFloat(amount),
          payment_method: paymentMethod,
          payment_date: paymentDate,
          reference: reference || null,
          sale_id: selectedSale === "none" ? null : selectedSale || null,
          client_id: selectedClient && selectedClient !== "none" ? selectedClient : null
        })
        .eq('id', resolvedParams.id)
        .select()

      if (error) {
        console.error('Error updating payment:', error)
        alert(`Failed to update payment: ${error.message}`)
        return
      }

      console.log('Payment updated successfully:', data)
      
      // Clear any cached data and force a complete refresh
      if (typeof window !== 'undefined') {
        // Clear localStorage cache
        localStorage.removeItem('payments-cache')
        localStorage.setItem('payment-updated', resolvedParams.id)
        localStorage.setItem('force-refresh', Date.now().toString())
      }

      alert('Payment updated successfully!')
      
      // Use replace instead of push to avoid back button issues
      router.replace('/payments?updated=' + Date.now())
    } catch (error) {
      console.error('Error updating payment:', error)
      alert('Failed to update payment')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (!payment) {
    return <div>Payment not found</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600">
            Edit Payment
          </h2>
          <p className="text-white/60 mt-2">Update payment information</p>
        </div>
        <div className="flex gap-3">
          <Link href={`/payments/${resolvedParams.id}`}>
            <Button variant="outline" className="rounded-xl border-white/10 hover:bg-white/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <Button 
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Card className="bg-black/40 backdrop-blur-md border-white/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Payment Information</CardTitle>
          <CardDescription>Update the payment details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Payment Amount *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_method">Payment Method *</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                  <SelectItem value="mobile-money">Mobile Money</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="payment_date">Payment Date *</Label>
              <Input
                id="payment_date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reference">Reference (Optional)</Label>
              <Input
                id="reference"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500"
                placeholder="Payment reference or note"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Related Sale (Optional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client">Client</Label>
                <Select
                  value={selectedClient}
                  onValueChange={(value) => {
                    setSelectedClient(value)
                    setSelectedSale("")
                  }}
                >
                  <SelectTrigger className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific client</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sale">Related Sale</Label>
                <Select 
                  value={selectedSale} 
                  onValueChange={setSelectedSale} 
                  disabled={!selectedClient}
                >
                  <SelectTrigger className="rounded-xl bg-white/5 border-white/10 focus-visible:ring-green-500">
                    <SelectValue placeholder="Select related sale" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific sale</SelectItem>
                    {sales.map((sale) => (
                      <SelectItem key={sale.id} value={sale.id}>
                        #{sale.id} - GH₵{sale.total_amount.toFixed(2)} ({new Date(sale.created_at).toLocaleDateString()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Current Payment Info */}
          <div className="p-4 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-white/10">
            <h4 className="font-semibold mb-2">Current Payment Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-white/70">Original Amount</p>
                <p className="font-medium">GH₵ {payment.amount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-white/70">Original Method</p>
                <p className="font-medium capitalize">{payment.payment_method.replace('-', ' ')}</p>
              </div>
              <div>
                <p className="text-white/70">Created Date</p>
                <p className="font-medium">
                  {new Date(payment.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 