export const cx = (...a) => a.filter(Boolean).join(' ')

export const CATEGORIES = ['Viajes', 'Fechas Especiales', 'Navidad', 'Citas & Rumbas', 'Cotidiano']
export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026]
export const yearLabel = (y) => (y >= 2026 ? '2026+' : String(y))
export const yearGroup = (y) => Math.min(Number(y), 2026)

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  if (isNaN(d)) return ''
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
export function fmtDateTime(iso) {
  const d = new Date(iso)
  if (isNaN(d)) return ''
  return `${fmtDate(iso)} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function videoEmbed(url) {
  if (!url) return null
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)
  if (yt) return { type: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}?rel=0` }
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i)
  if (vm)
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vm[1]}${vm[2] ? `?h=${vm[2]}` : ''}`,
    }
  return { type: 'file', src: url }
}

// open.spotify.com/track/ID  ->  open.spotify.com/embed/track/ID
export function spotifyEmbed(url) {
  if (!url) return null
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/)
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : null
}

export function countdownParts(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  }
}
