"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DocumentsTable } from "@/components/documents-table"
import { Upload, Search, Filter } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"
import { supabaseClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

interface DocumentSummary {
  totalCount: number
  invoiceCount: number
  receiptCount: number
  totalSize: number
  maxStorage: number
}

export default function DocumentsPage() {
  const [summary, setSummary] = useState<DocumentSummary>({
    totalCount: 0,
    invoiceCount: 0,
    receiptCount: 0,
    totalSize: 0,
    maxStorage: 10 * 1024 * 1024 * 1024 // 10 GB in bytes
  })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }
    }

    const fetchSummary = async () => {
      // Fetch all documents
      const { data: allDocs, error: allDocsError } = await supabaseClient
        .from('documents')
        .select('type, size')

      if (allDocsError) {
        console.error('Error fetching documents:', allDocsError)
        return
      }

      const totalCount = allDocs?.length || 0
      const invoiceCount = allDocs?.filter(doc => doc.type === 'invoice').length || 0
      const receiptCount = allDocs?.filter(doc => doc.type === 'receipt').length || 0
      const totalSize = allDocs?.reduce((sum, doc) => sum + (doc.size || 0), 0) || 0

      setSummary({
        totalCount,
        invoiceCount,
        receiptCount,
        totalSize,
        maxStorage: 10 * 1024 * 1024 * 1024 // 10 GB in bytes
      })
      setLoading(false)
    }

    checkSession()
    fetchSummary()
  }, [router])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600">
          Documents
        </h2>
        <Link href="/documents/upload">
          <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl w-full sm:w-auto">
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-black/40 backdrop-blur-md border-white/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">{summary.totalCount}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-md border-white/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Invoices</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">{summary.invoiceCount}</div>
            <p className="text-xs text-muted-foreground">
              {summary.totalCount > 0
                ? `${((summary.invoiceCount / summary.totalCount) * 100).toFixed(1)}% of total`
                : '0% of total'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-md border-white/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Receipts</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">{summary.receiptCount}</div>
            <p className="text-xs text-muted-foreground">
              {summary.totalCount > 0
                ? `${((summary.receiptCount / summary.totalCount) * 100).toFixed(1)}% of total`
                : '0% of total'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-md border-white/10 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-xl"></div>
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-xl md:text-2xl font-bold">{formatFileSize(summary.totalSize)}</div>
            <p className="text-xs text-muted-foreground">of {formatFileSize(summary.maxStorage)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            className="pl-10 bg-black/40 backdrop-blur-md border-white/10 rounded-xl focus-visible:ring-green-500"
          />
        </div>
        <Button
          variant="outline"
          className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10 hover:text-green-400 w-full sm:w-auto"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filter
        </Button>
      </div>

      <DocumentsTable />
    </div>
  )
}
