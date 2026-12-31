"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { supabaseClient } from "@/lib/supabase"

const MAX_SIZE = 10 * 1024 * 1024
const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"]

export default function UploadDocumentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [clients, setClients] = useState<{ id: string; name: string }[]>([])
  const [sales, setSales] = useState<{ id: string; total_amount: number; created_at: string }[]>([])
  const [selectedClient, setSelectedClient] = useState(searchParams.get("client") || "")
  const [selectedSale, setSelectedSale] = useState("")
  const [documentType, setDocumentType] = useState("invoice")
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchClients = async () => {
      const { data, error } = await supabaseClient.from("clients").select("id, name").order("name")
      if (error) {
        setError("Could not load your clients. Please reload the page.")
        return
      }
      setClients(data || [])
    }
    fetchClients()
  }, [])

  useEffect(() => {
    if (!selectedClient) return
    const fetchSales = async () => {
      const { data } = await supabaseClient
        .from("sales")
        .select("id, total_amount, created_at")
        .eq("client_id", selectedClient)
        .order("created_at", { ascending: false })
      setSales(data || [])
    }
    fetchSales()
  }, [selectedClient])

  const chooseFile = (chosen?: File) => {
    if (!chosen) return
    const extension = chosen.name.split(".").pop()?.toLowerCase() || ""
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Only PDF, JPG and PNG files can be uploaded.")
      return
    }
    if (chosen.size > MAX_SIZE) {
      setError("That file is larger than 10MB.")
      return
    }
    setError("")
    setFile(chosen)
  }

  const handleUpload = async () => {
    if (!file || !selectedClient || !documentDate) {
      setError("Choose a client, a date and a file.")
      return
    }
    setUploading(true)
    setError("")

    const { data: { session } } = await supabaseClient.auth.getSession()
    if (!session) {
      router.push("/login")
      return
    }

    const filePath = `${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`
    const storage = supabaseClient.storage.from("documents")
    const { error: uploadError } = await storage.upload(filePath, file)
    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`)
      setUploading(false)
      return
    }

    const { error: insertError } = await supabaseClient.from("documents").insert({
      name: file.name,
      type: documentType,
      size: file.size,
      file_path: filePath,
      client_id: selectedClient,
      sale_id: selectedSale && selectedSale !== "none" ? selectedSale : null,
      document_date: documentDate,
      notes: notes.trim() || null,
      created_by: session.user.id,
    })
    if (insertError) {
      await storage.remove([filePath]) // don't leave a file that no record points to
      setError(`Upload failed: ${insertError.message}`)
      setUploading(false)
      return
    }

    router.push("/documents")
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center gap-2">
        <Link href="/documents">
          <Button variant="outline" size="icon" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-800 dark:from-purple-400 dark:to-pink-600">
          Upload Document
        </h2>
      </div>

      <Card className="max-w-2xl mx-auto bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Document Information</CardTitle>
          <CardDescription>Upload a receipt, invoice, or other document</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="document-type">Document Type *</Label>
            <Select value={documentType} onValueChange={setDocumentType}>
              <SelectTrigger
                id="document-type"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                <SelectItem value="invoice">Invoice</SelectItem>
                <SelectItem value="receipt">Receipt</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client">Client *</Label>
            <Select
              value={selectedClient}
              onValueChange={(value) => {
                setSelectedClient(value)
                setSelectedSale("")
              }}
            >
              <SelectTrigger
                id="client"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
              >
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sale">Related Sale (Optional)</Label>
            <Select value={selectedSale} onValueChange={setSelectedSale} disabled={!selectedClient}>
              <SelectTrigger id="sale" className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500">
                <SelectValue placeholder="Select related sale" />
              </SelectTrigger>
              <SelectContent className="bg-paper/90 backdrop-blur-md border-ink/10">
                <SelectItem value="none">No specific sale</SelectItem>
                {sales.map((sale) => (
                  <SelectItem key={sale.id} value={sale.id}>
                    GH₵{sale.total_amount.toFixed(2)} ({new Date(sale.created_at).toLocaleDateString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Document Date *</Label>
            <Input
              id="date"
              type="date"
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
              className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Document File *</Label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                chooseFile(e.dataTransfer.files[0])
              }}
              className="border-2 border-dashed border-ink/10 rounded-xl p-8 flex flex-col items-center justify-center bg-gradient-to-br from-purple-500/5 to-pink-600/5">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-600/20 flex items-center justify-center mb-4">
                <Upload className="h-8 w-8 text-purple-700 dark:text-purple-400" />
              </div>
              <p className="text-sm text-ink mb-2">{file ? file.name : "Drag and drop or click to upload"}</p>
              <p className="text-xs text-muted-foreground mb-4">Supports PDF, JPG, PNG (Max 10MB)</p>
              <Input
                id="file"
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => chooseFile(e.target.files?.[0])}
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById("file")?.click()}
                className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-purple-700 dark:hover:text-purple-400"
              >
                Select File
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes about this document"
              className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Link href="/documents">
            <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
              Cancel
            </Button>
          </Link>
          <Button
            onClick={handleUpload}
            disabled={!file || !selectedClient || uploading}
            className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload Document"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
