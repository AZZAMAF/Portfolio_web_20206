import { useEffect, useRef, useState } from 'react'
import { experience, experienceSection } from '../../data/content.js'
import SectionTitle from '../ui/SectionTitle/index.js'
import styles from './Experience.module.css'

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
    <section id="experience" className={styles.experience} aria-labelledby="experience-title">
      <div className={styles.container}>
        <SectionTitle
          id="experience-title"
          label={experienceSection.label}
          title={experienceSection.title}
          align="left"
          className={styles.heading}
        />

        <div
          className={styles.slide}
          role="group"
          aria-roledescription="carousel"
          aria-label={experienceSection.title}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className={styles.media}>
            {item.image ? (
              <img
                key={item.title}
                src={item.image}
                alt={`${item.title}, ${item.place}`}
                className={styles.photo}
                width="607"
                height="366"
                loading="lazy"
              />
            ) : (
              <div className={styles.photoPlaceholder} aria-hidden="true">
                {item.place && isFilled(item.place) ? item.place : item.title}
              </div>
            )}
          </div>

          <div className={styles.body} aria-live="polite">
            <h3 className={styles.title}>{item.title}</h3>
            {meta ? <p className={styles.meta}>{meta}</p> : null}
            <p className={styles.text}>{item.text}</p>

            {total > 1 ? (
              <div className={styles.controls}>
                <div className={styles.dots}>
                  {entries.map((entry, index) => (
                    <button
                      key={entry.title}
                      type="button"
                      className={`${styles.dot} ${index === active ? styles.dotActive : ''}`}
                      aria-label={`${entry.title} (${index + 1} of ${total})`}
                      aria-current={index === active ? 'true' : undefined}
                      onClick={() => go(index)}
                    />
                  ))}
                </div>
                <div className={styles.arrows}>
                  <button
                    type="button"
                    className={styles.arrow}
                    aria-label={experienceSection.prevLabel}
                    onClick={() => go(active - 1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={styles.arrow}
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
