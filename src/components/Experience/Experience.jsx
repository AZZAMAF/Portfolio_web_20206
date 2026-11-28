import { useEffect, useRef, useState } from 'react'
import { experience, experienceSection } from '../../data/content.js'
import SectionTitle from '../ui/SectionTitle/index.js'

const isFilled = (value) => Boolean(value) && !String(value).startsWith('TODO')

// Hide entries that are still pure placeholders in content.js
const entries = experience.filter((item) => isFilled(item.title) && isFilled(item.text))

function Experience() {
  const [active, setActive] = useState(0)
  const touchStartX = useRef(null)
  const total = entries.length

  const go = (index) => setActive((index + total) % total)

  useEffect(() => {
    if (active >= total) setActive(0)
  }, [active, total])

  if (total === 0) return null

  const item = entries[active]
  const meta = [item.place, item.date].filter(isFilled).join(' · ')

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') go(active + 1)
    if (event.key === 'ArrowLeft') go(active - 1)
  }

  const onTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX
  }

  const onTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1))
    touchStartX.current = null
  }

  return (
    <section id="experience" className="w-full pt-[79px] pb-24 max-lg:pt-14 max-lg:pb-16" aria-labelledby="experience-title">
      <div className="mx-auto max-w-wide px-8 max-lg:max-w-[680px] max-lg:px-6 max-xs:px-4">
        <SectionTitle
          id="experience-title"
          label={experienceSection.label}
          title={experienceSection.title}
          align="left"
          titleClassName="normal-case"
          labelClassName="font-label text-[18px] font-medium tracking-[0.01em] text-heading uppercase max-xs:text-[15px]"
        />

        <div
          className="mt-[72px] grid grid-cols-[minmax(0,607fr)_minmax(0,630fr)] items-start gap-[37.6px] rounded-xl max-lg:mt-10 max-lg:grid-cols-1 max-lg:gap-6"
          role="group"
          aria-roledescription="carousel"
          aria-label={experienceSection.title}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="aspect-[607/366] overflow-hidden rounded-[11.5px] bg-surface">
            {item.image ? (
              <img
                key={item.title}
                src={item.image}
                alt={`${item.title}, ${item.place}`}
                className="size-full animate-fade object-cover"
                width="607"
                height="366"
                loading="lazy"
              />
            ) : (
              <div className="flex size-full items-center justify-center p-6 text-center font-display text-[28px] font-bold text-primary" aria-hidden="true">
                {item.place && isFilled(item.place) ? item.place : item.title}
              </div>
            )}
          </div>

          <div className="flex flex-col" aria-live="polite">
            <h3 className="m-0 font-display text-[46px] leading-[1.25] font-bold tracking-[-0.015em] text-heading max-lg:text-[34px] max-xs:text-[28px]">{item.title}</h3>
            {meta ? <p className="font-label text-[17px] font-medium tracking-[0.01em] text-muted uppercase">{meta}</p> : null}
            <p className="mt-8 min-h-[7.5em] text-justify font-sans text-[23px] leading-[1.5] font-medium tracking-[0.01em] text-primary max-lg:mt-4 max-lg:min-h-0 max-lg:text-left max-lg:text-[18px] max-xs:text-[16px]">{item.text}</p>

            {total > 1 ? (
              <div className="mt-8 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {entries.map((entry, index) => (
                    <button
                      key={entry.title}
                      type="button"
                      className={`h-[7px] cursor-pointer rounded-[7px] border-0 p-0 transition-[width,background-color] duration-250 ${index === active ? 'w-[58px] bg-primary' : 'w-[26px] bg-[#888]/20'}`}
                      aria-label={`${entry.title} (${index + 1} of ${total})`}
                      aria-current={index === active ? 'true' : undefined}
                      onClick={() => go(index)}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="size-10 cursor-pointer rounded-full border-2 border-primary bg-transparent text-[24px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white"
                    aria-label={experienceSection.prevLabel}
                    onClick={() => go(active - 1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="size-10 cursor-pointer rounded-full border-2 border-primary bg-transparent text-[24px] leading-none text-primary transition-colors duration-200 hover:bg-primary hover:text-white"
                    aria-label={experienceSection.nextLabel}
                    onClick={() => go(active + 1)}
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

export default Experience
