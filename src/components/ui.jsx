import { useEffect, useState } from 'react'
import { X, ImagePlus, Loader2 } from 'lucide-react'
import { cx } from '../lib/utils'

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="overlay-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-fg/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cx(
          'sheet-in bg-bg border border-fg w-full max-w-full flex flex-col max-h-[86dvh] sm:max-h-[90dvh]',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
        )}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-fg px-4 py-3 sm:px-5 bg-bg">
          <h3 className="label truncate">{title}</h3>
          <button onClick={onClose} aria-label="Cerrar" className="p-1 -mr-1 shrink-0">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5">{children}</div>
      </div>
    </div>
  )
}

export function Btn({ children, variant = 'solid', className, ...p }) {
  const styles = {
    solid: 'bg-fg text-bg border-fg hover:bg-accent hover:border-accent',
    accent: 'bg-accent text-bg border-accent hover:opacity-85',
    ghost: 'border-fg/50 hover:border-fg hover:bg-fg/5',
  }
  return (
    <button
      {...p}
      className={cx(
        'label inline-flex items-center justify-center gap-2 border px-4 py-2.5 transition disabled:opacity-40 disabled:pointer-events-none',
        styles[variant],
        className
      )}
    >
      {children}
    </button>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block mb-3 sm:mb-4">
      <span className="label block mb-1.5 opacity-70">{label}</span>
      {children}
    </label>
  )
}

export const Input = (p) => <input {...p} className={cx('field', p.className)} />
export const Textarea = (p) => <textarea rows={4} {...p} className={cx('field resize-y', p.className)} />
export const Select = ({ children, ...p }) => (
  <select {...p} className={cx('field', p.className)}>
    {children}
  </select>
)

export function Chip({ active, children, ...p }) {
  return (
    <button
      {...p}
      className={cx(
        'label whitespace-nowrap border px-3 py-1.5 transition',
        active ? 'bg-fg text-bg border-fg' : 'border-fg/40 hover:border-fg'
      )}
    >
      {children}
    </button>
  )
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex border-b border-fg/30 mb-6 overflow-x-auto no-scrollbar">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            'label px-4 py-3 whitespace-nowrap border-b-2 -mb-px transition',
            value === t.id ? 'border-accent text-accent' : 'border-transparent opacity-60 hover:opacity-100'
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function SectionTitle({ kicker, title, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5 sm:mb-6 border-b border-fg pb-3 sm:pb-4">
      <div className="min-w-0">
        <p className="label text-accent mb-1">{kicker}</p>
        <h2 className="font-title text-3xl sm:text-5xl font-medium leading-none">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export const Empty = ({ children }) => (
  <p className="label opacity-50 text-center py-12 sm:py-14 px-4 border border-dashed border-fg/30">{children}</p>
)

export const Loading = ({ label = 'Cargando…' }) => (
  <div className="label opacity-60 flex items-center justify-center gap-2 py-12 sm:py-14 px-4 border border-dashed border-fg/20">
    <Loader2 size={15} className="animate-spin" />
    <span>{label}</span>
  </div>
)

export function Sign({ author, date }) {
  return (
    <p className="label opacity-60">
      {author}
      {date ? ` · ${date}` : ''}
    </p>
  )
}

/** Selector de imagen con vista previa. onFile recibe el File. */
export function ImagePicker({ file, onFile, label = 'Elegir foto' }) {
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="mb-3 sm:mb-4">
      <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-fg/50 hover:border-accent cursor-pointer py-4 sm:py-6 px-3 text-center overflow-hidden">
        {preview ? (
          <img src={preview} alt="" className="max-h-36 sm:max-h-48 max-w-full object-contain" />
        ) : (
          <>
            <ImagePlus size={22} />
            <span className="label">{label}</span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (!f) return
            onFile(f)
          }}
        />
      </label>
      {file && <p className="label opacity-50 mt-1 truncate">{file.name}</p>}
    </div>
  )
}

export function Placeholder({ label = 'Sin foto', className }) {
  return (
    <div
      className={cx(
        'flex items-center justify-center bg-fg/10 label opacity-70 text-center p-2',
        className
      )}
    >
      {label}
    </div>
  )
}
