import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, RotateCcw, Check, X } from 'lucide-react'
import { useTable } from '../lib/store'
import { cx } from '../lib/utils'
import { Modal, Btn, Field, Input, Select, SectionTitle, Empty, Loading } from './ui'

const OK = ['¡Exacto! Eso es memoria de pareja.', 'Cero dudas. Se nota que prestas atención.', 'Punto limpio. Alguien merece un abrazo.', '¡Sí! Ni lo pensaste.']
const KO = ['Uy… esa no era. Toca repasar el archivo.', 'Casi. Pero casi no cuenta.', 'Anotado en tu expediente.', 'Tranquilo/a, nadie lo vio. (Todos lo vimos.)']
const pick = (a) => a[Math.floor(Math.random() * a.length)]

function verdict(score, total) {
  const p = total ? score / total : 0
  if (p === 1) return 'Puntaje perfecto. Conocimiento nivel archivista.'
  if (p >= 0.7) return 'Muy bien. Se nota que esta historia se vive con atención.'
  if (p >= 0.4) return 'Aceptable. Hay recuerdos por repasar.'
  return 'Hora de volver al álbum y estudiar un poco.'
}

function QuestionForm({ open, onClose, initial, me, onSave }) {
  const blank = { question: '', options: ['', '', '', ''], answer: 0, hint: '' }
  const [f, setF] = useState(initial || blank)
  const [busy, setBusy] = useState(false)
  const setOpt = (i, v) => setF({ ...f, options: f.options.map((o, k) => (k === i ? v : o)) })
  const filled = f.options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o)

  const submit = async (e) => {
    e.preventDefault()
    if (filled.length < 2) return alert('Escribe al menos 2 opciones.')
    const correct = filled.findIndex((x) => x.i === Number(f.answer))
    if (correct < 0) return alert('La opción correcta no puede estar vacía.')
    setBusy(true)
    await onSave({ question: f.question.trim(), options: filled.map((x) => x.o), answer: correct, hint: f.hint.trim(), author: initial?.author || me })
    setBusy(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar pregunta' : 'Crear pregunta para el otro'}>
      <form onSubmit={submit}>
        <Field label="Pregunta"><Input required value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} placeholder="¿Cuál fue…?" /></Field>
        {f.options.map((o, i) => (
          <Field key={i} label={`Opción ${i + 1}${i < 2 ? '' : ' (opcional)'}`}><Input value={o} onChange={(e) => setOpt(i, e.target.value)} /></Field>
        ))}
        <Field label="Respuesta correcta">
          <Select value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })}>
            {f.options.map((o, i) => <option key={i} value={i}>Opción {i + 1}{o ? ` · ${o.slice(0, 28)}` : ''}</option>)}
          </Select>
        </Field>
        <Field label="Pista (opcional)"><Input value={f.hint} onChange={(e) => setF({ ...f, hint: e.target.value })} /></Field>
        <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Guardar'}</Btn>
      </form>
    </Modal>
  )
}

export default function Trivia({ me }) {
  const { rows, loading, add, update, remove } = useTable('trivia')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [showBank, setShowBank] = useState(false)
  const [round, setRound] = useState(0)
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [msg, setMsg] = useState('')
  const [showHint, setShowHint] = useState(false)

  // Preguntas para mí: las que NO escribí yo (las de ejemplo cuentan para ambos)
  const deck = useMemo(() => {
    const d = rows.filter((q) => q.author !== me)
    return [...d].sort(() => Math.random() - 0.5)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, me, round])

  const q = deck[idx]
  const finished = deck.length > 0 && idx >= deck.length
  const bestKey = `nh20inf:best:${me}`
  const best = Number(localStorage.getItem(bestKey) || 0)

  const answer = (i) => {
    if (picked !== null) return
    setPicked(i)
    const ok = i === q.answer
    if (ok) setScore((s) => s + 1)
    setMsg(pick(ok ? OK : KO))
  }
  const next = () => {
    const n = idx + 1
    if (n >= deck.length) {
      try { if (score > best) localStorage.setItem(bestKey, String(score)) } catch {}
    }
    setIdx(n); setPicked(null); setMsg(''); setShowHint(false)
  }
  const restart = () => { setRound((r) => r + 1); setIdx(0); setScore(0); setPicked(null); setMsg(''); setShowHint(false) }

  return (
    <div>
      <SectionTitle kicker="06 · Juego" title="Trivia de nosotros">
        <Btn variant="accent" onClick={() => setCreating(true)}><Plus size={14} /> Crear pregunta para el otro</Btn>
      </SectionTitle>

      <div className="max-w-xl mx-auto">
        {loading ? (
          <Loading label="Cargando trivia…" />
        ) : deck.length === 0 ? (
          <Empty>No hay preguntas para ti todavía · pídele al otro que cree algunas</Empty>
        ) : finished ? (
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="border border-fg p-8 text-center">
            <p className="label text-accent mb-2">Resultado final</p>
            <p className="font-title text-8xl leading-none">{score}<span className="opacity-40 text-5xl">/{deck.length}</span></p>
            <p className="font-title italic text-2xl mt-4">{verdict(score, deck.length)}</p>
            <p className="label opacity-50 mt-4">Tu mejor puntaje: {Math.max(best, score)}</p>
            <Btn className="mt-6" onClick={restart}><RotateCcw size={14} /> Jugar otra vez</Btn>
          </motion.div>
        ) : (
          <>
            <motion.div key={`${round}-${idx}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="border border-fg p-5 sm:p-7">
              <div className="flex justify-between label opacity-60 mb-4">
                <span>Pregunta {idx + 1} / {deck.length}</span>
                <span>Puntos: {score}</span>
              </div>
              <h3 className="font-title text-3xl sm:text-4xl leading-tight mb-6">{q.question}</h3>
              <div className="grid gap-2.5">
                {q.options.map((o, i) => {
                  const state = picked === null ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
                  return (
                    <button key={i} onClick={() => answer(i)} disabled={picked !== null}
                      className={cx('text-left border px-4 py-3 flex items-center justify-between gap-3 transition text-sm',
                        state === '' && 'border-fg/50 hover:border-accent hover:bg-fg/5',
                        state === 'right' && 'border-accent bg-accent text-bg',
                        state === 'wrong' && 'border-fg line-through opacity-70',
                        state === 'dim' && 'border-fg/20 opacity-40')}>
                      <span><span className="label mr-3 opacity-60">{String.fromCharCode(65 + i)}</span>{o}</span>
                      {state === 'right' && <Check size={16} />}
                      {state === 'wrong' && <X size={16} />}
                    </button>
                  )
                })}
              </div>
              {q.hint && picked === null && (
                <button onClick={() => setShowHint(true)} className="label opacity-60 hover:text-accent mt-4">{showHint ? q.hint : '¿Una pista?'}</button>
              )}
              {picked !== null && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-center justify-between gap-3 flex-wrap">
                  <p className="font-title italic text-xl">{msg}</p>
                  <Btn onClick={next}>{idx + 1 >= deck.length ? 'Ver resultado' : 'Siguiente'}</Btn>
                </motion.div>
              )}
            </motion.div>
          </>
        )}
      </div>

      <div className="mt-12">
        <button onClick={() => setShowBank((s) => !s)} className="label border-b border-fg pb-2 w-full text-left flex justify-between">
          <span>Banco de preguntas · {rows.length}</span><span>{showBank ? '−' : '+'}</span>
        </button>
        {showBank && (
          <ul className="divide-y divide-fg/20">
            {rows.map((r) => (
              <li key={r.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm">{r.question}</p>
                  <p className="label opacity-50 mt-1">{r.author} · correcta: {r.options[r.answer]}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button onClick={() => setEditing(r)} aria-label="Editar"><Pencil size={14} /></button>
                  <button onClick={() => confirm('¿Borrar esta pregunta?') && remove(r.id)} aria-label="Borrar" className="hover:text-accent"><Trash2 size={14} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {creating && <QuestionForm open me={me} onClose={() => setCreating(false)} onSave={add} />}
      {editing && (
        <QuestionForm key={editing.id} open me={me} initial={{ ...editing, options: [...editing.options, '', '', '', ''].slice(0, 4), answer: editing.answer }} onClose={() => setEditing(null)} onSave={(d) => update(editing.id, d)} />
      )}
    </div>
  )
}
