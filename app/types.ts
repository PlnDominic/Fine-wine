export interface Client {
  id: string
  name: string
  company?: string
  email?: string
  phone: string
  address?: string
  balance?: number | null
  created_at: string
  created_by: string
  updated_at: string
}

export interface Sale {
  id: string
  client_id: string
  total_amount: number
  status: string
  invoice_url?: string
  created_by: string
  created_at: string
  updated_at: string
  amount?: number
  date?: string
  description?: string
  client?: {
    id: string
    name: string
  }
  items?: {
    id: string
    sale_id: string
    quantity: number
    price: number
    product_name: string
    total_price?: number
  }[]
}

export interface Payment {
  id: string
  sale_id: string
  amount: number
  payment_method: string
  receipt_url?: string
  created_by: string
  created_at: string
  client_id?: string
  date?: string
  reference?: string
  sale?: {
    id: string
    client_id: string
    total_amount: number
  }
}

export interface Document {
  id: string
  name: string
  url: string
  type: string
  related_id: string
  related_type: string
  created_by: string
  created_at: string
}
