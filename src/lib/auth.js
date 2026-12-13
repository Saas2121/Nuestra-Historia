const PIN_KEY = 'nh20inf:pin'
const SESSION_KEY = 'nh20inf:session'
const THEME_KEY = 'nh20inf:theme'

export const PEOPLE = ['Sergio', 'Laura']
export const otherOf = (me) => (me === 'Sergio' ? 'Laura' : 'Sergio')

export const getPin = () => localStorage.getItem(PIN_KEY) || '2020'
export const setPin = (pin) => localStorage.setItem(PIN_KEY, pin)

// La sesión se guarda en sessionStorage: mantiene el acceso al recargar,
// pero vuelve a pedir el PIN al cerrar la pestaña o abrir una nueva.
export const getSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY)
    const s = sessionStorage.getItem(SESSION_KEY)
    return PEOPLE.includes(s) ? s : null
  } catch {
    return null
  }
}
export const saveSession = (who) => {
  try { sessionStorage.setItem(SESSION_KEY, who) } catch {}
}
export const clearSession = () => {
  try {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SESSION_KEY)
  } catch {}
}

export const THEMES = [
  { id: 'editorial', label: 'Editorial', swatch: '#8B2635', bg: '#FAF8F5' },
  { id: 'nocturno', label: 'Nocturno', swatch: '#D4A359', bg: '#141413' },
  { id: 'especial', label: 'Edición Especial', swatch: '#C81D25', bg: '#F5F1E6' },
]
export const getTheme = () => {
  const t = localStorage.getItem(THEME_KEY)
  return THEMES.some((x) => x.id === t) ? t : 'editorial'
}
export const saveTheme = (t) => localStorage.setItem(THEME_KEY, t)
