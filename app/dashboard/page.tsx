"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Overview } from "@/components/overview"
import { RecentSales } from "@/components/recent-sales"
import { supabaseClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

interface DashboardStats {
  totalSales: number
  totalClients: number
  totalProducts: number
  totalRevenue: number
  totalCredits: number
  recentSales: any[]
  monthlySales: {
    month: string
    total: number
  }[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalClients: 0,
    totalProducts: 0,
    totalRevenue: 0,
    totalCredits: 0,
    recentSales: [],
    monthlySales: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabaseClient.auth.getSession()
        console.log("Dashboard session check:", { session: !!session, error })
        
        if (error) {
          console.error("Session check error:", error)
          return
        }
        
        if (!session) {
          console.log("No session found, redirecting to login")
          router.push('/login')
          return
        }
        
        console.log("Session found, proceeding with dashboard")
      } catch (error) {
        console.error("Error checking session:", error)
      }
    }

    const fetchDashboardData = async () => {
      try {
        // Get total sales count and revenue
        const { count: salesCount, data: salesData } = await supabaseClient
          .from('sales')
          .select('*', { count: 'exact' })

        const totalRevenue = salesData?.reduce((sum, sale) => sum + (sale.total_amount || 0), 0) || 0

        // Get total clients count
        const { count: clientsCount } = await supabaseClient
          .from('clients')
          .select('*', { count: 'exact' })

        // Get total payments to calculate credits
        const { data: paymentsData } = await supabaseClient
          .from('payments')
          .select('amount')

        const totalPayments = paymentsData?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0
        const totalCredits = totalRevenue - totalPayments

        // Get recent sales with client info
        const { data: recentSales } = await supabaseClient
          .from('sales')
          .select(`
            id,
            created_at,
            sale_date,
            total_amount,
            client:client_id (
              name
            )
          `)
          .order('created_at', { ascending: false })
          .limit(5)

        // Get monthly sales data for the chart
        const { data: monthlySalesData } = await supabaseClient
          .from('sales')
          .select('created_at, total_amount')
          .gte('created_at', new Date(new Date().getFullYear(), 0, 1).toISOString())
          .order('created_at', { ascending: true })

        // Process monthly sales data
        const monthlySales = monthlySalesData?.reduce((acc: any[], sale) => {
          const month = new Date(sale.created_at).toLocaleString('default', { month: 'long' })
          const existingMonth = acc.find(m => m.month === month)
          if (existingMonth) {
            existingMonth.total += sale.total_amount
          } else {
            acc.push({ month, total: sale.total_amount })
          }
          return acc
        }, []) || []

        setStats({
          totalSales: salesCount || 0,
          totalClients: clientsCount || 0,
          totalProducts: 0,
          totalRevenue,
          totalCredits,
          recentSales: recentSales || [],
          monthlySales
        })
        setLoading(false)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        setLoading(false)
      }
    }

    checkSession()
    fetchDashboardData()

    // Set up auth state change listener - only redirect on explicit sign out
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event, session) => {
      console.log("Auth state change:", { event, session: !!session })
      if (event === 'SIGNED_OUT') {
        console.log("User signed out, redirecting to login")
        router.push('/login')
      }
      // Don't redirect on TOKEN_REFRESHED, SIGNED_IN, or other events
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [router])

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GHS {stats.totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
              Lifetime sales revenue
                </p>
              </CardContent>
            </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700 dark:text-orange-400">GHS {stats.totalCredits.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Total amount owed by clients
            </p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.totalSales}</div>
                <p className="text-xs text-muted-foreground">
              Total number of sales
                </p>
              </CardContent>
            </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
              </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.totalClients}</div>
                <p className="text-xs text-muted-foreground">
              Total number of clients
                </p>
              </CardContent>
            </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Sale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              GHS {stats.totalSales ? (stats.totalRevenue / stats.totalSales).toFixed(2) : '0.00'}
                </div>
                <p className="text-xs text-muted-foreground">
              Average sale value
                </p>
              </CardContent>
            </Card>
          </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-paper/40 backdrop-blur-md border-ink/10">
              <CardHeader>
            <CardTitle>Overview</CardTitle>
              </CardHeader>
          <CardContent className="pl-2">
            <Overview data={stats.monthlySales} />
              </CardContent>
            </Card>
        <Card className="col-span-3 bg-paper/40 backdrop-blur-md border-ink/10">
              <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>
              Latest transactions
            </CardDescription>
              </CardHeader>
              <CardContent>
            <RecentSales sales={stats.recentSales} />
              </CardContent>
            </Card>
          </div>
    </div>
  )
}
