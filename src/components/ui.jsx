import { useState } from 'react'
import { X, ImagePlus } from 'lucide-react'
import { cx } from '../lib/utils'

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div
      className="overlay-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-fg/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cx(
          'sheet-in bg-bg border border-fg w-full max-h-[92vh] overflow-y-auto',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
        )}
      >
        <div className="flex items-center justify-between border-b border-fg px-5 py-3 sticky top-0 bg-bg z-10">
          <h3 className="label">{title}</h3>
          <button onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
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
    <label className="block mb-4">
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
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6 border-b border-fg pb-4">
      <div>
        <p className="label text-accent mb-1">{kicker}</p>
        <h2 className="font-title text-4xl sm:text-5xl font-medium leading-none">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export const Empty = ({ children }) => (
  <p className="label opacity-50 text-center py-14 border border-dashed border-fg/30">{children}</p>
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
  return (
    <div className="mb-4">
      <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-fg/50 hover:border-accent cursor-pointer py-6 text-center overflow-hidden">
        {preview ? (
          <img src={preview} alt="" className="max-h-48 object-contain" />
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
            setPreview(URL.createObjectURL(f))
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
