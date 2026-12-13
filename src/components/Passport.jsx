import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Check, Stamp, Sparkles, Send, Trash2 } from 'lucide-react'
import { useTable, uploadImage } from '../lib/store'
import { fmtDate, cx } from '../lib/utils'
import { Modal, Btn, Field, Input, Textarea, Tabs, Chip, SectionTitle, Empty, Loading, ImagePicker } from './ui'

const TABS = [
  { id: 'passport', label: 'A · Pasaporte & bucket list' },
  { id: 'wall', label: 'B · Muro de peticiones y sueños' },
]
const STATUS = [
  { id: 'pending', label: 'Pendiente' },
  { id: 'doing', label: 'En marcha' },
  { id: 'done', label: 'Cumplido' },
]
const today = () => new Date().toISOString().slice(0, 10)

/* ---------- A · Pasaporte ---------- */
function Passport({ me, rows, loading, add, update, remove }) {
  const trips = rows.filter((w) => w.kind === 'trip')
  const lived = trips.filter((t) => t.status === 'done').sort((a, b) => (b.done_date || '').localeCompare(a.done_date || ''))
  const todo = trips.filter((t) => t.status !== 'done')
  const [form, setForm] = useState(false)
  const [completing, setCompleting] = useState(null)
  const [stamp, setStamp] = useState(null)
  const [file, setFile] = useState(null)
  const [f, setF] = useState({ title: '', note: '', lived: false, date: today() })
  const [cf, setCf] = useState({ date: today() })
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    const image_url = f.lived && file ? await uploadImage(file) : null
    await add({ kind: 'trip', title: f.title.trim(), note: f.note.trim(), status: f.lived ? 'done' : 'pending', done_date: f.lived ? f.date : null, image_url, author: me })
    setBusy(false); setFile(null); setF({ title: '', note: '', lived: false, date: today() }); setForm(false)
  }

  const complete = async (e) => {
    e.preventDefault()
    setBusy(true)
    const image_url = file ? await uploadImage(file) : null
    const id = completing.id
    await update(id, { status: 'done', done_date: cf.date, ...(image_url ? { image_url } : {}) })
    setBusy(false); setFile(null); setCompleting(null)
    setStamp(id)
    setTimeout(() => setStamp(null), 1800)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Btn variant="accent" onClick={() => setForm(true)}><Plus size={14} /> Agregar lugar o plan</Btn>
      </div>

      <h3 className="label border-b border-fg pb-2 mb-4">Por vivir · {todo.length}</h3>
      {loading ? <div className="mb-10"><Loading label="Cargando planes…" /></div> : todo.length === 0 ? <Empty>No hay planes pendientes</Empty> : (
        <div className="grid sm:grid-cols-2 gap-3 mb-10">
          <>
            {todo.map((t) => (
              <motion.div key={t.id} layout className="border border-dashed border-fg p-4 flex flex-col sm:flex-row justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-title text-2xl leading-tight">{t.title}</p>
                  {t.note && <p className="text-sm opacity-70 mt-1">{t.note}</p>}
                  <p className="label opacity-40 mt-2">{t.author}</p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <Btn variant="ghost" onClick={() => { setFile(null); setCf({ date: today() }); setCompleting(t) }}><Check size={13} /> Cumplido</Btn>
                  <button onClick={() => confirm('¿Quitar este plan?') && remove(t.id)} className="label opacity-40 hover:opacity-100 hover:text-accent p-1"><Trash2 size={12} /></button>
                </div>
              </motion.div>
            ))}
          </>
        </div>
      )}

      <h3 className="label border-b border-fg pb-2 mb-4">Vividos · {lived.length}</h3>
      {loading ? <Loading label="Cargando sellos…" /> : lived.length === 0 ? <Empty>Aún no hay sellos en el pasaporte</Empty> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {lived.map((t) => (
            <motion.div key={t.id} layout className="relative border border-fg p-3 bg-bg">
              {t.image_url && <img src={t.image_url} alt={t.title} loading="lazy" className="w-full aspect-[4/3] object-cover mb-2 grayscale-[30%]" />}
              <p className="font-title text-xl leading-tight">{t.title}</p>
              <p className="label text-accent mt-1">{fmtDate(t.done_date)}</p>
              {t.note && <p className="text-xs opacity-70 mt-1">{t.note}</p>}
              <div className="absolute top-2 right-2 -rotate-12 border-2 border-accent text-accent rounded-full w-11 h-11 flex items-center justify-center bg-bg/80"><Stamp size={18} /></div>
              {stamp === t.id && (
                <motion.div initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ type: 'spring', damping: 10 }} className="absolute inset-0 flex items-center justify-center bg-bg/85">
                  <div className="border-4 border-accent text-accent px-4 py-2 font-title text-3xl font-bold uppercase -rotate-12">Cumplido</div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={form} onClose={() => setForm(false)} title="Agregar lugar o plan">
        <form onSubmit={save}>
          <Field label="Lugar o plan"><Input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ej. Bogotá" /></Field>
          <Field label="Nota"><Textarea rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
          <label className="flex items-center gap-2 mb-4 label cursor-pointer">
            <input type="checkbox" checked={f.lived} onChange={(e) => setF({ ...f, lived: e.target.checked })} /> Ya lo vivimos
          </label>
          {f.lived && (
            <>
              <Field label="Fecha"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
              <ImagePicker file={file} onFile={setFile} label="Foto (opcional)" />
            </>
          )}
          <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Guardar'}</Btn>
        </form>
      </Modal>

      <Modal open={!!completing} onClose={() => setCompleting(null)} title={`Cumplido · ${completing?.title || ''}`}>
        <form onSubmit={complete}>
          <Field label="¿Cuándo lo vivimos?"><Input type="date" value={cf.date} onChange={(e) => setCf({ date: e.target.value })} /></Field>
          <ImagePicker file={file} onFile={setFile} label="Foto (opcional)" />
          <Btn type="submit" variant="accent" disabled={busy} className="w-full"><Stamp size={14} /> Sellar pasaporte</Btn>
        </form>
      </Modal>
    </div>
  )
}

/* ---------- B · Muro de deseos ---------- */
const TILTS = ['sm:-rotate-[0.8deg]', 'sm:rotate-[0.6deg]', 'sm:-rotate-[0.3deg]', 'sm:rotate-[1deg]']

function WishCard({ w, me, update, remove, i }) {
  const [reply, setReply] = useState('')
  const reactions = w.reactions || []
  const replies = w.replies || []
  const reacted = reactions.includes(me)

  const toggle = () => update(w.id, { reactions: reacted ? reactions.filter((x) => x !== me) : [...reactions, me] })
  const send = async (e) => {
    e.preventDefault()
    if (!reply.trim()) return
    await update(w.id, { replies: [...replies, { author: me, text: reply.trim(), at: new Date().toISOString() }] })
    setReply('')
  }

  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cx('border border-fg p-4 bg-bg flex flex-col', TILTS[i % TILTS.length], w.status === 'done' && 'opacity-70')}>
      <div className="flex justify-between items-start gap-2 mb-2">
        <span className="label text-accent">{w.author}</span>
        <span className="label opacity-50">{fmtDate(w.created_at)}</span>
      </div>
      <p className={cx('font-title text-2xl leading-snug', w.status === 'done' && 'line-through decoration-accent decoration-2')}>{w.title}</p>
      {w.note && <p className="text-sm opacity-70 mt-1">{w.note}</p>}

      <div className="flex gap-1.5 flex-wrap mt-4">
        {STATUS.map((s) => (
          <Chip key={s.id} active={w.status === s.id} onClick={() => update(w.id, { status: s.id })}>{s.label}</Chip>
        ))}
      </div>

      {replies.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-fg/20 pt-3">
          {replies.map((r, k) => (
            <li key={k} className="text-sm"><span className="label text-accent mr-2">{r.author}</span>{r.text}</li>
          ))}
        </ul>
      )}

      <form onSubmit={send} className="flex gap-2 mt-3">
        <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Responder…" className="!py-1.5 !text-sm" />
        <button type="submit" aria-label="Enviar" className="border border-fg/50 px-2.5 hover:bg-fg hover:text-bg"><Send size={13} /></button>
      </form>

      <div className="flex justify-between items-center mt-3">
        <button onClick={toggle} className={cx('label inline-flex items-center gap-1.5 border px-2.5 py-1 transition', reacted ? 'bg-accent text-bg border-accent' : 'border-fg/40 hover:border-fg')}>
          <Sparkles size={12} /> Me encanta {reactions.length > 0 && `· ${reactions.length}`}
        </button>
        <button onClick={() => confirm('¿Borrar este deseo?') && remove(w.id)} className="opacity-40 hover:opacity-100 hover:text-accent" aria-label="Borrar"><Trash2 size={13} /></button>
      </div>
    </motion.article>
  )
}

function Wall({ me, rows, loading, add, update, remove }) {
  const wishes = rows.filter((w) => w.kind === 'wish')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ title: '', note: '' })
  const list = wishes.filter((w) => filter === 'all' || w.status === filter)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    await add({ kind: 'wish', title: f.title.trim(), note: f.note.trim(), status: 'pending', reactions: [], replies: [], author: me })
    setBusy(false)
    setF({ title: '', note: '' }); setForm(false)
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between gap-3 mb-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-full">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>Todos</Chip>
          {STATUS.map((s) => <Chip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>{s.label}</Chip>)}
        </div>
        <Btn variant="accent" onClick={() => setForm(true)}><Plus size={14} /> Nuevo deseo</Btn>
      </div>
      {loading ? <Loading label="Cargando deseos…" /> : list.length === 0 ? <Empty>Nada por aquí todavía</Empty> : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {list.map((w, i) => <WishCard key={w.id} w={w} i={i} me={me} update={update} remove={remove} />)}
        </div>
      )}
      <Modal open={form} onClose={() => setForm(false)} title="Nuevo deseo">
        <form onSubmit={save}>
          <Field label="Quiero que…"><Textarea required rows={3} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Quiero que veamos esta película este domingo" /></Field>
          <Field label="Detalle (opcional)"><Input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
          <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Dejar en el muro'}</Btn>
        </form>
      </Modal>
    </div>
  )
}

export default function PassportWall({ me }) {
  const [tab, setTab] = useState('passport')
  const t = useTable('wishes')
  return (
    <div>
      <SectionTitle kicker="05 · Pasaporte & muro de deseos" title="Pasaporte" />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'passport' ? <Passport me={me} {...t} /> : <Wall me={me} {...t} />}
    </div>
  )
}
