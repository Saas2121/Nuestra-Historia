import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, RotateCw, ArrowLeft, Trash2 } from 'lucide-react'
import { useTable, uploadImage } from '../lib/store'
import { CATEGORIES, YEARS, yearLabel, yearGroup, fmtDate, cx } from '../lib/utils'
import { Modal, Btn, Field, Input, Textarea, Select, Chip, SectionTitle, Empty, Loading, ImagePicker, Placeholder } from './ui'

function FlipPhoto({ m, canDelete, onDelete }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div>
      <div className="relative mx-auto w-full max-w-[270px] sm:max-w-sm cursor-pointer" style={{ perspective: 1200 }} onClick={() => setFlipped((f) => !f)}>
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.7, type: 'spring', damping: 18 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative aspect-[4/5]"
        >
          {/* Frente: fotografía impresa */}
          <div className="absolute inset-0 backface-hidden bg-[#fbfaf6] p-3 pb-12 shadow-xl border border-black/10 text-[#1c1b1a]">
            {m.image_url ? (
              <img src={m.image_url} alt={m.title} className="w-full h-full object-cover" />
            ) : (
              <Placeholder className="w-full h-full !text-[#1c1b1a]" />
            )}
            <div className="absolute bottom-3 left-3 right-3 flex justify-between items-baseline">
              <span className="font-title italic text-lg leading-none truncate">{m.title}</span>
              <span className="label opacity-60 shrink-0 ml-2">{m.year}</span>
            </div>
          </div>
          {/* Reverso: anécdota */}
          <div
            className="absolute inset-0 backface-hidden bg-[#f1ede2] p-6 shadow-xl border border-black/10 overflow-y-auto text-[#1c1b1a]"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <p className="label opacity-60 mb-3">
              {m.category} · {m.year}
            </p>
            <h4 className="font-title text-2xl leading-tight mb-3">{m.title}</h4>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.note || 'Sin anécdota todavía.'}</p>
            <p className="label opacity-50 mt-6">
              — {m.author}, {fmtDate(m.created_at)}
            </p>
          </div>
        </motion.div>
      </div>
      <div className="flex justify-center gap-3 mt-4">
        <Btn variant="ghost" onClick={() => setFlipped((f) => !f)}>
          <RotateCw size={14} /> Voltear
        </Btn>
        {canDelete && (
          <Btn variant="ghost" onClick={onDelete} aria-label="Borrar">
            <Trash2 size={14} />
          </Btn>
        )}
      </div>
    </div>
  )
}

function VinylCover({ year, count, sample, onClick, index }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="group relative aspect-square border border-fg bg-bg text-left overflow-hidden"
    >
      {sample?.image_url && <img src={sample.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 transition" />}
      <div className="absolute -right-1/4 top-1/2 -translate-y-1/2 w-3/4 aspect-square rounded-full bg-fg group-hover:translate-x-2 transition-transform duration-500">
        <div className="absolute inset-[30%] rounded-full bg-accent" />
        <div className="absolute inset-[48%] rounded-full bg-bg" />
        <div className="absolute inset-[12%] rounded-full border border-bg/20" />
        <div className="absolute inset-[22%] rounded-full border border-bg/20" />
      </div>
      <div className="relative h-full flex flex-col justify-between p-3 sm:p-4">
        <span className="label">Vol. {String(YEARS.indexOf(year) + 1).padStart(2, '0')}</span>
        <div>
          <p className="font-title text-4xl sm:text-5xl leading-none font-semibold">{yearLabel(year)}</p>
          <p className="label mt-1 opacity-70">{count} {count === 1 ? 'recuerdo' : 'recuerdos'}</p>
        </div>
      </div>
    </motion.button>
  )
}

export default function Album({ me }) {
  const { rows, loading, add, remove } = useTable('memories')
  const [mode, setMode] = useState('years')
  const [year, setYear] = useState(null)
  const [cat, setCat] = useState('Todos')
  const [open, setOpen] = useState(null)
  const [upload, setUpload] = useState(false)

  const list =
    mode === 'years'
      ? year == null
        ? []
        : rows.filter((m) => yearGroup(m.year) === year)
      : rows.filter((m) => cat === 'Todos' || m.category === cat)
  const sorted = [...list].sort((a, b) => b.year - a.year || new Date(b.created_at) - new Date(a.created_at))
  const showCovers = mode === 'years' && year == null

  return (
    <div>
      <SectionTitle kicker="01 · Álbum vivo" title="Álbum">
        <Btn variant="accent" onClick={() => setUpload(true)}>
          <Plus size={14} /> Subir recuerdo
        </Btn>
      </SectionTitle>

      <div className="flex gap-2 mb-6 flex-wrap items-center">
        <Chip active={mode === 'years'} onClick={() => { setMode('years'); setYear(null) }}>Por años</Chip>
        <Chip active={mode === 'cats'} onClick={() => setMode('cats')}>Por categorías</Chip>
      </div>

      {mode === 'cats' && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
          {['Todos', ...CATEGORIES].map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
          ))}
        </div>
      )}

      {mode === 'years' && year != null && (
        <button onClick={() => setYear(null)} className="label flex items-center gap-2 mb-4 hover:text-accent">
          <ArrowLeft size={14} /> Todos los años · {yearLabel(year)}
        </button>
      )}

      {loading ? (
        <Loading label="Cargando recuerdos…" />
      ) : showCovers ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {YEARS.map((y, i) => {
            const ms = rows.filter((m) => yearGroup(m.year) === y)
            return <VinylCover key={y} year={y} index={i} count={ms.length} sample={ms.find((m) => m.image_url)} onClick={() => setYear(y)} />
          })}
        </div>
      ) : sorted.length === 0 ? (
        <Empty>Aún no hay recuerdos aquí · sube el primero</Empty>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {sorted.map((m, i) => (
            <motion.button
              key={m.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 8) * 0.04 }}
              onClick={() => setOpen(m)}
              className={cx('bg-[#fbfaf6] text-[#1c1b1a] p-2 pb-8 border border-black/10 shadow-md text-left relative hover:-translate-y-1 transition min-w-0', i % 2 ? 'sm:rotate-[0.6deg]' : 'sm:-rotate-[0.6deg]')}
            >
              <div className="aspect-square overflow-hidden">
                {m.image_url ? <img src={m.image_url} alt={m.title} loading="lazy" className="w-full h-full object-cover" /> : <Placeholder className="w-full h-full !text-[#1c1b1a]" />}
              </div>
              <p className="font-title italic text-base leading-tight mt-2 truncate">{m.title}</p>
              <p className="label opacity-50 absolute bottom-2 left-2 right-2 truncate">{m.category} · {m.year}</p>
            </motion.button>
          ))}
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? `${open.category} · ${open.year}` : ''}>
        {open && (
          <FlipPhoto
            m={open}
            canDelete
            onDelete={() => {
              if (confirm('¿Borrar este recuerdo?')) { remove(open.id); setOpen(null) }
            }}
          />
        )}
      </Modal>

      <UploadMemory open={upload} onClose={() => setUpload(false)} me={me} onSave={add} defaultYear={year || new Date().getFullYear()} />
    </div>
  )
}

function UploadMemory({ open, onClose, me, onSave, defaultYear }) {
  const [file, setFile] = useState(null)
  const [f, setF] = useState({ year: defaultYear, category: CATEGORIES[0], title: '', note: '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const years = Array.from({ length: 16 }, (_, i) => 2020 + i)

  useEffect(() => {
    if (open) setF((prev) => ({ ...prev, year: defaultYear }))
  }, [open, defaultYear])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const image_url = file ? await uploadImage(file) : null
    if (file && !image_url) {
      setBusy(false)
      return
    }
    const saved = await onSave({ year: Number(f.year), category: f.category, title: f.title.trim(), note: f.note.trim(), image_url, author: me })
    setBusy(false)
    if (!saved) return
    setFile(null)
    setF({ year: f.year, category: CATEGORIES[0], title: '', note: '' })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Subir recuerdo">
      <form onSubmit={submit}>
        <ImagePicker file={file} onFile={setFile} />
        <div className="grid grid-cols-[5.75rem_1fr] gap-2.5 sm:gap-3">
          <Field label="Año">
            <Select value={f.year} onChange={set('year')}>{years.map((y) => <option key={y}>{y}</option>)}</Select>
          </Field>
          <Field label="Categoría">
            <Select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
          </Field>
        </div>
        <Field label="Título"><Input required value={f.title} onChange={set('title')} placeholder="Ej. Atardecer en…" /></Field>
        <Field label="Nota al respaldo"><Textarea rows={3} value={f.note} onChange={set('note')} placeholder="La historia detrás de esta foto…" /></Field>
        <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Subiendo y guardando…' : `Guardar como ${me}`}</Btn>
      </form>
    </Modal>
  )
}
