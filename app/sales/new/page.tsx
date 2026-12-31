"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Trash2, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

interface Client {
  id: string
  name: string
}

interface SaleItem {
  id: string
  productName: string
  quantity: number
  price: number
  wineId?: string  // Optional since it will be populated after wine creation
}

export default function NewSalePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client")
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState(clientId || "")
  const [saleDate, setSaleDate] = useState(new Date().toISOString().split("T")[0])
  const [items, setItems] = useState<SaleItem[]>([])
  const [paymentType, setPaymentType] = useState("credit")
  const [loading, setLoading] = useState(true)
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    const fetchClients = async () => {
      const { data, error } = await supabaseClient
        .from('clients')
        .select('*')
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

  if (loading) {
    return <div>Loading...</div>
  }

  const addItem = () => {
    const newItem: SaleItem = {
      id: Date.now().toString(),
      productName: "",
      quantity: 1,
      price: 0,
    }
    setItems([...items, newItem])
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const updateItem = (id: string, field: keyof SaleItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value }
        }
        return item
      }),
    )
  }

  const calculateSubtotal = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setInvoiceFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedClient || items.length === 0) {
      alert("Please select a client and add at least one item")
      return
    }

    // Validate items have all required fields
    const invalidItems = items.filter(item => !item.productName || !item.quantity || !item.price)
    if (invalidItems.length > 0) {
      alert("Please fill in all product details (name, quantity, and price)")
      return
    }

    try {
      // Get the current user's session and verify auth state
      const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession()
      if (!session?.user?.id) {
        console.error('No valid user ID in session')
        router.push('/login')
        return
      }

      // Upload invoice if provided
      let invoice_url = null
      if (invoiceFile) {
        const fileExt = invoiceFile.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        const filePath = `${fileName}`

        const { data: uploadData, error: uploadError } = await supabaseClient.storage
          .from('documents')
          .upload(filePath, invoiceFile, {
            cacheControl: '3600',
            upsert: false
          })

        if (uploadError) {
          console.error('Error uploading invoice:', uploadError)
          alert('Failed to upload invoice')
          return
        }

        invoice_url = filePath
      }

      // First, create wine entries for each product if they don't exist
      const winePromises = items.map(async (item) => {
        // First check if wine exists
        const { data: existingWine, error: findError } = await supabaseClient
          .from('wines')
          .select('id')
          .eq('name', item.productName)
          .single()

        if (existingWine) {
          return { ...item, wineId: existingWine.id }
        }

        // If wine doesn't exist, create it
        const { data: wine, error: wineError } = await supabaseClient
          .from('wines')
          .insert([{ 
            name: item.productName,
            created_by: session.user.id 
          }])
          .select('id')
          .single()

        if (wineError) throw wineError
        return { ...item, wineId: wine.id }
      })

      const itemsWithWineIds = await Promise.all(winePromises)

      // Create sale
      const sale = {
        client_id: selectedClient,
        sale_date: saleDate,
        total_amount: calculateSubtotal(),
        status: 'pending',
        created_by: session.user.id,
        payment_type: paymentType,
        invoice_url: invoice_url
      }

      const { data: saleData, error: saleError } = await supabaseClient
        .from('sales')
        .insert([sale])
        .select()
        .single()

      if (saleError) throw saleError

      // Insert sale items with proper wine_ids
      const saleItems = itemsWithWineIds.map((item) => ({
        sale_id: saleData.id,
        wine_id: item.wineId,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity
      }))

      const { data: itemsData, error: itemsError } = await supabaseClient
        .from('sale_items')
        .insert(saleItems)

      if (itemsError) throw itemsError

      alert("Sale created successfully!")
      router.push("/sales")
    } catch (error) {
      console.error("Error creating sale:", error)
      alert("Error creating sale. Please try again.")
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center gap-2">
        <Link href="/sales">
          <Button variant="outline" size="icon" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
          Record New Sale
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Sale Information</CardTitle>
            <CardDescription>Record a new sale for a client</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client">Client *</Label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger
                    id="client"
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  >
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Products *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addItem}
                  className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </div>

              <div className="rounded-xl overflow-hidden border border-ink/10">
                <Table>
                  <TableHeader className="bg-ink/5">
                    <TableRow className="hover:bg-ink/5 border-ink/10">
                      <TableHead className="text-ink/70">Product</TableHead>
                      <TableHead className="text-ink/70">Price (GH₵)</TableHead>
                      <TableHead className="text-ink/70">Quantity</TableHead>
                      <TableHead className="text-ink/70">Total</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow className="hover:bg-ink/5 border-ink/10">
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                          No products added. Click "Add Product" to add items to this sale.
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((item) => (
                        <TableRow key={item.id} className="hover:bg-ink/5 border-ink/10">
                          <TableCell>
                            <Input
                              type="text"
                              value={item.productName}
                              onChange={(e) => updateItem(item.id, "productName", e.target.value)}
                              placeholder="Enter product name"
                              className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateItem(item.id, "price", Number(e.target.value))}
                              placeholder="0.00"
                              className="w-32 bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateItem(item.id, "quantity", Number.parseInt(e.target.value) || 1)}
                              className="w-20 bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            GH₵ {(item.price * item.quantity).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(item.id)}
                              className="hover:bg-ink/10 hover:text-red-700 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="invoice">Invoice (Optional)</Label>
              <div className="border-2 border-dashed border-ink/20 rounded-lg p-8 text-center hover:border-ink/30 transition-colors cursor-pointer bg-gradient-to-br from-green-500/5 to-emerald-600/5">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-600/20 flex items-center justify-center mb-4 mx-auto">
                  <Upload className="h-8 w-8 text-green-700 dark:text-green-400" />
                </div>
                <p className="text-sm text-ink mb-2">{invoiceFile ? invoiceFile.name : "Drag and drop or click to upload invoice"}</p>
                <p className="text-xs text-muted-foreground mb-4">Supports PDF, JPG, PNG (Max 10MB)</p>
                <Input
                  id="invoice"
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("invoice")?.click()}
                  className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                >
                  Select File
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm p-3 rounded-lg bg-ink/5">
                <span>Subtotal:</span>
                <span>GH₵ {calculateSubtotal().toFixed(2)}</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-type">Payment Type *</Label>
                <Select value={paymentType} onValueChange={setPaymentType}>
                  <SelectTrigger
                    id="payment-type"
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="credit">Credit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between font-medium text-lg p-4 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-ink/10">
                <span>Total Amount:</span>
                <span>GH₵ {calculateSubtotal().toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Link href="/sales">
              <Button type="button" variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                Cancel
              </Button>
            </Link>
            <Button type="submit" className="rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              Submit Sale
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
