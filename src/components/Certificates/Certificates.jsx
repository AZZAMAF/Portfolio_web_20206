import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'
import Icon from '../ui/Icon/index.js'

// Certificates as a stacked carousel: the active card sits in front, its
// neighbours lean back on either side, and every few seconds the next card
// comes in from the right while the current one moves off to the left. It
// pauses on hover, keyboard focus and an open lightbox, and stays still with
// prefers-reduced-motion. Hidden until the section and at least one
// certificate are published.

const AUTOPLAY_MS = 4000
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

// Signed distance from the active card, in (-n/2, n/2].
const offsetOf = (index, active, total) => {
  let offset = (((index - active) % total) + total) % total
  if (offset > total / 2) offset -= total
  return offset
}

function placement(offset) {
  const side = Math.sign(offset)
  if (offset === 0) return { transform: 'translateX(0) scale(1)', opacity: 1, zIndex: 3 }
  if (Math.abs(offset) === 1) {
    return {
      transform: `translateX(${side * 52}%) perspective(1400px) rotateY(${side * -14}deg) scale(0.8)`,
      opacity: 0.75,
      zIndex: 2,
    }
  }
  return { transform: `translateX(${side * 95}%) perspective(1400px) rotateY(${side * -14}deg) scale(0.65)`, opacity: 0, zIndex: 1 }
}

function Certificates() {
  const { certificates, sections } = useContent()
  const intro = sections.certificates_intro
  const total = certificates.length
  const [active, setActive] = useState(0)
  const [openIndex, setOpenIndex] = useState(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reduced] = useState(prefersReducedMotion)
  const previous = useRef(0)
  const touchStartX = useRef(null)
  const playing = total > 1 && !reduced && !hovered && !focused && openIndex === null

  const go = (index) => setActive(((index % total) + total) % total)

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(active + 1)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
    // go only reads total, which is stable while playing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, active])

  useEffect(() => {
    previous.current = active
  }, [active])

  if (!intro || total === 0) return null

  const onTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1))
    touchStartX.current = null
  }

  return (
    <section id="certificates" className="w-full scroll-mt-20 overflow-hidden pt-10 pb-24 max-lg:pb-16" aria-labelledby="certificates-title">
      <div className="mx-auto max-w-wide px-8 max-lg:px-6 max-xs:px-4">
        <SectionTitle id="certificates-title" label={intro.label} title={intro.title} align="center" titleClassName="normal-case" />

        <div
          className="relative mx-auto mt-12 grid w-[min(560px,82vw)] max-lg:mt-8"
          role="group"
          aria-roledescription="carousel"
          aria-label={intro.title}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') go(active + 1)
            if (event.key === 'ArrowLeft') go(active - 1)
          }}
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0].clientX
          }}
          onTouchEnd={onTouchEnd}
        >
          {certificates.map((cert, index) => {
            const offset = total > 1 ? offsetOf(index, active, total) : 0
            // A card that wraps from one end to the other jumps instead of
            // sliding across the front.
            const before = total > 1 ? offsetOf(index, previous.current, total) : 0
            const jump = Math.abs(offset - before) > 1
            const isActive = offset === 0
            return (
              <div
                key={cert.id}
                className={`col-start-1 row-start-1 ${jump ? '' : 'transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)]'} motion-reduce:transition-none`}
                style={placement(offset)}
                aria-hidden={isActive ? undefined : true}
              >
                <CertificateCard
                  cert={cert}
                  active={isActive}
                  onOpen={() => setOpenIndex(index)}
                  onPick={() => go(index)}
                />
              </div>
            )
          })}
        </div>

        {total > 1 ? (
          <div className="mt-8 flex justify-center gap-1.5">
            {certificates.map((cert, index) => (
              <button
                key={cert.id}
                type="button"
                className={`h-[6px] cursor-pointer rounded-pill border-0 p-0 transition-[width,background-color] duration-300 ${index === active ? 'w-[52px] bg-primary' : 'w-[30px] bg-[#888]/25 hover:bg-[#888]/45'}`}
                aria-label={`${cert.title} (${index + 1} of ${total})`}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => go(index)}
              />
            ))}
          </div>
        ) : null}
      </div>

      {openIndex !== null ? (
        <Lightbox cert={certificates[openIndex]} closeLabel={intro.close_label} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}

function CertificateCard({ cert, active, onOpen, onPick }) {
  const verified = Boolean(cert.credentialUrl)
  const inner = (
    <>
      <span className="relative block aspect-[16/10.5] overflow-hidden rounded-[14px] bg-surface">
        {cert.image ? (
          <img
            src={cert.image.url}
            alt={cert.image.alt}
            width={cert.image.width ?? undefined}
            height={cert.image.height ?? undefined}
            loading="lazy"
            className="size-full object-contain p-3 max-xs:p-2"
          />
        ) : (
          <span className="flex size-full items-center justify-center p-6 text-center font-display text-[22px] font-semibold text-primary" aria-hidden="true">
            {cert.title}
          </span>
        )}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 font-label text-[12px] font-medium tracking-[0.1em] text-white uppercase shadow-sm max-xs:top-2 max-xs:left-2 max-xs:px-2 max-xs:text-[10px]">
          <Icon name={verified ? 'shield' : 'award'} size={14} />
          {verified ? 'Verified credential' : 'Earned'}
        </span>
      </span>
      <span className="flex items-start justify-between gap-4 px-2 pt-4 pb-1.5 max-xs:px-1 max-xs:pt-3">
        <span className="min-w-0">
          <span className="block font-sans text-[19px] leading-snug font-semibold text-heading max-xs:text-[16px]">{cert.title}</span>
          {cert.issuer ? <span className="mt-0.5 block font-sans text-[14px] text-muted max-xs:text-[13px]">{cert.issuer}</span> : null}
        </span>
        {cert.year ? (
          <span className="shrink-0 rounded-md bg-peach px-2.5 py-1 font-label text-[14px] font-medium tracking-[0.06em] text-primary">{cert.year}</span>
        ) : null}
      </span>
    </>
  )

  const frame =
    'group block w-full rounded-[22px] border border-[#e8dccb] bg-white p-3 text-left no-underline shadow-[0_24px_60px_-20px_rgba(118,34,42,0.28)] max-xs:rounded-[18px] max-xs:p-2.5'

  // A card behind the front one just brings itself forward when clicked.
  if (!active) {
    return (
      <button type="button" tabIndex={-1} onClick={onPick} className={`${frame} cursor-pointer`}>
        {inner}
      </button>
    )
  }
  if (cert.image) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={`${frame} cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary`}
      >
        {inner}
      </button>
    )
  }
  if (cert.credentialUrl) {
    return (
      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={`${frame} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary`}>
        {inner}
      </a>
    )
  }
  return <div className={frame}>{inner}</div>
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
