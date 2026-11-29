import { useEffect, useRef, useState } from 'react'
import { photos, type Photo } from './photos'

const src = (p: Photo, size: number) => `${import.meta.env.BASE_URL}photos/${p.slug}-${size}.webp`
const srcSet = (p: Photo) => p.sizes.map((s) => `${src(p, s)} ${s}w`).join(', ')
const largest = (p: Photo) => src(p, p.sizes[p.sizes.length - 1])
const label = (p: Photo) => p.title || p.alt

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const swipe = useRef<number | null>(null)

  const show = (i: number, opener: HTMLButtonElement) => {
    openerRef.current = opener
    setOpen(i)
  }
  const close = () => setOpen(null)
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length))

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (open !== null && !dlg.open) dlg.showModal()
    if (open === null) {
      if (dlg.open) dlg.close()
      openerRef.current?.focus()
      openerRef.current = null
    }
  }, [open])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const current = open === null ? null : photos[open]

  return (
    <>
      <ul className="gallery">
        {photos.map((p, i) => (
          <li key={p.slug}>
            <button
              type="button"
              className="photo"
              onClick={(e) => show(i, e.currentTarget)}
              aria-label={`Open photo: ${label(p)}`}
            >
              <img
                src={src(p, 800)}
                srcSet={srcSet(p)}
                sizes="(max-width: 720px) 100vw, 33vw"
                width={p.w}
                height={p.h}
                alt={p.alt}
                loading="lazy"
                decoding="async"
              />
            </button>
            {p.title && <p className="photo-title">{p.title}</p>}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        onPointerDown={(e) => {
          swipe.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (swipe.current === null) return
          const dx = e.clientX - swipe.current
          swipe.current = null
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        }}
      >
        {current && (
          <figure>
            <img src={largest(current)} alt={current.alt} width={current.w} height={current.h} />
            <figcaption>
              <span>{current.title ? <i>{current.title}</i> : current.alt}</span>
              <span className="lightbox-count">
                {open! + 1} of {photos.length}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="lightbox-controls">
          <button type="button" onClick={() => go(-1)}>
            Previous
          </button>
          <button type="button" onClick={() => go(1)}>
            Next
          </button>
          <button type="button" onClick={close}>
            Close
          </button>
        </div>
      </dialog>
    </>
  )
}
