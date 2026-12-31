"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { supabaseClient } from "@/lib/supabase"
import { useState, useEffect } from "react"
import { ClientInput } from "@/types/client"
import { getSession } from "@/lib/supabase"

export default function NewClientPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      console.log("Checking authentication...")
      const { data: { session }, error } = await getSession()
      console.log("Session check result:", { session, error })
      
      if (error || !session) {
        console.log("No session found, redirecting to login")
        window.location.href = '/login'
        return
      }
      
      setUserId(session.user.id)
      console.log("User ID set:", session.user.id)
    }
    checkAuth()
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (!userId) {
      console.error("No user ID available")
      setError("Authentication required. Please log in again.")
      setIsLoading(false)
      return
    }

    const formData = new FormData(e.currentTarget)
    const clientData: ClientInput = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      balance: 0,
      email: formData.get('email') ? formData.get('email') as string : undefined,
      address: formData.get('address') ? formData.get('address') as string : undefined,
      notes: formData.get('notes') ? formData.get('notes') as string : undefined,
      created_by: userId
    }

    console.log("Attempting to save client with data:", clientData)

    try {
      const { data, error } = await supabaseClient
        .from('clients')
        .insert(clientData)
        .select()

      console.log("Supabase response:", { data, error })

      if (error) throw error

      console.log("Client saved successfully:", data)
      window.location.href = '/clients'
    } catch (error: any) {
      console.error('Error saving client:', error)
      setError(error.message || 'Failed to save client. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center gap-2">
        <Link href="/clients">
          <Button variant="outline" size="icon" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-800 dark:from-purple-400 dark:to-pink-600">
          Add New Client
        </h2>
      </div>

      <Card className="max-w-2xl mx-auto bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Client Information</CardTitle>
          <CardDescription>Add a new client to your system. All fields marked with * are required.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="name">Client Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="Enter client name"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                name="phone"
                placeholder="Enter phone number"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email address"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                name="address"
                placeholder="Enter client address"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Any additional notes about this client"
                className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-purple-500"
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Link href="/clients">
              <Button variant="outline" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isLoading}
              className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isLoading ? 'Saving...' : 'Save Client'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {error && (
        <div className="text-red-700 dark:text-red-400 text-center p-4 rounded-lg bg-red-500/10 dark:bg-red-900/20">
          {error}
        </div>
      )}
    </div>
  )
}
