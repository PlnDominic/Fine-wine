export interface Client {
  id: string
  name: string
  phone: string
  balance: number | null
  email?: string
  address?: string
  notes?: string
  company?: string
  sales_count?: number
  created_by: string
  created_at: string
  updated_at: string
}

export interface ClientInput {
  name: string
  phone: string
  balance?: number
  email?: string
  address?: string
  notes?: string
  created_by: string
}
