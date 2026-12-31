"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface Client {
  id: string
  name: string
}

interface Sale {
  id: string
  total_amount: number
  created_at: string
}

export default function NewPaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client")

  const [clients, setClients] = useState<Client[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [selectedClient, setSelectedClient] = useState(clientId || "")
  const [selectedSale, setSelectedSale] = useState("")
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return false
      }
      return true
    }

    const fetchClients = async () => {
      const { data, error } = await supabaseClient
        .from('clients')
        .select('*')
        .order('name')

      if (error) {
        console.error('Error fetching clients:', error)
        return
      }
      setClients(data || [])
      setLoading(false)
    }

    checkSession()
    fetchClients()
  }, [router])

  useEffect(() => {
    const fetchClientSales = async () => {
      if (!selectedClient) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedClient || !amount || !paymentMethod) {
      alert("Please fill in all required fields")
      return
    }

    try {
      const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession()
      if (!session?.user?.id) {
        router.push('/login')
        return
      }

      const payment = {
        sale_id: selectedSale === "none" ? null : selectedSale || null,
        client_id: selectedClient,
        amount: parseFloat(amount),
        payment_method: paymentMethod,
        payment_date: paymentDate,
        created_by: session.user.id
      }

      const { data, error } = await supabaseClient
        .from('payments')
        .insert([payment])
        .select()
        .single()

      if (error) {
        console.error('Error creating payment:', error)
        alert('Failed to create payment')
        return
      }

      router.push('/payments')
    } catch (error) {
      console.error('Error in payment submission:', error)
      alert('An unexpected error occurred')
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center gap-2">
        <Link href="/payments">
          <Button variant="outline" size="icon" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600">
          Record Payment
        </h2>
      </div>

      <Card className="max-w-2xl mx-auto bg-black/40 backdrop-blur-md border-white/10 rounded-xl">
        <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Payment Information</CardTitle>
          <CardDescription>Record a payment from a client</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="client">Client *</Label>
            <Select
              value={selectedClient}
              onValueChange={(value) => {
                setSelectedClient(value)
                setSelectedSale("")
                  setAmount("")
              }}
            >
              <SelectTrigger
                id="client"
                className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500"
              >
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Payment Date *</Label>
            <Input
              id="date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sale">Related Sale (Optional)</Label>
            <Select value={selectedSale} onValueChange={setSelectedSale} disabled={!selectedClient}>
              <SelectTrigger id="sale" className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500">
                <SelectValue placeholder="Select related sale" />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
                <SelectItem value="none">No specific sale</SelectItem>
                  {sales.map((sale) => (
                  <SelectItem key={sale.id} value={sale.id}>
                      #{sale.id} - GH₵{sale.total_amount.toFixed(2)} ({new Date(sale.created_at).toLocaleDateString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-method">Payment Method *</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger
                id="payment-method"
                className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                <SelectItem value="mobile-money">Mobile Money</SelectItem>
                <SelectItem value="check">Check</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              placeholder="Any additional notes about this payment"
              className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-green-500"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Link href="/payments">
              <Button type="button" variant="outline" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
              Cancel
            </Button>
          </Link>
            <Button type="submit" className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
            Record Payment
          </Button>
        </CardFooter>
        </form>
      </Card>
    </div>
  )
}
