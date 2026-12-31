"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PaymentsTable } from "@/components/payments-table"
import { Plus, Search, Filter, RefreshCw } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState, useRef } from "react"
import { supabaseClient } from "@/lib/supabase"
import { useRouter, useSearchParams } from "next/navigation"

interface PaymentSummary {
  todayCount: number
  todayAmount: number
  weekCount: number
  weekAmount: number
  monthCount: number
  monthAmount: number
  pendingCount: number
  pendingAmount: number
  totalCredits: number
}

export default function PaymentsPage() {
  const [summary, setSummary] = useState<PaymentSummary>({
    todayCount: 0,
    todayAmount: 0,
    weekCount: 0,
    weekAmount: 0,
    monthCount: 0,
    monthAmount: 0,
    pendingCount: 0,
    pendingAmount: 0,
    totalCredits: 0
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const router = useRouter()
  const searchParams = useSearchParams()
  const paymentsTableRef = useRef<{ refreshPayments: () => void }>(null)

  const fetchSummary = async () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)
    
    const monthAgo = new Date(today)
    monthAgo.setMonth(monthAgo.getMonth() - 1)

    try {
      // Fetch today's payments
      const { data: todayPayments, error: todayError } = await supabaseClient
        .from('payments')
        .select('*')
        .gte('created_at', today.toISOString())

      // Fetch this week's payments
      const { data: weekPayments, error: weekError } = await supabaseClient
        .from('payments')
        .select('*')
        .gte('created_at', weekAgo.toISOString())

      // Fetch this month's payments
      const { data: monthPayments, error: monthError } = await supabaseClient
        .from('payments')
        .select('*')
        .gte('created_at', monthAgo.toISOString())

      // Fetch all sales to calculate total credits
      const { data: salesData, error: salesError } = await supabaseClient
        .from('sales')
        .select('total_amount')

      // Fetch all payments
      const { data: allPayments, error: allPaymentsError } = await supabaseClient
        .from('payments')
        .select('amount')

      // Calculate total credits (total sales - total payments)
      const totalSales = salesData?.reduce((sum, sale) => sum + (sale.total_amount || 0), 0) || 0
      const totalPayments = allPayments?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0
      const totalCredits = totalSales - totalPayments

      // Fetch pending payments
      console.log('Fetching pending payments...')
      const { data: pendingPayments, error: pendingError } = await supabaseClient
        .from('payments')
        .select(`
          *,
          sale:sale_id!inner (
            id,
            status
          )
        `)
        .eq('sale.status', 'pending')

      if (todayError || weekError || monthError || pendingError || salesError || allPaymentsError) {
        console.error('Error fetching payment summary:', { 
          todayError,
          weekError,
          monthError,
          pendingError,
          salesError,
          allPaymentsError
        })
        return
      }

      setSummary({
        todayCount: todayPayments?.length || 0,
        todayAmount: todayPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
        weekCount: weekPayments?.length || 0,
        weekAmount: weekPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
        monthCount: monthPayments?.length || 0,
        monthAmount: monthPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
        pendingCount: pendingPayments?.length || 0,
        pendingAmount: pendingPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
        totalCredits
      })
      setLoading(false)
    } catch (error) {
      console.error('Error in fetchSummary:', error)
      setLoading(false)
    }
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
    fetchSummary()
  }, [router])

  // Simple and reliable refresh when returning from edit
  useEffect(() => {
    const forceRefresh = localStorage.getItem('force-refresh')
    const updatedParam = searchParams.get('updated')
    
    if (forceRefresh || updatedParam) {
      console.log('Forcing refresh due to payment update')
      localStorage.removeItem('force-refresh')
      localStorage.removeItem('payment-updated')
      
      // Clear the updated parameter from URL
      if (updatedParam) {
        const url = new URL(window.location.href)
        url.searchParams.delete('updated')
        window.history.replaceState({}, '', url.toString())
      }
      
      // Force immediate refresh
      setRefreshKey(prev => prev + 1)
      fetchSummary()
    }
  }, [searchParams])

  // Also refresh when the page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && localStorage.getItem('force-refresh')) {
        console.log('Page visible, refreshing due to payment update')
        localStorage.removeItem('force-refresh')
        setRefreshKey(prev => prev + 1)
        fetchSummary()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    console.log('Manual refresh triggered')
    
    // Clear any cached data
    localStorage.removeItem('payments-cache')
    
    await fetchSummary()
    if (paymentsTableRef.current) {
      paymentsTableRef.current.refreshPayments()
    }
    setRefreshKey(prev => prev + 1) // Force component re-render
    setRefreshing(false)
  }

  // Hard refresh function as fallback
  const handleHardRefresh = () => {
    localStorage.removeItem('force-refresh')
    localStorage.removeItem('payment-updated')
    window.location.reload()
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
          Payments
        </h2>
        <Button 
          variant="outline" 
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-xl border-ink/10 hover:bg-ink/10 w-full sm:w-auto"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
        <Button 
          variant="outline" 
          onClick={handleHardRefresh}
          className="rounded-xl border-orange-500/20 hover:bg-orange-500/10 hover:text-orange-700 dark:hover:text-orange-400 text-orange-700 dark:text-orange-400 w-full sm:w-auto"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Hard Refresh
        </Button>
        <Link href="/payments/new">
          <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Record Payment
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Total Payments Today</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold text-green-700 dark:text-green-400">GH₵{summary.todayAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{summary.todayCount} transactions</p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">GH₵{summary.weekAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{summary.weekCount} transactions</p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">GH₵{summary.monthAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{summary.monthCount} transactions</p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Outstanding Credits</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold text-orange-700 dark:text-orange-400">GH₵{summary.totalCredits.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Total amount owed by clients</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search payments..."
            className="pl-10 bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl focus-visible:ring-green-500"
          />
        </div>
        <Button
          variant="outline"
          className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400 w-full sm:w-auto"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filter
        </Button>
      </div>

      <PaymentsTable key={refreshKey} ref={paymentsTableRef} />
    </div>
  )
}
