import { useEffect, useState } from 'react'
import { supabase, hasSupabase, BUCKET } from './supabase'
import { INITIAL_DATA } from '../data/initial'

const LS = (t) => `nh20inf:${t}`
const CACHE = (t) => `nh20inf:cache:${t}`
const memCache = new Map()

function readCache(table) {
  if (memCache.has(table)) return memCache.get(table)
  try {
    const raw = localStorage.getItem(CACHE(table))
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        memCache.set(table, parsed)
        return parsed
      }
    }
  } catch {}
  return null
}

function writeCache(table, rows) {
  memCache.set(table, rows)
  try {
    localStorage.setItem(CACHE(table), JSON.stringify(rows))
  } catch {}
}

export const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

function readLocal(table) {
  try {
    const raw = localStorage.getItem(LS(table))
    if (raw) return JSON.parse(raw)
  } catch {}
  const seed = INITIAL_DATA[table] || []
  try {
    localStorage.setItem(LS(table), JSON.stringify(seed))
  } catch {}
  return seed
}

function writeLocal(table, rows) {
  try {
    localStorage.setItem(LS(table), JSON.stringify(rows))
  } catch {
    alert('El almacenamiento local está lleno. Conecta Supabase para guardar más fotos.')
  }
}

/**
 * Hook genérico de tabla. Con Supabase: lee, escribe y se suscribe en tiempo real.
 * Sin Supabase: usa localStorage sembrado con INITIAL_DATA.
 */
export function useTable(table) {
  const cached = hasSupabase ? readCache(table) : null
  const [rows, setRows] = useState(() => (hasSupabase ? (cached || []) : readLocal(table)))
  const [loading, setLoading] = useState(() => (hasSupabase ? cached === null : false))

  useEffect(() => {
    if (!hasSupabase) return
    let active = true
    const load = async () => {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order('created_at', { ascending: false })
      if (!active) return
      if (error) console.error(`[${table}]`, error.message)
      else {
        writeCache(table, data)
        setRows(data)
      }
      setLoading(false)
    }
    load()
    const channel = supabase
      .channel(`rt-${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, load)
      .subscribe()
    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [table])

  const add = async (item) => {
    const row = { id: uid(), created_at: new Date().toISOString(), ...item }
    if (hasSupabase) {
      const { error } = await supabase.from(table).insert(row)
      if (error) {
        alert(`No se pudo guardar: ${error.message}`)
        return null
      }
      setRows((r) => {
        const next = [row, ...r]
        writeCache(table, next)
        return next
      })
    } else {
      setRows((r) => {
        const next = [row, ...r]
        writeLocal(table, next)
        return next
      })
    }
    return row
  }

  const update = async (id, patch) => {
    if (hasSupabase) {
      const { error } = await supabase.from(table).update(patch).eq('id', id)
      if (error) return alert(`No se pudo actualizar: ${error.message}`)
      setRows((r) => {
        const next = r.map((x) => (x.id === id ? { ...x, ...patch } : x))
        writeCache(table, next)
        return next
      })
    } else {
      setRows((r) => {
        const next = r.map((x) => (x.id === id ? { ...x, ...patch } : x))
        writeLocal(table, next)
        return next
      })
    }
  }

  const remove = async (id) => {
    if (hasSupabase) {
      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) return alert(`No se pudo borrar: ${error.message}`)
      setRows((r) => {
        const next = r.filter((x) => x.id !== id)
        writeCache(table, next)
        return next
      })
    } else {
      setRows((r) => {
        const next = r.filter((x) => x.id !== id)
        writeLocal(table, next)
        return next
      })
    }
  }

  return { rows, loading, add, update, remove }
}

// Reduce la imagen para que quepa en localStorage cuando no hay Supabase.
function compressToDataUrl(file, max = 1200, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = reject
    img.src = url
  })
}

/** Sube una imagen a Supabase Storage (o la guarda comprimida en local). Devuelve la URL. */
export async function uploadImage(file) {
  if (!file) return null
  if (hasSupabase) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${new Date().getFullYear()}/${uid()}.${ext}`
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '31536000',
      contentType: file.type,
    })
    if (error) {
      alert(`No se pudo subir la imagen: ${error.message}`)
      return null
    }
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
  }
  return compressToDataUrl(file)
}
