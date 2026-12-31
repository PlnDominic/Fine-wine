"use client"

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Save, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface SaleItem {
  id: string
  quantity: number
  unit_price: number
  total_price: number
  wine_id: string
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
  client_id: string
  client: {
    id: string
    name: string
  }
  items: SaleItem[]
}

interface Wine {
  id: string
  name: string
}

interface Client {
  id: string
  name: string
}

export default function EditSalePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [sale, setSale] = useState<Sale | null>(null)
  const [wines, setWines] = useState<Wine[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const resolvedParams = use(params)

  // Form state
  const [clientId, setClientId] = useState("")
  const [paymentType, setPaymentType] = useState("")
  const [saleDate, setSaleDate] = useState("")
  const [items, setItems] = useState<SaleItem[]>([])

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    const fetchData = async () => {
      // Fetch sale data
      const { data: saleData, error: saleError } = await supabaseClient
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
            wine_id,
            wine:wines!wine_id (
              id,
              name
            )
          )
        `)
        .eq('id', resolvedParams.id)
        .single()

      if (saleError) {
        console.error('Error fetching sale:', saleError)
        return
      }

      // Fetch wines
      const { data: winesData, error: winesError } = await supabaseClient
        .from('wines')
        .select('id, name')
        .order('name')

      if (winesError) {
        console.error('Error fetching wines:', winesError)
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

      setSale(saleData)
      setWines(winesData || [])
      setClients(clientsData || [])
      
      // Set form state
      setClientId(saleData.client_id)
      setPaymentType(saleData.payment_type)
      setSaleDate(saleData.sale_date || saleData.created_at.split('T')[0])
      setItems(saleData.items || [])
      
      setLoading(false)
    }

    checkSession()
    fetchData()
  }, [resolvedParams.id, router])

  const addItem = () => {
    const newItem: SaleItem = {
      id: `temp-${Date.now()}`,
      wine_id: '',
      quantity: 1,
      unit_price: 0,
      total_price: 0,
      wine: { id: '', name: '' }
    }
    setItems([...items, newItem])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items]
    const item = updatedItems[index]
    
    if (field === 'wine_id') {
      const selectedWine = wines.find(w => w.id === value)
      if (selectedWine) {
        item.wine_id = value
        item.wine = { id: selectedWine.id, name: selectedWine.name }
        // Keep existing unit_price, don't override it
        item.total_price = item.quantity * item.unit_price
      }
    } else if (field === 'quantity') {
      item.quantity = parseInt(value) || 0
      item.total_price = item.quantity * item.unit_price
    } else if (field === 'unit_price') {
      item.unit_price = parseFloat(value) || 0
      item.total_price = item.quantity * item.unit_price
    }
    
    setItems(updatedItems)
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.total_price, 0)
  }

  const handleSave = async () => {
    if (!clientId || !paymentType || items.length === 0) {
      alert('Please fill in all required fields and add at least one item')
      return
    }

    setSaving(true)
    try {
      const totalAmount = calculateTotal()

      // Update sale
      const { error: saleError } = await supabaseClient
        .from('sales')
        .update({
          client_id: clientId,
          payment_type: paymentType,
          sale_date: saleDate,
          total_amount: totalAmount
        })
        .eq('id', resolvedParams.id)

      if (saleError) {
        console.error('Error updating sale:', saleError)
        alert('Failed to update sale')
        return
      }

      // Delete existing sale items
      const { error: deleteError } = await supabaseClient
        .from('sale_items')
        .delete()
        .eq('sale_id', resolvedParams.id)

      if (deleteError) {
        console.error('Error deleting old sale items:', deleteError)
        alert('Failed to update sale items')
        return
      }

      // Insert new sale items
      const saleItems = items.map(item => ({
        sale_id: resolvedParams.id,
        wine_id: item.wine_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price
      }))

      const { error: itemsError } = await supabaseClient
        .from('sale_items')
        .insert(saleItems)

      if (itemsError) {
        console.error('Error inserting sale items:', itemsError)
        alert('Failed to update sale items')
        return
      }

      alert('Sale updated successfully!')
      router.push(`/sales/${resolvedParams.id}`)
    } catch (error) {
      console.error('Error updating sale:', error)
      alert('Failed to update sale')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (!sale) {
    return <div>Sale not found</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
            Edit Sale
          </h2>
          <p className="text-ink/60 mt-2">Update sale information and items</p>
        </div>
        <div className="flex gap-3">
          <Link href={`/sales/${resolvedParams.id}`}>
            <Button variant="outline" className="rounded-xl border-ink/10 hover:bg-ink/10">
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

      <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Sale Information</CardTitle>
          <CardDescription>Update the sale details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client">Client *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger className="rounded-xl bg-ink/5 border-ink/10">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_type">Payment Type *</Label>
              <Select value={paymentType} onValueChange={setPaymentType}>
                <SelectTrigger className="rounded-xl bg-ink/5 border-ink/10">
                  <SelectValue placeholder="Select payment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sale_date">Sale Date</Label>
              <Input
                id="sale_date"
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="rounded-xl bg-ink/5 border-ink/10"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Sale Items</h3>
              <Button
                onClick={addItem}
                variant="outline"
                size="sm"
                className="rounded-xl border-ink/10 hover:bg-ink/10"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="rounded-xl overflow-hidden border border-ink/10">
              <Table>
                <TableHeader className="bg-ink/5">
                  <TableRow className="hover:bg-ink/5 border-ink/10">
                    <TableHead className="text-ink/70">Product</TableHead>
                    <TableHead className="text-ink/70">Price (GHS)</TableHead>
                    <TableHead className="text-ink/70">Quantity</TableHead>
                    <TableHead className="text-ink/70">Total</TableHead>
                    <TableHead className="text-ink/70">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={item.id} className="hover:bg-ink/5 border-ink/10">
                      <TableCell>
                        <Select
                          value={item.wine_id}
                          onValueChange={(value) => updateItem(index, 'wine_id', value)}
                        >
                          <SelectTrigger className="rounded-lg bg-ink/5 border-ink/10">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {wines.map((wine) => (
                              <SelectItem key={wine.id} value={wine.id}>
                                {wine.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                          className="rounded-lg bg-ink/5 border-ink/10"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                          className="rounded-lg bg-ink/5 border-ink/10"
                        />
                      </TableCell>
                      <TableCell>
                        GHS {item.total_price.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(index)}
                          className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-red-700 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-between font-medium text-lg p-4 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-ink/10">
              <span>Total Amount</span>
              <span>GH₵ {calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 