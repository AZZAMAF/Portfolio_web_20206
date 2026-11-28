import { useEffect, useRef, useState } from 'react'
import { formatYears, useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'

const SELECT_EVENT = 'experience:select'
const AUTOPLAY_MS = 5000
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/** Opens the slide of one experience entry (used by the Services "See more" links). */
export function selectExperience(id) {
  window.dispatchEvent(new CustomEvent(SELECT_EVENT, { detail: id }))
}

function Experience() {
  const { experiences, sections } = useContent()
  const intro = sections.experience_intro
  const entries = experiences.map((item) => ({
    id: item.id,
    title: item.role,
    place: item.organization,
    date: formatYears(item.startDate, item.endDate, intro?.present_label),
    text: item.description,
    image: item.photo,
    focus: item.photoFocus || '50% 50%',
    zoom: item.photoZoom || 1,
    highlights: item.highlights ?? [],
  }))

  const [active, setActive] = useState(0)
  // The slide that is leaving and the direction (1 = forward: the new slide
  // enters from the right, the old one leaves to the left).
  const [leaving, setLeaving] = useState(null) // { index, dir } | null
  const touchStartX = useRef(null)
  const total = entries.length

  // Autoplay with no buttons: it pauses while hovered or focused and is off
  // for prefers-reduced-motion. The dots still jump to a slide.
  const [stopped] = useState(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const playing = total > 1 && !stopped && !hovered && !focused

  const go = (index, dir = index >= active ? 1 : -1) => {
    const next = (index + total) % total
    if (next === active) return
    if (!prefersReducedMotion()) setLeaving({ index: active, dir })
    setActive(next)
  }

  useEffect(() => {
    if (!leaving) return undefined
    const timer = window.setTimeout(() => setLeaving(null), 700)
    return () => window.clearTimeout(timer)
  }, [leaving])

  // Restarts on every slide change, so a manual click gets a full interval.
  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setTimeout(() => go(active + 1, 1), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
    // go only reads active/total, which are dependencies here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, active, total])

  useEffect(() => {
    if (active >= total) setActive(0)
  }, [active, total])

  const idsKey = entries.map((entry) => entry.id).join(',')
  useEffect(() => {
    const ids = idsKey.split(',').map(Number)
    const onSelect = (event) => {
      const index = ids.indexOf(event.detail)
      if (index >= 0) setActive(index)
      setLeaving(null)
    }
    window.addEventListener(SELECT_EVENT, onSelect)
    return () => window.removeEventListener(SELECT_EVENT, onSelect)
  }, [idsKey])

  if (total === 0 || !intro) return null

  const item = entries[active] ?? entries[0]
  const out = leaving ? entries[leaving.index] : null
  const inClass = leaving ? (leaving.dir > 0 ? 'animate-slide-in-right' : 'animate-slide-in-left') : ''
  const outClass = leaving ? (leaving.dir > 0 ? 'animate-slide-out-left' : 'animate-slide-out-right') : ''
  const textIn = leaving ? (leaving.dir > 0 ? 'animate-text-in-right' : 'animate-text-in-left') : ''
  const textOut = leaving ? (leaving.dir > 0 ? 'animate-text-out-left' : 'animate-text-out-right') : ''

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') go(active + 1, 1)
    if (event.key === 'ArrowLeft') go(active - 1, -1)
  }

  const onTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX
  }

  const onTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1), delta < 0 ? 1 : -1)
    touchStartX.current = null
  }

  return (
    <section id="experience" className="w-full pt-[79px] pb-24 max-lg:pt-14 max-lg:pb-16" aria-labelledby="experience-title">
      <div className="mx-auto max-w-wide px-8 max-lg:max-w-[680px] max-lg:px-6 max-xs:px-4">
        <SectionTitle
          id="experience-title"
          label={intro.label}
          title={intro.title}
          align="left"
          titleClassName="normal-case"
          labelClassName="font-label text-[18px] font-medium tracking-[0.01em] text-heading uppercase max-xs:text-[15px]"
        />

        <div
          className="mt-12 grid grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] gap-12 rounded-[28px] border border-line bg-card p-6 shadow-[0_1px_2px_rgba(60,30,20,0.04),0_30px_60px_-30px_rgba(122,34,48,0.22)] max-lg:mt-10 max-lg:grid-cols-1 max-lg:gap-7 max-lg:p-4 max-lg:rounded-[22px]"
          role="group"
          aria-roledescription="carousel"
          aria-label={intro.title}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          }}
        >
          <div className="relative min-h-[460px] overflow-hidden rounded-[18px] bg-surface max-lg:aspect-[4/3] max-lg:min-h-0 max-lg:rounded-[14px]">
            {out ? <SlideImage key={`out-${out.id}`} entry={out} className={`absolute inset-0 ${outClass}`} hidden /> : null}
            <SlideImage key={`in-${item.id}`} entry={item} className={`absolute inset-0 ${inClass}`} />
          </div>

          <div className="flex min-w-0 flex-col py-4 pr-4 max-lg:p-1 max-lg:pb-2" aria-live={playing ? 'off' : 'polite'}>
            <div className="relative pb-8 max-lg:pb-0">
              {out ? <SlideText key={`out-${out.id}`} entry={out} className={`absolute inset-x-0 top-0 ${textOut}`} hidden /> : null}
              <SlideText key={`in-${item.id}`} entry={item} className={`relative ${textIn}`} />
            </div>

            {total > 1 ? (
              <div className="mt-auto flex items-center justify-between border-t border-line pt-5 max-lg:mt-7">
                <div className="flex items-center gap-1">
                  {entries.map((entry, index) => {
                    const current = index === active
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        className="group flex h-6 cursor-pointer items-center border-0 bg-transparent px-0.5"
                        aria-label={`${entry.title} (${index + 1} of ${total})`}
                        aria-current={current ? 'true' : undefined}
                        onClick={() => go(index, index > active ? 1 : -1)}
                      >
                        <span
                          className={`relative block h-[3px] overflow-hidden rounded-full bg-line transition-[width] duration-300 group-hover:bg-muted/40 ${current ? 'w-12' : 'w-5'}`}
                        >
                          {current ? (
                            <span
                              key={`${entry.id}-${active}`}
                              className={`absolute inset-0 origin-left rounded-full bg-primary ${playing ? 'animate-progress' : 'scale-x-100'}`}
                              style={playing ? { animationDuration: `${AUTOPLAY_MS}ms` } : undefined}
                            />
                          ) : null}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="font-label text-[13px] font-medium tracking-[0.12em] text-muted tabular-nums" aria-hidden="true">
                  <span className="text-heading">{String(active + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function SlideImage({ entry, className, hidden }) {
  return (
    <div className={`size-full motion-reduce:animate-none ${className}`} aria-hidden={hidden || undefined}>
      {entry.image ? (
        <img src={entry.image.url} alt={hidden ? '' : entry.image.alt} className="size-full object-cover" style={{ objectPosition: entry.focus, transform: `scale(${entry.zoom})`, transformOrigin: entry.focus }} width="640" height="480" loading="lazy" />
      ) : (
        <div className="flex size-full items-center justify-center p-6 text-center font-display text-[28px] font-bold text-primary" aria-hidden="true">
          {entry.place || entry.title}
        </div>
      )}
      {entry.image && entry.date ? (
        <span className="absolute bottom-4 left-4 rounded-md bg-[#140a0b]/80 px-3 py-2 font-label text-[11px] font-medium tracking-[0.16em] text-white tabular-nums backdrop-blur-sm max-lg:bottom-3 max-lg:left-3">
          {entry.date}
        </span>
      ) : null}
    </div>
  )
}

function SlideText({ entry, className, hidden }) {
    return (
    <div className={`motion-reduce:animate-none ${className}`} aria-hidden={hidden || undefined}>
      {entry.place ? (
        <p className="font-label text-[12px] font-medium tracking-[0.18em] text-muted uppercase">{entry.place}</p>
      ) : null}
      <h3 className="mt-2 border-b border-line pb-5 font-display text-[clamp(1.75rem,1.2rem+1.4vw,2.5rem)] leading-[1.15] font-medium tracking-[-0.01em] text-heading">
        {entry.title}
      </h3>
      <p className="mt-5 max-w-[56ch] font-sans text-copy text-body">{entry.text}</p>

      {entry.highlights.length ? (
        <dl className="mt-7 grid grid-cols-2 gap-3 max-lg:mt-6">
          {entry.highlights.map((highlight) => (
            <div key={highlight.label} className="rounded-[14px] border border-line bg-bg px-4 py-4 max-xs:px-3 max-xs:py-3">
              <dt className="font-label text-[11px] font-medium tracking-[0.16em] text-muted uppercase">{highlight.label}</dt>
              <dd className="mt-1.5 font-display text-[19px] leading-[1.3] text-primary max-xs:text-[16px]">{highlight.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

export default Experience
