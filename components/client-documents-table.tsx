"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { supabaseClient } from "@/lib/supabase"

interface ClientDocumentsTableProps {
  documents: Array<{
    id: string
    name: string
    type: string
    file_path: string
    document_date?: string | null
    created_at: string
  }>
}

export function ClientDocumentsTable({ documents }: ClientDocumentsTableProps) {
  if (!documents) return null

  // The bucket is private, so files are fetched with the signed-in user's session
  const handleDownload = async (name: string, filePath: string) => {
    const { data, error } = await supabaseClient.storage.from("documents").download(filePath)
    if (error) {
      console.error("Error downloading document:", error)
      alert("Failed to download document")
      return
    }
    const url = URL.createObjectURL(data)
    const link = window.document.createElement("a")
    link.href = url
    link.download = name
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-xl overflow-hidden border border-ink/10">
      <Table>
        <TableHeader className="bg-ink/5">
          <TableRow className="hover:bg-ink/5 border-ink/10">
            <TableHead className="text-ink/70">Document Name</TableHead>
            <TableHead className="text-ink/70">Type</TableHead>
            <TableHead className="text-ink/70">Date</TableHead>
            <TableHead className="text-right text-ink/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id} className="hover:bg-ink/5 border-ink/10">
              <TableCell className="font-medium">{doc.name}</TableCell>
              <TableCell className="capitalize">{doc.type}</TableCell>
              <TableCell>{new Date(doc.document_date || doc.created_at).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Download ${doc.name}`}
                  onClick={() => handleDownload(doc.name, doc.file_path)}
                  className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                >
                  <Download className="h-4 w-4 mr-1" /> Download
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
