import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ClientsTable } from "@/components/clients-table"
import { Plus, Search } from "lucide-react"
import Link from "next/link"

export default function ClientsPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Clients
        </h2>
        <Button asChild className="rounded-xl bg-primary hover:bg-primary/90 text-white">
          <Link href="/clients/new">
            <Plus className="mr-2 h-4 w-4" />
            Add New Client
          </Link>
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search clients..."
          className="pl-10 bg-card border-border rounded-xl focus-visible:ring-ring"
        />
      </div>

      <ClientsTable />
    </div>
  )
}
