import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Lock, Unlock, ZoomIn, ZoomOut, Trash2, Mail } from 'lucide-react'
import { useTable, uploadImage } from '../lib/store'
import { otherOf, PEOPLE } from '../lib/auth'
import { fmtDate, fmtDateTime, countdownParts } from '../lib/utils'
import { Modal, Btn, Field, Input, Textarea, Select, Tabs, SectionTitle, Empty, Loading, ImagePicker, Sign } from './ui'

const TABS = [
  { id: 'scan', label: 'A · Archivo físico' },
  { id: 'digital', label: 'B · Buzón digital' },
  { id: 'capsule', label: 'C · Cápsula del tiempo' },
]

function useNow() {
  const [n, setN] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setN(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return n
}

/* ---------- Visor con zoom ---------- */
function Zoomer({ src, alt }) {
  const [z, setZ] = useState(1)
  return (
    <div>
      <div className="flex gap-2 mb-3">
        <Btn variant="ghost" onClick={() => setZ((v) => Math.max(1, +(v - 0.5).toFixed(1)))}><ZoomOut size={14} /></Btn>
        <Btn variant="ghost" onClick={() => setZ((v) => Math.min(4, +(v + 0.5).toFixed(1)))}><ZoomIn size={14} /></Btn>
        <span className="label self-center opacity-60">{Math.round(z * 100)}%</span>
      </div>
      <div className="overflow-auto border border-fg/30 max-h-[65vh] bg-fg/5">
        <img src={src} alt={alt} style={{ width: `${z * 100}%`, maxWidth: 'none' }} className="block" draggable={false} />
      </div>
    </div>
  )
}

/* ---------- A · Archivo escaneado ---------- */
function Scans({ me, rows, loading, add, remove }) {
  const scans = rows.filter((l) => l.kind === 'scan')
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState(false)
  const [file, setFile] = useState(null)
  const [f, setF] = useState({ title: '', body: '' })
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    if (!file) return alert('Elige una foto o escaneo.')
    setBusy(true)
    const image_url = await uploadImage(file)
    if (image_url) await add({ kind: 'scan', title: f.title.trim(), body: f.body.trim(), image_url, author: me })
    setBusy(false); setFile(null); setF({ title: '', body: '' }); setForm(false)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Btn variant="accent" onClick={() => setForm(true)}><Plus size={14} /> Subir carta escaneada</Btn>
      </div>
      {loading ? (
        <Loading label="Cargando cartas…" />
      ) : scans.length === 0 ? (
        <Empty>Sube fotos de las cartas escritas a mano</Empty>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {scans.map((s) => (
            <button key={s.id} onClick={() => setOpen(s)} className="text-left bg-[#fbfaf6] text-[#1c1b1a] border border-black/10 shadow-md p-2 hover:-translate-y-1 transition min-w-0">
              <div className="aspect-[3/4] overflow-hidden bg-black/5"><img src={s.image_url} alt={s.title} loading="lazy" className="w-full h-full object-cover" /></div>
              <p className="font-title italic text-lg leading-tight mt-2 truncate">{s.title || 'Sin título'}</p>
              <p className="label opacity-50 truncate">{s.author} · {fmtDate(s.created_at)}</p>
            </button>
          ))}
        </div>
      )}

      <Modal wide open={!!open} onClose={() => setOpen(null)} title={open?.title || 'Carta'}>
        {open && (
          <>
            <Zoomer src={open.image_url} alt={open.title} />
            {open.body && <p className="text-sm mt-4 whitespace-pre-wrap">{open.body}</p>}
            <div className="flex justify-between items-center mt-4">
              <Sign author={open.author} date={fmtDate(open.created_at)} />
              <Btn variant="ghost" onClick={() => { if (confirm('¿Borrar esta carta?')) { remove(open.id); setOpen(null) } }}><Trash2 size={13} /></Btn>
            </div>
          </>
        )}
      </Modal>

      <Modal open={form} onClose={() => setForm(false)} title="Subir carta escaneada">
        <form onSubmit={save}>
          <ImagePicker file={file} onFile={setFile} label="Foto o escaneo de la carta" />
          <Field label="Título"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ej. Carta de cumpleaños" /></Field>
          <Field label="Nota (opcional)"><Textarea value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
          <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Subiendo…' : 'Guardar'}</Btn>
        </form>
      </Modal>
    </div>
  )
}

/* ---------- Editor papel timbrado (compartido por B y C) ---------- */
function Composer({ me, withDate, onSave }) {
  const [to, setTo] = useState(otherOf(me))
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [openAt, setOpenAt] = useState('')
  const [busy, setBusy] = useState(false)
  const now = new Date()
  const minDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

  const submit = async (e) => {
    e.preventDefault()
    if (withDate && new Date(openAt) <= new Date()) return alert('Elige una fecha futura.')
    setBusy(true)
    await onSave({ to_person: to, title: title.trim(), body: body.trim(), open_at: withDate ? new Date(openAt).toISOString() : null })
    setBusy(false)
    setTitle(''); setBody(''); setOpenAt('')
  }

  return (
    <form onSubmit={submit} className="bg-[#fbfaf6] text-[#1c1b1a] border border-black/15 shadow-lg p-4 sm:p-8 mb-8 sm:mb-10 relative">
      <div className="flex justify-between items-start border-b border-black/20 pb-3 mb-5">
        <div>
          <p className="label opacity-60">{withDate ? 'Carta al futuro' : 'Carta'}</p>
          <p className="font-title italic text-xl">De {me}</p>
        </div>
        <div className="text-right">
          <p className="label opacity-60">Para</p>
          <select value={to} onChange={(e) => setTo(e.target.value)} className="bg-transparent font-title italic text-xl outline-none text-right">
            {PEOPLE.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Asunto" className="w-full bg-transparent font-title text-2xl sm:text-3xl outline-none border-b border-black/10 mb-3 pb-1 placeholder:opacity-40" />
      <textarea required value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Querida/o…" className="w-full bg-transparent outline-none resize-y leading-8 text-base sm:text-[15px] placeholder:opacity-40" style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, rgba(0,0,0,.1) 32px)' }} />
      {withDate && (
        <div className="mt-3">
          <label className="label block opacity-60 mb-1">Se abrirá el</label>
          <input required type="datetime-local" min={minDate} value={openAt} onChange={(e) => setOpenAt(e.target.value)} className="w-full sm:w-auto border border-black/30 bg-transparent px-3 py-2 text-base sm:text-sm outline-none" />
        </div>
      )}
      <div className="mt-5 flex justify-end">
        <Btn type="submit" variant="accent" disabled={busy}>
          {busy ? 'Guardando…' : withDate ? <><Lock size={13} /> Sellar cápsula</> : <><Mail size={13} /> Dejar en el buzón</>}
        </Btn>
      </div>
    </form>
  )
}

function LetterCard({ l, onDelete }) {
  return (
    <motion.article layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#fbfaf6] text-[#1c1b1a] border border-black/10 shadow-md p-5 sm:p-6">
      <div className="flex justify-between gap-3 border-b border-black/15 pb-2 mb-3">
        <p className="label opacity-60">{l.author} → {l.to_person}</p>
        <p className="label opacity-60">{fmtDate(l.created_at)}</p>
      </div>
      <h4 className="font-title text-2xl leading-tight mb-2">{l.title}</h4>
      <p className="text-sm leading-7 whitespace-pre-wrap">{l.body}</p>
      {onDelete && (
        <button onClick={onDelete} className="label opacity-40 hover:opacity-100 hover:text-accent mt-4 inline-flex items-center gap-1"><Trash2 size={12} /> Borrar</button>
      )}
    </motion.article>
  )
}

/* ---------- B · Buzón digital ---------- */
function Mailbox({ me, rows, loading, add, remove }) {
  const list = rows.filter((l) => l.kind === 'digital')
  return (
    <div>
      <Composer me={me} onSave={(x) => add({ kind: 'digital', author: me, ...x })} />
      <p className="label border-b border-fg pb-2 mb-4">Historial · {list.length}</p>
      {loading ? <Loading label="Cargando buzón…" /> : list.length === 0 ? <Empty>Aún no hay cartas</Empty> : (
        <div className="grid md:grid-cols-2 gap-4">{list.map((l) => <LetterCard key={l.id} l={l} onDelete={() => confirm('¿Borrar esta carta?') && remove(l.id)} />)}</div>
      )}
    </div>
  )
}

/* ---------- C · Cápsula del tiempo ---------- */
function Sealed({ l, now }) {
  const p = countdownParts(new Date(l.open_at).getTime() - now)
  const cell = (v, n) => (
    <div className="text-center min-w-[2.6rem] sm:min-w-[3.2rem]">
      <p className="font-mono text-2xl sm:text-4xl tabular-nums">{String(v).padStart(2, '0')}</p>
      <p className="label opacity-60">{n}</p>
    </div>
  )
  return (
    <article className="border border-fg p-4 sm:p-6 text-center relative overflow-hidden" style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgb(var(--fg) / .04) 0 6px, transparent 6px 12px)' }}>
      <Lock size={22} strokeWidth={1.4} className="mx-auto mb-3 text-accent" />
      <p className="font-title italic text-2xl">Carta sellada</p>
      <p className="label opacity-60 mt-1">{l.author} → {l.to_person} · escrita el {fmtDate(l.created_at)}</p>
      <div className="flex justify-center gap-2 sm:gap-3 my-5">{cell(p.d, 'días')}{cell(p.h, 'horas')}{cell(p.m, 'min')}{cell(p.s, 'seg')}</div>
      <p className="label text-accent">Se abre el {fmtDateTime(l.open_at)}</p>
    </article>
  )
}

function Capsules({ me, rows, loading, add, remove }) {
  const now = useNow()
  const list = rows.filter((l) => l.kind === 'capsule').sort((a, b) => new Date(a.open_at) - new Date(b.open_at))
  return (
    <div>
      <Composer me={me} withDate onSave={(x) => add({ kind: 'capsule', author: me, ...x })} />
      <p className="label border-b border-fg pb-2 mb-4">Cápsulas · {list.length}</p>
      {loading ? <Loading label="Cargando cápsulas…" /> : list.length === 0 ? <Empty>Escribe una carta al futuro y séllala</Empty> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((l) =>
            new Date(l.open_at).getTime() > now ? (
              <Sealed key={l.id} l={l} now={now} />
            ) : (
              <div key={l.id}>
                <p className="label text-accent mb-2 flex items-center gap-1"><Unlock size={12} /> Abierta · {fmtDateTime(l.open_at)}</p>
                <LetterCard l={l} onDelete={() => confirm('¿Borrar esta carta?') && remove(l.id)} />
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}

export default function Letters({ me }) {
  const [tab, setTab] = useState('scan')
  const t = useTable('letters')
  return (
    <div>
      <SectionTitle kicker="03 · Cartas & cápsula del tiempo" title="Cartas" />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'scan' && <Scans me={me} {...t} />}
      {tab === 'digital' && <Mailbox me={me} {...t} />}
      {tab === 'capsule' && <Capsules me={me} {...t} />}
    </div>
  )
}
