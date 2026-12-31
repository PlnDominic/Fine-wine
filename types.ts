export interface Client {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
  created_at: string
  balance: number
  sales_count: number
}

export interface Sale {
  id: string
  client_id: string
  amount: number
  date: string
  created_at: string
  description: string
}

export interface Payment {
  id: string
  client_id: string
  amount: number
  date: string
  created_at: string
  reference: string
  payment_method: string
}

export interface Document {
  id: string
  client_id: string
  name: string
  type: string
  created_at: string
  file_path: string
  document_date?: string | null
}
