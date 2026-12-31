import { createBrowserClient } from "@supabase/ssr"

// Create a single supabase client for interacting with your database
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.')
}

// The session is kept in cookies so that middleware.ts can read it on the server
export const supabaseClient = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Auth helper functions
export async function signIn(email: string, password: string) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password,
  })

  return { data, error }
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
  })

  return { data, error }
}

export async function signOut() {
  const { error } = await supabaseClient.auth.signOut()
  return { error }
}

export async function getSession() {
  try {
  const { data, error } = await supabaseClient.auth.getSession()
    return { data: data || { session: null }, error }
  } catch (error) {
    console.error('Error getting session:', error)
    return { data: { session: null }, error }
  }
}

// Database helper functions
export async function getClients() {
  const { data, error } = await supabaseClient.from("clients").select("*")

  return { data, error }
}

export async function getClient(id: string) {
  const { data, error } = await supabaseClient.from("clients").select("*").eq("id", id).single()

  return { data, error }
}

export async function insertClient(clientData: any) {
  const { data, error } = await supabaseClient.from("clients").insert([clientData]).select()

  return { data, error }
}

export async function getSales() {
  const { data, error } = await supabaseClient.from("sales").select("*")

  return { data, error }
}

export async function getPayments() {
  const { data, error } = await supabaseClient.from("payments").select("*")

  return { data, error }
}

export async function getDocuments() {
  const { data, error } = await supabaseClient.from("documents").select("*")

  return { data, error }
}

export async function uploadDocument(file: File, path: string) {
  const { data, error } = await supabaseClient.storage.from("documents").upload(path, file)

  return { data, error }
}
