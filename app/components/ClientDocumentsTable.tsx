import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

interface ClientDocumentsTableProps {
  documents: {
    id: string
    name: string
    type: string
    created_at: string
    url: string
  }[]
}

export function ClientDocumentsTable({ documents }: ClientDocumentsTableProps) {
  if (!documents) return null

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.id}>
              <TableCell>{document.name}</TableCell>
              <TableCell>
                <Badge variant="default">
                  {document.type}
                </Badge>
              </TableCell>
              <TableCell>{format(new Date(document.created_at), 'MMM d, yyyy')}</TableCell>
              <TableCell>
                <a href={document.url} target="_blank" rel="noopener noreferrer" className="text-purple-700 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                  View
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
