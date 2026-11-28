import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'
import Icon from '../ui/Icon/index.js'

// Figma "My Certificates" (Section 5. Credentials): a horizontal row of
// cream cards with an icon, title, issuer and year. A card opens the
// certificate image in a lightbox when one is set, or the credential link.
// Hidden until the section and at least one certificate are published.

const ICONS = ['award', 'shield', 'star']
const ICON_TONES = ['bg-accent/20 text-[#a07400]', 'bg-primary/10 text-primary']
const CARD =
  'flex h-full w-[280px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#e2d8c6] bg-surface p-[17px] text-left shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition-[border-color,transform] duration-200 max-md:w-[240px]'
const ARROW =
  'flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-transparent text-[20px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white max-md:size-8 max-md:text-[16px]'
const CARD_ACTIVE = 'cursor-pointer hover:-translate-y-1 hover:border-primary'

function Certificates() {
  const { certificates, sections } = useContent()
  const intro = sections.certificates_intro
  const [openIndex, setOpenIndex] = useState(null)
  const rowRef = useRef(null)

  if (!intro || certificates.length === 0) return null

  // Arrow buttons page the row by most of its visible width. The native
  // scrollbar is hidden; touch and trackpad scrolling still work.
  const page = (direction) => {
    const row = rowRef.current
    if (!row) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section id="certificates" className="w-full scroll-mt-20 pt-10 pb-24 max-lg:pb-16" aria-labelledby="certificates-title">
      <div className="mx-auto max-w-wide px-8 max-lg:px-6 max-xs:px-4">
        <div className="flex items-end justify-between gap-4">
          <SectionTitle
            id="certificates-title"
            label={intro.label}
            title={intro.title}
            align="left"
            titleClassName="normal-case"
          />
          <div className="mb-3 flex shrink-0 items-center gap-3 max-md:mb-1">
            {intro.scroll_label ? (
              <span className="font-body text-[16px] font-medium text-[#554243] max-md:hidden" aria-hidden="true">
                {intro.scroll_label}
              </span>
            ) : null}
            <button type="button" onClick={() => page(-1)} aria-label="Previous certificates" className={ARROW}>
              &larr;
            </button>
            <button type="button" onClick={() => page(1)} aria-label="Next certificates" className={ARROW}>
              &rarr;
            </button>
          </div>
        </div>
      </div>
      <ul ref={rowRef} className="mx-auto mt-10 flex max-w-wide snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-mandatory gap-4 overflow-x-auto scroll-px-8 px-8 pt-1 pb-3 max-lg:mt-6 max-lg:scroll-px-6 max-lg:px-6 max-xs:scroll-px-4 max-xs:px-4">
        {certificates.map((cert, index) => (
          <li key={cert.id} className="flex">
            <CertificateCard cert={cert} index={index} onOpen={() => setOpenIndex(index)} />
          </li>
        ))}
      </ul>

      {openIndex !== null ? (
        <Lightbox cert={certificates[openIndex]} closeLabel={intro.close_label} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}

function CertificateCard({ cert, index, onOpen }) {
  const body = (
    <>
      <span className="flex flex-col gap-1">
        <span className={`flex size-9 items-center justify-center rounded-full ${ICON_TONES[index % ICON_TONES.length]}`} aria-hidden="true">
          <Icon name={ICONS[index % ICONS.length]} size={17} />
        </span>
        <span className="pt-1.5 font-display text-[18px] leading-[1.35] font-semibold text-primary max-md:text-[16px]">{cert.title}</span>
        <span className="font-body text-[14px] leading-[1.5] text-[#554243] max-md:text-[12px]">{cert.issuer}</span>
      </span>
      <span className="mt-4 flex min-h-[29px] items-center justify-between border-t border-[#e2d8c6]/60 pt-[11px]">
        {cert.year ? (
          <span className="rounded-full bg-[#fff9ee] px-2.5 py-0.5 font-body text-[12px] font-medium text-[#1e1b11]">{cert.year}</span>
        ) : (
          <span />
        )}
        {cert.image || cert.credentialUrl ? (
          <Icon name={cert.image ? 'arrowUpRight' : 'link'} size={16} className="text-[#554243]" />
        ) : null}
      </span>
    </>
  )

  if (cert.image) {
    return (
      <button type="button" className={`${CARD} ${CARD_ACTIVE}`} aria-haspopup="dialog" onClick={onOpen}>
        {body}
      </button>
    )
  }
  if (cert.credentialUrl) {
    return (
      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={`${CARD} ${CARD_ACTIVE} no-underline`}>
        {body}
      </a>
    )
  }
  return <div className={CARD}>{body}</div>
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
