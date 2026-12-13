const PIN_KEY = 'nh20inf:pin'
const SESSION_KEY = 'nh20inf:session'
const THEME_KEY = 'nh20inf:theme'

export const PEOPLE = ['Sergio', 'Laura']
export const otherOf = (me) => (me === 'Sergio' ? 'Laura' : 'Sergio')

export const getPin = () => localStorage.getItem(PIN_KEY) || '2020'
export const setPin = (pin) => localStorage.setItem(PIN_KEY, pin)

// La sesión vive solo en memoria para pedir siempre el PIN al abrir la página.
export const getSession = () => {
  try { localStorage.removeItem(SESSION_KEY) } catch {}
  return null
}
export const saveSession = () => {}
export const clearSession = () => {
  try { localStorage.removeItem(SESSION_KEY) } catch {}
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
