import { useEffect, useState } from 'react'
import { Images, Clapperboard, Mail, Disc3, Compass, Puzzle, Settings, LogOut, Cloud, HardDrive } from 'lucide-react'
import { THEMES, getTheme, saveTheme, getSession, saveSession, clearSession, getPin, setPin } from './lib/auth'
import { hasSupabase } from './lib/supabase'
import { cx } from './lib/utils'
import { Modal, Btn, Field, Input } from './components/ui'
import Login from './components/Login'
import Album from './components/Album'
import Projection from './components/Projection'
import Letters from './components/Letters'
import Soundtrack from './components/Soundtrack'
import Passport from './components/Passport'
import Trivia from './components/Trivia'

const NAV = [
  { id: 'album', label: 'Álbum', icon: Images, C: Album },
  { id: 'sala', label: 'Sala', icon: Clapperboard, C: Projection },
  { id: 'cartas', label: 'Cartas', icon: Mail, C: Letters },
  { id: 'sound', label: 'Sound', icon: Disc3, C: Soundtrack },
  { id: 'pasaporte', label: 'Pasaporte', icon: Compass, C: Passport },
  { id: 'trivia', label: 'Trivia', icon: Puzzle, C: Trivia },
]

function SettingsModal({ open, onClose }) {
  const [pin, setP] = useState(getPin())
  return (
    <Modal open={open} onClose={onClose} title="Configuración">
      <Field label="PIN compartido">
        <Input value={pin} onChange={(e) => setP(e.target.value)} inputMode="numeric" />
      </Field>
      <p className="label opacity-60 mb-4 leading-relaxed">
        El PIN se guarda en este dispositivo. Cámbialo también en el otro celular.
      </p>
      <Btn variant="accent" className="w-full" onClick={() => { if (pin.trim().length >= 3) { setPin(pin.trim()); onClose() } else alert('Mínimo 3 caracteres.') }}>Guardar PIN</Btn>
      <p className="label opacity-60 mt-6 flex items-center gap-2">
        {hasSupabase ? <><Cloud size={13} /> Conectado a Supabase · sincronizado</> : <><HardDrive size={13} /> Modo local · los datos viven solo en este dispositivo</>}
      </p>
    </Modal>
  )
}

export default function App() {
  const [theme, setTheme] = useState(getTheme)
  const [me, setMe] = useState(getSession)
  const [tab, setTab] = useState('album')
  const [settings, setSettings] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  if (!me) {
    return (
      <>
        <ThemeDots theme={theme} setTheme={setTheme} floating />
        <Login onEnter={(w) => { saveSession(w); setMe(w) }} />
      </>
    )
  }

  const Current = NAV.find((n) => n.id === tab).C

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur border-b border-fg">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <p className="font-title text-xl sm:text-2xl font-semibold leading-none whitespace-nowrap">
            NUESTRA HISTORIA <span className="text-accent">· 20∞</span>
          </p>
          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeDots theme={theme} setTheme={setTheme} />
            <span className="label hidden sm:inline opacity-60" title={hasSupabase ? 'Sincronizado en la nube' : 'Modo local'}>
              {hasSupabase ? <Cloud size={14} /> : <HardDrive size={14} />}
            </span>
            <span className="label border border-fg px-2 py-1 hidden sm:inline">{me}</span>
            <button onClick={() => setSettings(true)} aria-label="Configuración"><Settings size={17} /></button>
            <button onClick={() => { clearSession(); setMe(null) }} aria-label="Salir" title={`Salir (${me})`}><LogOut size={17} /></button>
          </div>
        </div>

        {/* Navegación superior (desktop) */}
        <nav className="hidden md:block border-t border-fg/30">
          <div className="max-w-6xl mx-auto px-4 flex">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setTab(n.id)} className={cx('label flex items-center gap-2 px-4 py-3 border-b-2 -mb-px transition', tab === n.id ? 'border-accent text-accent' : 'border-transparent opacity-60 hover:opacity-100')}>
                <n.icon size={14} /> {n.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div key={tab} className="tab-fade">
          <Current me={me} />
        </div>
      </main>

      {/* Navegación inferior (móvil) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-bg border-t border-fg pb-safe">
        <div className="grid grid-cols-6">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => { setTab(n.id); window.scrollTo({ top: 0 }) }} className={cx('flex flex-col items-center gap-1 py-2.5 transition', tab === n.id ? 'text-accent' : 'opacity-60')}>
              <n.icon size={19} strokeWidth={tab === n.id ? 2 : 1.5} />
              <span className="label !text-[0.55rem] !tracking-wider">{n.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <SettingsModal open={settings} onClose={() => setSettings(false)} />
    </div>
  )
}

function ThemeDots({ theme, setTheme, floating }) {
  return (
    <div className={cx('flex items-center gap-1.5', floating && 'fixed top-4 right-4 z-50')} role="radiogroup" aria-label="Tema visual">
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.label}
          title={t.label}
          onClick={() => setTheme(t.id)}
          className={cx('w-5 h-5 rounded-full border transition relative overflow-hidden', theme === t.id ? 'ring-2 ring-offset-2 ring-accent ring-offset-bg border-fg' : 'border-fg/40 hover:scale-110')}
          style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.swatch} 50%)` }}
        />
      ))}
    </div>
  )
}
