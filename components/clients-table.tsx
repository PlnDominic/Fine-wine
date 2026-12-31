"use client"

import { cn } from "@/lib/utils"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye } from "lucide-react"
import { useEffect, useState } from "react"
import { supabaseClient } from "@/lib/supabase"
import { EditClientModal } from "./edit-client-modal"
import { Client } from "@/types/client"

export function ClientsTable() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const { data, error } = await supabaseClient
        .from('clients')
        .select('*')
        .order('name')

      if (error) throw error
      setClients(data || [])
    } catch (error) {
      console.error('Error fetching clients:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditSuccess = () => {
    fetchClients()
  }

  return (
    <div className="rounded-xl overflow-hidden border border-ink/10 bg-paper/40 backdrop-blur-md">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Balance (GHS)</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-4">
                  Loading clients...
                </TableCell>
              </TableRow>
            ) : (
              clients.map((client) => (
                <TableRow key={client.id} className="hover:bg-ink/5 border-ink/10">
                  <TableCell className="font-medium whitespace-nowrap">{client.name}</TableCell>
                  <TableCell className="whitespace-nowrap">{client.phone}</TableCell>
                  <TableCell
                    className={cn(
                      "whitespace-nowrap font-medium",
                      typeof client.balance === 'number' && client.balance > 0 ? "text-red-700 dark:text-red-400" : "text-green-700 dark:text-green-400"
                    )}
                  >
                    GH₵{(typeof client.balance === 'number' ? client.balance : 0).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex gap-2">
                      <Link href={`/clients/${client.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-lg bg-ink/5 border-ink/10 hover:bg-ink/10 hover:text-green-700 dark:hover:text-green-400"
                        >
                          <Eye className="h-4 w-4 mr-1" /> View Details
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedClient(client)
                          setIsEditModalOpen(true)
                        }}
                      >
                        <span className="text-xl">✏️</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedClient && (
        <EditClientModal
          client={selectedClient}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedClient(null)
          }}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  )
}
