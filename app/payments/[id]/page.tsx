"use client"

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Edit, Trash2, Download } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"

interface Payment {
  id: string
  created_at: string
  payment_date?: string
  amount: number
  payment_method: string
  reference?: string
  sale: {
    id: string
    status: string
    total_amount: number
    sale_date?: string
    client: {
      id: string
      name: string
    }
  }
}

export default function PaymentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [payment, setPayment] = useState<Payment | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const resolvedParams = use(params)

  const fetchPayment = async () => {
    setLoading(true)
    const { data, error } = await supabaseClient
      .from('payments')
      .select(`
        *,
        sale:sale_id (
          id,
          status,
          total_amount,
          sale_date,
          client:client_id (
            id,
            name
          )
        )
      `)
      .eq('id', resolvedParams.id)
      .single()

    if (error) {
      console.error('Error fetching payment:', error)
      return
    }
    setPayment(data)
    setLoading(false)
  }

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    checkSession()
    fetchPayment()
  }, [resolvedParams.id, router])

  // Add effect to refetch data when window regains focus (when returning from edit)
  useEffect(() => {
    const handleFocus = () => {
      fetchPayment()
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [resolvedParams.id])

  const handleDeletePayment = async () => {
    if (!confirm('Are you sure you want to delete this payment? This action cannot be undone.')) {
      return
    }

    setDeleting(true)
    try {
      const { error } = await supabaseClient
        .from('payments')
        .delete()
        .eq('id', resolvedParams.id)

      if (error) {
        console.error('Error deleting payment:', error)
        alert('Failed to delete payment')
        return
      }

      alert('Payment deleted successfully')
      router.push('/payments')
    } catch (error) {
      console.error('Error in delete operation:', error)
      alert('Failed to delete payment')
    } finally {
      setDeleting(false)
    }
  }

  const handleEditPayment = () => {
    router.push(`/payments/${resolvedParams.id}/edit`)
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (!payment) {
    return <div>Payment not found</div>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
            Payment Details
          </h2>
          <p className="text-ink/60 mt-2">View and manage payment information</p>
        </div>
        <div className="flex gap-3">
          <Link href="/payments">
            <Button variant="outline" className="rounded-xl border-ink/10 hover:bg-ink/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Payments
            </Button>
          </Link>
          <Button 
            variant="outline" 
            className="rounded-xl border-ink/10 hover:bg-ink/10"
            onClick={handleEditPayment}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Payment
          </Button>
          <Button 
            variant="outline" 
            className="rounded-xl border-red-500/20 hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-400 text-red-700 dark:text-red-400"
            onClick={handleDeletePayment}
            disabled={deleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {deleting ? 'Deleting...' : 'Delete Payment'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Payment Information */}
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Payment Information</CardTitle>
            <CardDescription>
              Payment #{payment.id} - {payment.payment_date ? 
                new Date(payment.payment_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                }) :
                new Date(payment.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-ink/70">Payment Amount</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-400">GH₵ {payment.amount.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-ink/70">Payment Method</p>
                <p className="font-medium capitalize">{payment.payment_method.replace('-', ' ')}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-ink/70">Payment Date</p>
                <p className="font-medium">
                  {payment.payment_date ? 
                    new Date(payment.payment_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    }) :
                    new Date(payment.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })
                  }
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-ink/70">Created Date</p>
                <p className="font-medium">
                  {new Date(payment.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
              {payment.reference && (
                <div className="space-y-1">
                  <p className="text-sm text-ink/70">Reference</p>
                  <p className="font-medium">{payment.reference}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Related Sale Information */}
        {payment.sale && (
          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Related Sale</CardTitle>
              <CardDescription>
                Sale information associated with this payment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-ink/70">Sale ID</p>
                  <Link href={`/sales/${payment.sale.id}`}>
                    <p className="font-medium text-green-700 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 cursor-pointer">
                      #{payment.sale.id}
                    </p>
                  </Link>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-ink/70">Client</p>
                  <Link href={`/clients/${payment.sale.client.id}`}>
                    <p className="font-medium text-green-700 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 cursor-pointer">
                      {payment.sale.client.name}
                    </p>
                  </Link>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-ink/70">Sale Amount</p>
                  <p className="font-medium">GH₵ {payment.sale.total_amount.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-ink/70">Sale Status</p>
                  <Badge
                    variant={payment.sale.status === "completed" ? "outline" : "destructive"}
                    className={
                      payment.sale.status === "completed"
                        ? "border-green-500/50 text-green-700 dark:text-green-400"
                        : "bg-orange-500/20 text-orange-700 dark:text-orange-400 hover:bg-orange-500/30 border-0"
                    }
                  >
                    {payment.sale.status === "completed" ? "Completed" : "Pending"}
                  </Badge>
                </div>
              </div>

              {/* Payment vs Sale Amount Comparison */}
              <div className="p-4 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-ink/10">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-ink/70">Payment Coverage</p>
                    <p className="text-lg font-semibold">
                      {((payment.amount / payment.sale.total_amount) * 100).toFixed(1)}% of sale amount
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-ink/70">Remaining Balance</p>
                    <p className="text-lg font-semibold">
                      GH₵ {(payment.sale.total_amount - payment.amount).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
} 