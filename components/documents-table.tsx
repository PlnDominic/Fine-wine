"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Eye, MoreHorizontal, FileText } from "lucide-react"
import { format } from "date-fns"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@supabase/ssr"

interface Document {
  id: string
  name: string
  type: string
  created_at: string
  client: {
    id: string
    name: string
  }
  size: number
  status: string
  file_path: string
  sale_id?: string
}

interface Sale {
  id: string
  created_at: string
  invoice_url: string
  client: {
    id: string
    name: string
  }
}

interface RawSale {
  id: string
  created_at: string
  invoice_url: string
  client: [{
    id: string
    name: string
  }]
}

interface DatabaseDocument {
  id: string
  name: string
  type: string
  created_at: string
  clients: {
    id: string
    name: string
  }
  size: number
  status: string
  file_path: string
}

export function DocumentsTable() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  
  // Initialize Supabase client
  const supabaseClient = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const fetchDocuments = async () => {
      // Get sales with invoices first
      const { data: salesData, error: salesError } = await supabaseClient
        .from('sales')
        .select(`
          id,
          created_at,
          invoice_url,
          client:clients (
            id,
            name
          )
        `)
        .not('invoice_url', 'is', null)

      if (salesError) {
        console.error('Error fetching sales:', salesError)
        return
      }

      // Convert sales with invoices to document format
      const invoiceDocuments = ((salesData || []) as RawSale[]).map(sale => ({
        id: `invoice-${sale.id}`,
        name: `Invoice-${sale.id}`,
        type: 'invoice',
        created_at: sale.created_at,
        client: Array.isArray(sale.client) ? sale.client[0] : sale.client,
        size: 0,
        status: 'active',
        file_path: sale.invoice_url,
        sale_id: sale.id
      }))

      // Get documents from the documents table
      const { data: docsData, error: docsError } = await supabaseClient
        .from('documents')
        .select(`
          *,
          clients (
            id,
            name
          )
        `)
        .order('created_at', { ascending: false })

      if (docsError) {
        console.error('Error fetching documents:', docsError)
        return
      }

      // Transform the response to match the Document interface
      const transformedDocs = (docsData as DatabaseDocument[] || []).map(doc => ({
        ...doc,
        client: doc.clients
      }))

      // Combine both sets of documents
      const allDocuments = [...invoiceDocuments, ...transformedDocs]
      setDocuments(allDocuments)
      setLoading(false)
    }

    fetchDocuments()
  }, [])

  const handleDownload = async (document: Document) => {
    try {
      const { data, error } = await supabaseClient.storage
        .from('documents')
        .download(document.file_path)

      if (error) {
        console.error('Error downloading document:', error)
        return
      }

      // Create a download link and trigger it
      const url = window.URL.createObjectURL(data)
      const link = window.document.createElement('a')
      link.href = url
      link.download = document.name
      window.document.body.appendChild(link)
      link.click()
      window.document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading document:', error)
    }
  }

  const handleView = (document: Document) => {
    if (document.sale_id) {
      router.push(`/sales/${document.sale_id}`)
    } else {
      handleDownload(document)
    }
  }

  if (loading) {
    return <div className="text-center py-4">Loading documents...</div>
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="rounded-xl overflow-hidden border border-ink/10 bg-paper/40 backdrop-blur-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-ink/5">
            <TableRow className="hover:bg-ink/5 border-ink/10">
              <TableHead className="text-ink/70 whitespace-nowrap">Document</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Type</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Client</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Date</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Size</TableHead>
              <TableHead className="text-ink/70 whitespace-nowrap">Status</TableHead>
              <TableHead className="text-right text-ink/70 whitespace-nowrap">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.length === 0 ? (
              <TableRow className="hover:bg-ink/5 border-ink/10">
                <TableCell colSpan={7} className="text-center text-muted-foreground py-6">
                  No documents uploaded yet. Click "Upload Document" to add your first document.
                </TableCell>
              </TableRow>
            ) : (
              documents.map((doc) => (
                <TableRow key={doc.id} className="hover:bg-ink/5 border-ink/10">
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-green-700 dark:text-green-400" />
                      </div>
                      <span className="font-medium">{doc.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant={doc.type === "invoice" ? "default" : doc.type === "receipt" ? "secondary" : "outline"}
                      className={
                        doc.type === "invoice"
                          ? "bg-green-500/20 text-green-700 dark:text-green-400 hover:bg-green-500/30"
                          : doc.type === "receipt"
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/30"
                            : "bg-blue-500/20 text-blue-700 dark:text-blue-400 hover:bg-blue-500/30 border-0"
                      }
                    >
                      {doc.type.charAt(0).toUpperCase() + doc.type.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{doc.client?.name || "N/A"}</TableCell>
                  <TableCell className="whitespace-nowrap">{format(new Date(doc.created_at), "MMM dd, yyyy")}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatFileSize(doc.size)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant={doc.status === "active" ? "outline" : "secondary"}
                      className={
                        doc.status === "active" ? "border-green-500/50 text-green-700 dark:text-green-400" : "bg-gray-500/20 text-gray-600 dark:text-gray-400"
                      }
                    >
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                        onClick={() => handleView(doc)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                        onClick={() => handleDownload(doc)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-ink/10">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-paper/90 backdrop-blur-md border-ink/10">
                          <DropdownMenuItem>Rename</DropdownMenuItem>
                          <DropdownMenuItem>Move to Folder</DropdownMenuItem>
                          <DropdownMenuItem>Archive</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-700 dark:text-red-400">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
