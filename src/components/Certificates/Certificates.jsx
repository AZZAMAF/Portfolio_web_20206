import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'
import Icon from '../ui/Icon/index.js'

// PRD v2.1: MVP uses a grid (slider layout is "later"). Hidden until the
// section is published and at least one certificate is published.

function Certificates() {
  const { certificates, sections } = useContent()
  const intro = sections.certificates_intro
  const [openIndex, setOpenIndex] = useState(null)

  if (!intro || certificates.length === 0) return null

  return (
    <section id="certificates" className="w-full px-8 pt-10 pb-24 max-lg:px-6 max-lg:pb-16 max-xs:px-4" aria-labelledby="certificates-title">
      <div className="mx-auto max-w-wide">
        <SectionTitle id="certificates-title" label={intro.label} title={intro.title} />
        <ul className="mt-14 grid grid-cols-3 gap-8 max-lg:mt-10 max-lg:grid-cols-2 max-lg:gap-6 max-md:grid-cols-1">
          {certificates.map((cert, index) => (
            <li key={cert.id}>
              <button
                type="button"
                className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-card border-2 border-border-soft bg-bg text-left transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-primary"
                aria-haspopup="dialog"
                onClick={() => setOpenIndex(index)}
              >
                <span className="block aspect-[4/3] w-full overflow-hidden bg-surface">
                  <img
                    src={cert.image.url}
                    alt={cert.image.alt}
                    width={cert.image.width ?? undefined}
                    height={cert.image.height ?? undefined}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-col gap-1 p-5">
                  <span className="font-display text-[22px] leading-[1.3] font-bold text-heading">{cert.title}</span>
                  <span className="font-label text-[15px] font-medium tracking-[0.04em] text-muted uppercase">
                    {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {openIndex !== null ? (
        <Lightbox cert={certificates[openIndex]} closeLabel={intro.close_label} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}

/**
 * FR-23 / US-17: closes on Esc, the close button, or a click outside the
 * image; focus stays inside while open and returns to the card on close.
 */
function Lightbox({ cert, closeLabel, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll('a[href], button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={cert.title}
      className="fixed inset-0 z-200 flex animate-fade items-center justify-center bg-black/80 p-6 max-xs:p-3"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <figure className="flex max-h-full max-w-5xl flex-col items-center gap-4">
        <img
          src={cert.image.url}
          alt={cert.image.alt}
          width={cert.image.width ?? undefined}
          height={cert.image.height ?? undefined}
          className="max-h-[78vh] w-auto rounded-xl object-contain"
        />
        <figcaption className="text-center font-body text-white">
          <span className="block text-[20px] font-semibold">{cert.title}</span>
          <span className="block text-[15px] opacity-80">{[cert.issuer, cert.year].filter(Boolean).join(' · ')}</span>
          {cert.credentialUrl ? (
            <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block underline underline-offset-3">
              {cert.credentialUrl.replace(/^https:\/\//, '')}
            </a>
          ) : null}
        </figcaption>
      </figure>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute top-4 right-4 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-primary focus-visible:outline-white"
      >
        <Icon name="close" size={22} />
      </button>
    </div>
  )
}

export default Certificates
