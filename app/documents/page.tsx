"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DocumentsTable } from "@/components/documents-table"
import { Upload, Search, Filter } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"
import { supabaseClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function DocumentsPage() {
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabaseClient.auth.getSession()
      if (!session) {
        router.push('/login')
      }
    }

    checkSession()
  }, [router])

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
          Documents
        </h2>
        <Link href="/documents/upload">
          <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl w-full sm:w-auto">
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            className="pl-10 bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl focus-visible:ring-green-500"
          />
        </div>
        <Button
          variant="outline"
          className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400 w-full sm:w-auto"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filter
        </Button>
      </div>

      <DocumentsTable />
    </div>
  )
}
