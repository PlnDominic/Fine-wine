"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"

interface ClientDocumentsTableProps {
  documents: Array<{
    id: string
    name: string
    type: string
    url: string
    created_at: string
  }>
}

export function ClientDocumentsTable({ documents }: ClientDocumentsTableProps) {
  if (!documents) return null

  return (
    <div className="rounded-xl overflow-hidden border border-white/10">
      <Table>
        <TableHeader className="bg-white/5">
          <TableRow className="hover:bg-white/5 border-white/10">
            <TableHead className="text-white/70">Document Name</TableHead>
            <TableHead className="text-white/70">Type</TableHead>
            <TableHead className="text-white/70">Created</TableHead>
            <TableHead className="text-right text-white/70">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id} className="hover:bg-white/5 border-white/10">
              <TableCell>{format(doc.date, "MMM dd, yyyy")}</TableCell>
              <TableCell className="font-medium">{doc.name}</TableCell>
              <TableCell>
                <Badge
                  variant={doc.type === "invoice" ? "default" : doc.type === "receipt" ? "secondary" : "outline"}
                  className={
                    doc.type === "invoice"
                      ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      : doc.type === "receipt"
                      ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                      : "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                  }
                >
                  {doc.type.charAt(0).toUpperCase() + doc.type.slice(1)}
                </Badge>
              </TableCell>
              <TableCell>{doc.size}</TableCell>
              <TableCell>
                {doc.saleId ? (
                  <a href={`/sales/${doc.saleId}`} className="text-green-400 hover:text-green-300 hover:underline">
                    #{doc.saleId}
                  </a>
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-lg bg-white/5 border-white/10 hover:bg-white/10 hover:text-green-400"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-lg bg-white/5 border-white/10 hover:bg-white/10 hover:text-green-400"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
