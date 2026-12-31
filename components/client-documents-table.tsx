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
    <div className="rounded-xl overflow-hidden border border-white/10">
      <Table>
        <TableHeader className="bg-white/5">
          <TableRow className="hover:bg-white/5 border-white/10">
            <TableHead className="text-white/70">Document Name</TableHead>
            <TableHead className="text-white/70">Type</TableHead>
            <TableHead className="text-white/70">Date</TableHead>
            <TableHead className="text-right text-white/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id} className="hover:bg-white/5 border-white/10">
              <TableCell className="font-medium">{doc.name}</TableCell>
              <TableCell className="capitalize">{doc.type}</TableCell>
              <TableCell>{new Date(doc.document_date || doc.created_at).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Download ${doc.name}`}
                  onClick={() => handleDownload(doc.name, doc.file_path)}
                  className="rounded-lg bg-white/5 border-white/10 hover:bg-white/10 hover:text-green-400"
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
