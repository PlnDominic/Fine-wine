"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import type { Document } from "@/types"

interface ClientDocumentsTableProps {
  documents: Document[]
}

export function ClientDocumentsTable({ documents }: ClientDocumentsTableProps) {
  return (
    <Table>
      <TableHeader className="bg-white/5">
        <TableRow className="hover:bg-white/5 border-white/10">
          <TableHead className="text-white/70">Date</TableHead>
          <TableHead className="text-white/70">Name</TableHead>
          <TableHead className="text-white/70">Type</TableHead>
          <TableHead className="text-white/70 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {documents.map((document) => (
          <TableRow key={document.id} className="hover:bg-white/5 border-white/10">
            <TableCell>{new Date(document.created_at).toLocaleDateString()}</TableCell>
            <TableCell>{document.name}</TableCell>
            <TableCell className="capitalize">{document.type}</TableCell>
            <TableCell className="text-right">
              <a href={document.url} target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10">
                  <Download className="h-4 w-4" />
                </Button>
              </a>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
} 