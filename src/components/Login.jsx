import { useState } from 'react'
import { motion } from 'framer-motion'
import { getPin, PEOPLE } from '../lib/auth'
import { Btn, Input } from './ui'

export default function Login({ onEnter }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  const enter = (who) => {
    if (pin === getPin()) onEnter(who)
    else {
      setError(true)
      setTimeout(() => setError(false), 1200)
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-12 text-center">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="w-full max-w-sm">
        <p className="label opacity-60 mb-6">Archivo privado · Sergio & Laura</p>
        <h1 className="font-title text-5xl sm:text-6xl font-medium leading-[0.95] mb-5">
          NUESTRA
          <br />
          HISTORIA
          <br />
          <span className="text-accent italic">· 20∞</span>
        </h1>
        <p className="font-title italic text-xl opacity-80 mb-10">Un lugar donde lo nuestro estara de por vida.</p>

        <div className="border border-fg p-5 text-left">
          <label className="label block mb-2 opacity-70">PIN de acceso</label>
          <motion.div animate={error ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
            <Input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && enter(PEOPLE[0])}
              placeholder="••••"
              className={error ? '!border-accent' : ''}
            />
          </motion.div>
          <p className="label text-accent h-4 mt-2">{error ? 'PIN incorrecto' : ''}</p>
          <div className="grid gap-2 mt-3">
            {PEOPLE.map((p) => (
              <Btn key={p} onClick={() => enter(p)} disabled={!pin}>
                Entrar como {p}
              </Btn>
            ))}
          </div>
        </div>
        <p className="label opacity-40 mt-8">Desde 2020 · ∞</p>
      </motion.div>
    </div>
  )
}
