import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Disc3, ArrowRight, Loader2 } from 'lucide-react'
import { useTable } from '../lib/store'
import { otherOf } from '../lib/auth'
import { spotifyEmbed, fmtDate } from '../lib/utils'
import { Modal, Btn, Field, Input, Textarea, Select, SectionTitle, Empty, Loading } from './ui'

function SpotifyFrame({ src, title, eager }) {
  const [ready, setReady] = useState(false)
  return (
    <div className="relative mt-4 h-[152px] rounded-[12px] bg-fg/5 overflow-hidden">
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 label opacity-50 pointer-events-none">
          <Loader2 size={14} className="animate-spin" />
          <span>Cargando Spotify…</span>
        </div>
      )}
      <iframe
        title={title}
        src={src}
        onLoad={() => setReady(true)}
        className="relative w-full h-full border-0"
        loading={eager ? 'eager' : 'lazy'}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        style={{ borderRadius: 12 }}
      />
    </div>
  )
}

export default function Soundtrack({ me }) {
  const { rows, loading, add, remove } = useTable('songs')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ title: '', artist: '', direction: 'out', spotify_url: '', story: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (f.spotify_url && !spotifyEmbed(f.spotify_url)) return alert('Ese link no parece ser de Spotify (open.spotify.com/track/…).')
    setBusy(true)
    const from = f.direction === 'out' ? me : otherOf(me)
    const to = f.direction === 'out' ? otherOf(me) : me
    const saved = await add({ title: f.title.trim(), artist: f.artist.trim(), from_person: from, to_person: to, spotify_url: f.spotify_url.trim(), story: f.story.trim(), author: me })
    setBusy(false)
    if (!saved) return
    setF({ title: '', artist: '', direction: 'out', spotify_url: '', story: '' })
    setOpen(false)
  }

  return (
    <div>
      <SectionTitle kicker="04 · Jukebox compartido" title="Soundtrack">
        <Btn variant="accent" onClick={() => setOpen(true)}><Plus size={14} /> Dedicar canción</Btn>
      </SectionTitle>

      {loading ? (
        <Loading label="Cargando canciones…" />
      ) : rows.length === 0 ? <Empty>Dedica la primera canción</Empty> : (
        <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
          {rows.map((s, i) => {
            const embed = spotifyEmbed(s.spotify_url)
            return (
              <motion.article key={s.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.05 }} className="border border-fg p-4 sm:p-5 flex flex-col min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="label text-accent mb-1 flex items-center gap-1.5">{s.from_person} <ArrowRight size={11} /> {s.to_person}</p>
                    <h3 className="font-title text-2xl sm:text-3xl leading-tight break-words">{s.title}</h3>
                    <p className="label opacity-60 mt-1">{s.artist}</p>
                  </div>
                  <Disc3 size={28} strokeWidth={1.1} className="shrink-0 opacity-70" />
                </div>
                {s.story && <p className="font-title italic text-lg leading-snug mt-4 opacity-90 whitespace-pre-wrap">“{s.story}”</p>}
                {embed ? (
                  <SpotifyFrame src={embed} title={s.title} eager={i < 3} />
                ) : (
                  <p className="label opacity-40 mt-4 border border-dashed border-fg/30 p-3 text-center">Sin reproductor · no se agregó link de Spotify</p>
                )}
                <div className="flex justify-between items-center mt-4 pt-3 border-t border-fg/20">
                  <p className="label opacity-50">{fmtDate(s.created_at)}</p>
                  <button onClick={() => confirm('¿Quitar esta canción?') && remove(s.id)} className="opacity-40 hover:opacity-100 hover:text-accent p-1" aria-label="Quitar"><Trash2 size={13} /></button>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Dedicar canción">
        <form onSubmit={submit}>
          <Field label="Dirección">
            <Select value={f.direction} onChange={set('direction')}>
              <option value="out">{me} → {otherOf(me)}</option>
              <option value="in">{otherOf(me)} → {me}</option>
            </Select>
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Título"><Input required value={f.title} onChange={set('title')} /></Field>
            <Field label="Artista"><Input required value={f.artist} onChange={set('artist')} /></Field>
          </div>
          <Field label="Link de Spotify"><Input value={f.spotify_url} onChange={set('spotify_url')} placeholder="https://open.spotify.com/track/…" /></Field>
          <Field label="¿Por qué nos recuerda a nosotros?"><Textarea rows={3} value={f.story} onChange={set('story')} /></Field>
          <Btn type="submit" variant="accent" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Dedicar'}</Btn>
        </form>
      </Modal>
    </div>
  )
}
