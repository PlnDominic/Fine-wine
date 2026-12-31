"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { Download, Eye, FileText, Filter, MoreHorizontal, Search } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "@/components/ui/use-toast"
import { supabaseClient } from "@/lib/supabase"

// A row is either an uploaded document or the invoice attached to a sale
interface Row {
  id: string
  name: string
  type: string
  date: string
  clientName: string
  size: number | null
  status: string
  folder: string | null
  filePath: string
  saleId: string | null
  isInvoice: boolean
}

type Editing = { doc: Row; field: "name" | "folder" }

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const formatFileSize = (bytes: number | null) => {
  if (!bytes) return "—"
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`
}

const fail = (title: string, description?: string) => toast({ variant: "destructive", title, description })

export function DocumentsTable() {
  const router = useRouter()
  const [documents, setDocuments] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [folderFilter, setFolderFilter] = useState("all")
  const [showArchived, setShowArchived] = useState(false)

  const [editing, setEditing] = useState<Editing | null>(null)
  const [value, setValue] = useState("")
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [busy, setBusy] = useState(false)

  const fetchDocuments = useCallback(async () => {
    const [sales, docs] = await Promise.all([
      supabaseClient
        .from("sales")
        .select("id, created_at, invoice_url, client:clients (name)")
        .not("invoice_url", "is", null),
      supabaseClient.from("documents").select("*, clients (name)"),
    ])

    const error = sales.error || docs.error
    if (error) {
      setLoadError(error.message)
      setLoading(false)
      return
    }

    const invoices: Row[] = (sales.data || []).map((sale: any) => ({
      id: `invoice-${sale.id}`,
      name: `Invoice-${String(sale.id).slice(0, 8)}`,
      type: "invoice",
      date: sale.created_at,
      clientName: (Array.isArray(sale.client) ? sale.client[0] : sale.client)?.name || "N/A",
      size: null,
      status: "active",
      folder: null,
      filePath: sale.invoice_url,
      saleId: sale.id,
      isInvoice: true,
    }))

    const uploaded: Row[] = (docs.data || []).map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      type: doc.type,
      date: doc.document_date || doc.created_at,
      clientName: doc.clients?.name || "N/A",
      size: doc.size,
      status: doc.status || "active",
      folder: doc.folder || null,
      filePath: doc.file_path,
      saleId: doc.sale_id,
      isInvoice: false,
    }))

    setDocuments([...invoices, ...uploaded].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)))
    setLoadError("")
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const types = Array.from(new Set(documents.map((doc) => doc.type))).sort()
  const folders = Array.from(new Set(documents.flatMap((doc) => (doc.folder ? [doc.folder] : [])))).sort()
  // If the chosen folder or type no longer exists, fall back to showing everything
  const activeType = types.includes(typeFilter) ? typeFilter : "all"
  const activeFolder = folders.includes(folderFilter) ? folderFilter : "all"

  const query = search.trim().toLowerCase()
  const visible = documents.filter(
    (doc) =>
      (showArchived || doc.status !== "archived") &&
      (activeType === "all" || doc.type === activeType) &&
      (activeFolder === "all" || doc.folder === activeFolder) &&
      (!query || [doc.name, doc.clientName, doc.type, doc.folder || ""].some((text) => text.toLowerCase().includes(query))),
  )
  const activeFilters = [activeType !== "all", activeFolder !== "all", showArchived].filter(Boolean).length

  const handleDownload = async (doc: Row) => {
    // The bucket is private, so files are fetched with the signed-in user's session
    const { data, error } = await supabaseClient.storage.from("documents").download(doc.filePath)
    if (error) return fail("Could not download the file", error.message)

    const extension = doc.filePath.split(".").pop()
    const url = URL.createObjectURL(data)
    const link = window.document.createElement("a")
    link.href = url
    link.download = doc.name.includes(".") ? doc.name : `${doc.name}.${extension}`
    window.document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const handleView = (doc: Row) => (doc.saleId ? router.push(`/sales/${doc.saleId}`) : handleDownload(doc))

  // Row level security reports a blocked change as success with no rows, so ask for the row back
  const updateDocument = async (doc: Row, changes: Record<string, string | null>) => {
    const { data, error } = await supabaseClient.from("documents").update(changes).eq("id", doc.id).select("id")
    if (error || !data?.length) {
      const needsSql = error && "folder" in changes && /folder/.test(error.message)
      fail(
        "Could not save the change",
        needsSql ? "Folders need a database update. Run supabase/init.sql in Supabase." : error?.message,
      )
      return false
    }
    await fetchDocuments()
    return true
  }

  const startEditing = (doc: Row, field: Editing["field"]) => {
    setEditing({ doc, field })
    setValue(field === "name" ? doc.name : doc.folder || "")
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editing) return
    const text = value.trim()
    if (editing.field === "name" && !text) return

    setBusy(true)
    const saved = await updateDocument(editing.doc, { [editing.field]: text || null })
    setBusy(false)
    if (saved) setEditing(null)
  }

  // Removes the stored file unless another document or sale still points to it
  const removeFileIfUnused = async (filePath: string) => {
    const [docs, sales] = await Promise.all([
      supabaseClient.from("documents").select("id").eq("file_path", filePath),
      supabaseClient.from("sales").select("id").eq("invoice_url", filePath),
    ])
    if (docs.error || sales.error || docs.data?.length || sales.data?.length) return
    const { error } = await supabaseClient.storage.from("documents").remove([filePath])
    if (error) fail("The record was deleted, but its file could not be removed", error.message)
  }

  const handleDelete = async () => {
    if (!deleting) return
    const request = deleting.isInvoice
      ? supabaseClient.from("sales").update({ invoice_url: null }).eq("id", deleting.saleId!)
      : supabaseClient.from("documents").delete().eq("id", deleting.id)
    const { data, error } = await request.select("id")
    if (error || !data?.length) return fail("Could not delete", error?.message)

    await removeFileIfUnused(deleting.filePath)
    setDeleting(null)
    await fetchDocuments()
  }

  if (loading) {
    return <div className="text-center py-4">Loading documents...</div>
  }

  if (loadError) {
    return (
      <div role="alert" className="rounded-xl border border-ink/10 p-6 text-center space-y-3">
        <p>Could not load documents: {loadError}</p>
        <Button variant="outline" onClick={fetchDocuments}>
          Try again
        </Button>
      </div>
    )
  }

  const iconButton = "h-8 w-8 rounded-lg hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search documents"
            placeholder="Search documents..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-10 bg-paper/40 border-ink/10 rounded-xl focus-visible:ring-green-500"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 w-full sm:w-auto">
              <Filter className="mr-2 h-4 w-4" />
              Filter{activeFilters > 0 ? ` (${activeFilters})` : ""}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 max-h-80 overflow-y-auto border-ink/10">
            <DropdownMenuLabel>Type</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={activeType} onValueChange={setTypeFilter}>
              <DropdownMenuRadioItem value="all">All types</DropdownMenuRadioItem>
              {types.map((type) => (
                <DropdownMenuRadioItem key={type} value={type}>
                  {capitalize(type)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            {folders.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Folder</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={activeFolder} onValueChange={setFolderFilter}>
                  <DropdownMenuRadioItem value="all">All folders</DropdownMenuRadioItem>
                  {folders.map((folder) => (
                    <DropdownMenuRadioItem key={folder} value={folder}>
                      {folder}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={showArchived} onCheckedChange={setShowArchived}>
              Show archived
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-xl overflow-hidden border border-ink/10 bg-paper/40">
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
            {visible.length === 0 ? (
              <TableRow className="hover:bg-ink/5 border-ink/10">
                <TableCell colSpan={7} className="text-center text-muted-foreground py-6">
                  {documents.length === 0
                    ? 'No documents uploaded yet. Click "Upload Document" to add your first document.'
                    : "No documents match your search or filter."}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((doc) => (
                <TableRow key={doc.id} className="hover:bg-ink/5 border-ink/10">
                  <TableCell>
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-8 w-8 shrink-0 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-green-700 dark:text-green-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-medium break-all">{doc.name}</span>
                        {doc.folder && <span className="block text-xs text-muted-foreground">{doc.folder}</span>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={
                        doc.type === "invoice"
                          ? "border-0 bg-green-500/20 text-green-700 dark:text-green-400"
                          : doc.type === "receipt"
                            ? "border-0 bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                            : "border-0 bg-blue-500/20 text-blue-700 dark:text-blue-400"
                      }
                    >
                      {capitalize(doc.type)}
                    </Badge>
                  </TableCell>
                  <TableCell>{doc.clientName}</TableCell>
                  <TableCell className="whitespace-nowrap">{format(new Date(doc.date), "MMM dd, yyyy")}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatFileSize(doc.size)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={
                        doc.status === "active"
                          ? "border-green-500/50 text-green-700 dark:text-green-400"
                          : "border-ink/20 text-ink/60"
                      }
                    >
                      {capitalize(doc.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className={iconButton} aria-label={`View ${doc.name}`} onClick={() => handleView(doc)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className={iconButton} aria-label={`Download ${doc.name}`} onClick={() => handleDownload(doc)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      {/* not modal, so that opening a dialog from the menu leaves the page clickable */}
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className={iconButton} aria-label={`More actions for ${doc.name}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="border-ink/10">
                          {!doc.isInvoice && (
                            <>
                              <DropdownMenuItem onSelect={() => startEditing(doc, "name")}>Rename</DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => startEditing(doc, "folder")}>Move to folder</DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => updateDocument(doc, { status: doc.status === "archived" ? "active" : "archived" })}
                              >
                                {doc.status === "archived" ? "Unarchive" : "Archive"}
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem className="text-red-700 dark:text-red-400" onSelect={() => setDeleting(doc)}>
                            {doc.isInvoice ? "Remove invoice" : "Delete"}
                          </DropdownMenuItem>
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

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-sm">
          <form onSubmit={handleSave} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{editing?.field === "folder" ? "Move to folder" : "Rename document"}</DialogTitle>
              <DialogDescription>
                {editing?.field === "folder"
                  ? "Type a folder name, or leave it empty to take the document out of its folder."
                  : "This changes the name shown here and used when downloading."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="document-value">{editing?.field === "folder" ? "Folder" : "Name"}</Label>
              <Input
                id="document-value"
                value={value}
                maxLength={200}
                list={editing?.field === "folder" ? "document-folders" : undefined}
                onChange={(event) => setValue(event.target.value)}
                required={editing?.field === "name"}
              />
              <datalist id="document-folders">
                {folders.map((folder) => (
                  <option key={folder} value={folder} />
                ))}
              </datalist>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={busy} className="bg-green-700 hover:bg-green-800 text-white">
                {busy ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{deleting?.isInvoice ? "Remove this invoice?" : "Delete this document?"}</AlertDialogTitle>
            <AlertDialogDescription className="break-all">
              {deleting?.isInvoice
                ? `${deleting.name} will be removed from its sale and the file deleted. The sale itself stays.`
                : `${deleting?.name} will be permanently deleted.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-700 text-white hover:bg-red-800" onClick={handleDelete}>
              {deleting?.isInvoice ? "Remove" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
