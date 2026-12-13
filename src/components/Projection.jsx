import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Clapperboard, Loader2 } from 'lucide-react'
import { useTable } from '../lib/store'
import { videoEmbed, fmtDate } from '../lib/utils'
import { Modal, Btn, Field, Input, Textarea, SectionTitle, Empty, Loading } from './ui'

function Player({ url }) {
  const e = videoEmbed(url)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(false)
  }, [url])

  if (!e)
    return (
      <div className="aspect-video border border-fg bg-fg/5 flex flex-col items-center justify-center gap-3 text-center p-6">
        <Clapperboard size={34} strokeWidth={1.2} />
        <p className="label opacity-70">Aún no hay video · pega una URL con “Editar”</p>
      </div>
    )
  return (
    <div className="relative aspect-video border border-fg bg-black overflow-hidden">
      {e.type === 'iframe' && !ready && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 text-white/70 label pointer-events-none">
          <Loader2 size={15} className="animate-spin" />
          <span>Cargando reproductor…</span>
        </div>
      )}
      {e.type === 'iframe' ? (
        <iframe
          src={e.src}
          title="Video"
          onLoad={() => setReady(true)}
          className="relative w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <video src={e.src} controls playsInline className="w-full h-full" />
      )}
    </div>
  )
}

function VideoForm({ open, onClose, initial, onSave, title }) {
  const blank = { title: '', url: '', description: '', dedication: '' }
  const [f, setF] = useState(initial || blank)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    await onSave(f)
    setBusy(false)
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit}>
        <Field label="Título"><Input required value={f.title} onChange={set('title')} /></Field>
        <Field label="URL (YouTube no listado, Vimeo o archivo .mp4)">
          <Input value={f.url} onChange={set('url')} placeholder="https://youtu.be/…" />
        </Field>
        <Field label="Ficha técnica"><Textarea rows={3} value={f.description} onChange={set('description')} placeholder="Duración, música, edición, lugar…" /></Field>
        <Field label="Dedicatoria"><Textarea rows={3} value={f.dedication} onChange={set('dedication')} placeholder="Unas palabras para quien lo vea…" /></Field>
        <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Guardar'}</Btn>
      </form>
    </Modal>
  )
}

export default function Projection({ me }) {
  const { rows, loading, add, update, remove } = useTable('videos')
  const [editing, setEditing] = useState(null) // video en edición
  const [adding, setAdding] = useState(false)
  const [playing, setPlaying] = useState(null)

  const featured = rows.find((v) => v.is_featured) || rows[0]
  const rest = rows.filter((v) => v.id !== featured?.id)
  const current = playing ? rows.find((v) => v.id === playing) || featured : featured

  return (
    <div>
      <SectionTitle kicker="02 · Sala de proyección" title="Proyección">
        <Btn variant="accent" onClick={() => setAdding(true)}><Plus size={14} /> Agregar video</Btn>
      </SectionTitle>

      {loading ? (
        <div className="mb-12"><Loading label="Cargando videos…" /></div>
      ) : current ? (
        <article className="mb-12">
          <p className="label text-accent mb-2">{current.is_featured ? 'En cartelera · destacado' : 'Reproduciendo'}</p>
          <Player url={current.url} />
          <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 mt-5">
            <div className="min-w-0">
              <h3 className="font-title text-3xl sm:text-4xl leading-tight">{current.title}</h3>
              {current.dedication && <p className="font-title italic text-xl mt-3 opacity-85 whitespace-pre-wrap">“{current.dedication.replace(/^Dedicatoria:\s*/i, '')}”</p>}
            </div>
            <div className="border-t md:border-t-0 md:border-l border-fg/30 md:pl-6 pt-4 md:pt-0">
              <p className="label opacity-60 mb-2">Ficha técnica</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{current.description || '—'}</p>
              <p className="label opacity-50 mt-4">{current.author} · {fmtDate(current.created_at)}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Btn variant="ghost" onClick={() => setEditing(current)}><Pencil size={13} /> Editar</Btn>
                {!current.is_featured && (
                  <Btn variant="ghost" onClick={async () => {
                    if (featured) await update(featured.id, { is_featured: false })
                    await update(current.id, { is_featured: true })
                    setPlaying(null)
                  }}>Destacar</Btn>
                )}
                {!current.is_featured && (
                  <Btn variant="ghost" aria-label="Borrar" onClick={() => { if (confirm('¿Borrar este video?')) { remove(current.id); setPlaying(null) } }}><Trash2 size={13} /></Btn>
                )}
              </div>
            </div>
          </div>
        </article>
      ) : (
        <Empty>No hay videos todavía</Empty>
      )}

      <p className="label border-b border-fg pb-2 mb-4">Galería · más proyecciones</p>
      {loading ? (
        <Loading label="Cargando galería…" />
      ) : rest.length === 0 ? (
        <Empty>Aquí irán los videos de viajes y aniversarios</Empty>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rest.map((v) => (
            <button key={v.id} onClick={() => { setPlaying(v.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="text-left border border-fg p-4 hover:bg-fg/5 transition">
              <Clapperboard size={20} strokeWidth={1.3} className="mb-6 text-accent" />
              <p className="font-title text-2xl leading-tight">{v.title}</p>
              <p className="label opacity-60 mt-2">{v.author} · {fmtDate(v.created_at)}</p>
            </button>
          ))}
        </div>
      )}

      {adding && (
        <VideoForm open title="Agregar video" onClose={() => setAdding(false)} onSave={(f) => add({ ...f, is_featured: false, author: me })} />
      )}
      {editing && (
        <VideoForm key={editing.id} open title="Editar video" initial={editing} onClose={() => setEditing(null)} onSave={(f) => update(editing.id, { title: f.title, url: f.url, description: f.description, dedication: f.dedication })} />
      )}
    </div>
  )
}
