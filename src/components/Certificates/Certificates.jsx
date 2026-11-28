import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'
import Icon from '../ui/Icon/index.js'

// Certificates as picture cards (same card language as the portfolio:
// rounded frame, image, maroon arrow button sitting in a notch) in a row that
// moves on its own. Autoplay steps one card every few seconds and pauses on
// hover, keyboard focus, an open lightbox, the pause button, or
// prefers-reduced-motion. Hidden until the section and at least one
// certificate are published.

const AUTOPLAY_MS = 3500
const ARROW =
  'flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-transparent text-[18px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white max-md:size-9'

function Certificates() {
  const { certificates, sections } = useContent()
  const intro = sections.certificates_intro
  const [openIndex, setOpenIndex] = useState(null)
  const rowRef = useRef(null)
  const [stopped, setStopped] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const playing = !stopped && !hovered && !focused && openIndex === null && certificates.length > 1

  const step = (direction) => {
    const row = rowRef.current
    if (!row) return
    const card = row.querySelector('li')
    const distance = card ? card.getBoundingClientRect().width + 20 : row.clientWidth * 0.8
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4
    const atStart = row.scrollLeft <= 4
    const behavior = stopped ? 'auto' : 'smooth'
    if (direction > 0 && atEnd) row.scrollTo({ left: 0, behavior })
    else if (direction < 0 && atStart) row.scrollTo({ left: row.scrollWidth, behavior })
    else row.scrollBy({ left: direction * distance, behavior })
  }

  useEffect(() => {
    if (!playing) return undefined
    const id = window.setInterval(() => {
      if (!document.hidden) step(1)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
    // step only reads refs and `stopped`, which is false while playing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  if (!intro || certificates.length === 0) return null

  return (
    <section id="certificates" className="w-full scroll-mt-20 pt-10 pb-24 max-lg:pb-16" aria-labelledby="certificates-title" aria-roledescription="carousel">
      <div className="mx-auto max-w-wide px-8 max-lg:px-6 max-xs:px-4">
        <div className="flex items-end justify-between gap-4 max-md:flex-col max-md:items-start">
          <SectionTitle id="certificates-title" label={intro.label} title={intro.title} align="left" titleClassName="normal-case" />
          {certificates.length > 1 ? (
            <div className="mb-2 flex shrink-0 items-center gap-2.5 max-md:mb-1">
              <button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? 'Play certificates' : 'Pause certificates'} className={ARROW}>
                <Icon name={stopped ? 'play' : 'pause'} size={15} />
              </button>
              <button type="button" onClick={() => step(-1)} aria-label="Previous certificates" className={ARROW}>
                &larr;
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next certificates" className={ARROW}>
                &rarr;
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <ul
        ref={rowRef}
        className="mx-auto mt-10 flex max-w-wide snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-8 px-8 pt-2 pb-4 [scrollbar-width:none] max-lg:mt-6 max-lg:scroll-px-6 max-lg:px-6 max-xs:scroll-px-4 max-xs:px-4 [&::-webkit-scrollbar]:hidden"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
        aria-live={playing ? 'off' : 'polite'}
      >
        {certificates.map((cert, index) => (
          <li key={cert.id} className="w-[340px] shrink-0 snap-start max-md:w-[78vw] max-md:max-w-[300px]">
            <CertificateCard cert={cert} onOpen={() => setOpenIndex(index)} />
          </li>
        ))}
      </ul>

      {openIndex !== null ? (
        <Lightbox cert={certificates[openIndex]} closeLabel={intro.close_label} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}

function CertificateCard({ cert, onOpen }) {
  const meta = [cert.issuer, cert.year].filter(Boolean).join(' \u00b7 ')
  const body = (
    <>
      <span className="relative block rounded-[28px] border border-[#e2d8c6] bg-surface p-3 transition-transform duration-250 group-hover:-translate-y-1 motion-reduce:group-hover:translate-y-0">
        <span className="block aspect-[10/7] overflow-hidden rounded-[20px] bg-white">
          {cert.image ? (
            <img
              src={cert.image.url}
              alt={cert.image.alt}
              width={cert.image.width ?? undefined}
              height={cert.image.height ?? undefined}
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
            />
          ) : (
            <span className="flex size-full items-center justify-center bg-primary p-6 text-center font-display text-[20px] font-semibold text-cream" aria-hidden="true">
              {cert.title}
            </span>
          )}
        </span>
        {cert.image || cert.credentialUrl ? (
          <span
            className="absolute -right-1.5 -bottom-1.5 flex size-[58px] items-center justify-center rounded-full bg-primary text-white ring-8 ring-bg transition-colors duration-200 group-hover:bg-primary-dark"
            aria-hidden="true"
          >
            <Icon name="arrowUpRight" size={22} />
          </span>
        ) : null}
      </span>
      <span className="mt-4 block pr-14 font-display text-[19px] leading-[1.3] font-semibold text-heading max-md:text-[17px]">{cert.title}</span>
      {meta ? <span className="mt-1 block pr-14 font-body text-[14px] text-[#554243]">{meta}</span> : null}
    </>
  )

  const cls = 'group block w-full cursor-pointer text-left no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'
  if (cert.image) {
    return (
      <button type="button" className={cls} aria-haspopup="dialog" onClick={onOpen}>
        {body}
      </button>
    )
  }
  if (cert.credentialUrl) {
    return (
      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={cls}>
        {body}
      </a>
    )
  }
  return <div className="block">{body}</div>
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
