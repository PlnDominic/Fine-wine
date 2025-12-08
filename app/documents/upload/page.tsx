"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

// Sample client data
const clients = [
  { id: "1", name: "ABC Restaurant" },
  { id: "2", name: "XYZ Bar" },
  { id: "3", name: "123 Lounge" },
  { id: "4", name: "City Club" },
  { id: "5", name: "Downtown Pub" },
]

// Sample sales data
const sales = [
  { id: "1", client: "1", amount: 1250.0, date: "2023-05-22" },
  { id: "2", client: "1", amount: 980.0, date: "2023-05-15" },
  { id: "3", client: "1", amount: 1500.0, date: "2023-05-08" },
  { id: "4", client: "2", amount: 750.0, date: "2023-05-01" },
  { id: "5", client: "3", amount: 2100.0, date: "2023-04-25" },
]

export default function UploadDocumentPage() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client")

  const [selectedClient, setSelectedClient] = useState(clientId || "default")
  const [selectedSale, setSelectedSale] = useState("")
  const [documentType, setDocumentType] = useState("invoice")
  const [file, setFile] = useState<File | null>(null)

  // Filter sales by selected client
  const clientSales = sales.filter((sale) => sale.client === selectedClient)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center gap-2">
        <Link href="/documents">
          <Button variant="outline" size="icon" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          Upload Document
        </h2>
      </div>

      <Card className="max-w-2xl mx-auto bg-black/40 backdrop-blur-md border-white/10 rounded-xl">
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
                className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-purple-500"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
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
                className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-purple-500"
              >
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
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
              <SelectTrigger id="sale" className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-purple-500">
                <SelectValue placeholder="Select related sale" />
              </SelectTrigger>
              <SelectContent className="bg-black/90 backdrop-blur-md border-white/10">
                <SelectItem value="none">No specific sale</SelectItem>
                {clientSales.map((sale) => (
                  <SelectItem key={sale.id} value={sale.id}>
                    #{sale.id} - ${sale.amount.toFixed(2)} ({sale.date})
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
              defaultValue={new Date().toISOString().split("T")[0]}
              className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-purple-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Document File *</Label>
            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center bg-gradient-to-br from-purple-500/5 to-pink-600/5">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-600/20 flex items-center justify-center mb-4">
                <Upload className="h-8 w-8 text-purple-400" />
              </div>
              <p className="text-sm text-white mb-2">{file ? file.name : "Drag and drop or click to upload"}</p>
              <p className="text-xs text-muted-foreground mb-4">Supports PDF, JPG, PNG (Max 10MB)</p>
              <Input
                id="file"
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById("file")?.click()}
                className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10 hover:text-purple-400"
              >
                Select File
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              placeholder="Any additional notes about this document"
              className="bg-white/5 border-white/10 rounded-lg focus-visible:ring-purple-500"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Link href="/documents">
            <Button variant="outline" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
              Cancel
            </Button>
          </Link>
          <Button
            disabled={!file}
            className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
          >
            Upload Document
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
