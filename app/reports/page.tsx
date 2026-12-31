import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart3, TrendingUp, Download, DollarSign, Users, Package } from "lucide-react"

export default function ReportsPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
          Reports & Analytics
        </h2>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Select defaultValue="this-month">
            <SelectTrigger className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl focus-visible:ring-purple-500 w-full sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-green-700 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">GH₵125,430.00</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+12.5%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Package className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+8.2%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Users className="h-4 w-4 text-purple-700 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">89</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+5.1%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
            <div className="h-8 w-8 rounded-full bg-orange-500/20 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-orange-700 dark:text-orange-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">GH₵100.58</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+3.7%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList className="bg-paper/40 backdrop-blur-md border border-ink/10 rounded-xl p-1 w-full sm:w-auto">
          <TabsTrigger
            value="sales"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink flex-1 sm:flex-none"
          >
            Sales Reports
          </TabsTrigger>
          <TabsTrigger
            value="financial"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink flex-1 sm:flex-none"
          >
            Financial
          </TabsTrigger>
          <TabsTrigger
            value="clients"
            className="rounded-lg data-[state=active]:bg-ink/10 data-[state=active]:text-ink flex-1 sm:flex-none"
          >
            Client Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6">
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Sales Trend</CardTitle>
                <CardDescription>Monthly sales performance over the last 12 months</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-purple-500/50" />
                  <span>Sales trend chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Top Products</CardTitle>
                <CardDescription>Best selling products this month</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-pink-500/50" />
                  <span>Product performance chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Sales by Region</CardTitle>
              <CardDescription>Geographic distribution of sales</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <div className="text-muted-foreground flex flex-col items-center">
                <BarChart3 className="h-16 w-16 mb-4 text-blue-500/50" />
                <span>Regional sales map will be displayed here</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Revenue vs Expenses</CardTitle>
                <CardDescription>Monthly financial overview</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-green-500/50" />
                  <span>Financial overview chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Payment Methods</CardTitle>
                <CardDescription>Distribution of payment methods used</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-cyan-500/50" />
                  <span>Payment methods chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Outstanding Credits</CardTitle>
              <CardDescription>Aging analysis of unpaid invoices</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <div className="text-muted-foreground flex flex-col items-center">
                <BarChart3 className="h-16 w-16 mb-4 text-red-500/50" />
                <span>Credit aging chart will be displayed here</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients" className="space-y-6">
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Top Clients</CardTitle>
                <CardDescription>Clients by total purchase value</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-purple-500/50" />
                  <span>Top clients chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Client Growth</CardTitle>
                <CardDescription>New client acquisition over time</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <div className="text-muted-foreground flex flex-col items-center">
                  <BarChart3 className="h-16 w-16 mb-4 text-blue-500/50" />
                  <span>Client growth chart will be displayed here</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Client Activity</CardTitle>
              <CardDescription>Client engagement and purchase frequency</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <div className="text-muted-foreground flex flex-col items-center">
                <BarChart3 className="h-16 w-16 mb-4 text-orange-500/50" />
                <span>Client activity chart will be displayed here</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
