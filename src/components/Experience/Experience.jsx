import { useEffect, useRef, useState } from 'react'
import { formatYears, useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'
import Icon from '../ui/Icon/index.js'

const SELECT_EVENT = 'experience:select'
const AUTOPLAY_MS = 7000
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
  }))

  const [active, setActive] = useState(0)
  // The slide that is leaving and the direction (1 = forward: the new slide
  // enters from the right, the old one leaves to the left).
  const [leaving, setLeaving] = useState(null) // { index, dir } | null
  const touchStartX = useRef(null)
  const total = entries.length

  // Autoplay: pauses while hovered or focused, can be stopped with the
  // pause button (WCAG 2.2.2), and is off for prefers-reduced-motion.
  const [stopped, setStopped] = useState(prefersReducedMotion)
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
          className="mt-12 grid grid-cols-[minmax(0,607fr)_minmax(0,630fr)] items-start gap-12 rounded-xl max-lg:mt-10 max-lg:grid-cols-1 max-lg:gap-6"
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
          <div className="relative aspect-[607/366] overflow-hidden rounded-[11.5px] bg-surface">
            {out ? <SlideImage key={`out-${out.id}`} entry={out} className={`absolute inset-0 ${outClass}`} hidden /> : null}
            <SlideImage key={`in-${item.id}`} entry={item} className={`relative ${inClass}`} />
          </div>

          <div className="flex flex-col" aria-live={playing ? 'off' : 'polite'}>
            <div className="relative overflow-hidden">
              {out ? <SlideText key={`out-${out.id}`} entry={out} className={`absolute inset-x-0 top-0 ${outClass}`} hidden /> : null}
              <SlideText key={`in-${item.id}`} entry={item} className={`relative ${inClass}`} />
            </div>

            {total > 1 ? (
              <div className="mt-8 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {entries.map((entry, index) => (
                    <button
                      key={entry.id}
                      type="button"
                      className={`h-[7px] cursor-pointer rounded-[7px] border-0 p-0 transition-[width,background-color] duration-250 ${index === active ? 'w-[58px] bg-primary' : 'w-[26px] bg-[#888]/20'}`}
                      aria-label={`${entry.title} (${index + 1} of ${total})`}
                      aria-current={index === active ? 'true' : undefined}
                      onClick={() => go(index, index > active ? 1 : -1)}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-transparent text-primary transition-colors duration-200 hover:bg-primary hover:text-white"
                    aria-label={stopped ? intro.play_label : intro.pause_label}
                    aria-pressed={stopped}
                    onClick={() => setStopped((value) => !value)}
                  >
                    <Icon name={stopped ? 'play' : 'pause'} size={16} />
                  </button>
                  <button
                    type="button"
                    className="size-10 cursor-pointer rounded-full border-2 border-primary bg-transparent text-[24px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white"
                    aria-label={intro.prev_label}
                    onClick={() => go(active - 1, -1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="size-10 cursor-pointer rounded-full border-2 border-primary bg-transparent text-[24px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white"
                    aria-label={intro.next_label}
                    onClick={() => go(active + 1, 1)}
                  >
                    ›
                  </button>
                </div>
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
        <img src={entry.image.url} alt={hidden ? '' : entry.image.alt} className="size-full object-cover" width="607" height="366" loading="lazy" />
      ) : (
        <div className="flex size-full items-center justify-center p-6 text-center font-display text-[28px] font-bold text-primary" aria-hidden="true">
          {entry.place || entry.title}
        </div>
      )}
    </div>
  )
}

function SlideText({ entry, className, hidden }) {
  const meta = [entry.place, entry.date].filter(Boolean).join(' \u00b7 ')
  return (
    <div className={`motion-reduce:animate-none ${className}`} aria-hidden={hidden || undefined}>
      <h3 className="m-0 font-display text-title font-bold tracking-[-0.01em] text-heading">{entry.title}</h3>
      {meta ? <p className="font-label text-[17px] font-medium tracking-[0.01em] text-muted uppercase">{meta}</p> : null}
      <p className="mt-5 min-h-[7.5em] max-w-[60ch] font-sans text-copy font-medium text-primary max-lg:mt-4 max-lg:min-h-0">{entry.text}</p>
    </div>
  )
}

export default Experience
