import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY

// Si faltan las llaves, la app funciona 100% en modo local (localStorage + INITIAL_DATA).
export const hasSupabase = Boolean(url && key && !url.includes('TU-PROYECTO'))
export const supabase = hasSupabase ? createClient(url, key) : null
export const BUCKET = 'memories'
