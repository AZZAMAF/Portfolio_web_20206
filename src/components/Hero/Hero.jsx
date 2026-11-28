import { useEffect, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import StarIcon from '../ui/StarIcon/index.js'
import heroCircle from '../../assets/hero-circle.svg'

// Desktop (lg and up) follows the Figma "Desktop - 9" hero: a 900 x 900 stage
// with every layer placed at the frame's coordinates. Tablet (max-lg) falls
// back to a centred column, and phones (max-md) use the vw-based stage from
// "Mobile - 10".

// Small pill buttons ("Let's Talk" in the design). The CV button only shows
// when a CV is set in Site settings.
const PILL =
  'inline-flex items-center justify-center whitespace-nowrap rounded-[21px] border-[2.3px] border-primary px-[30px] py-[4.6px] font-sans text-[32.5px] leading-[normal] font-medium tracking-[-0.015em] no-underline shadow-[7px_3px_2px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary motion-reduce:transition-none max-lg:px-6 max-lg:py-1.5 max-lg:text-[20px] max-md:rounded-pill max-md:border max-md:px-5 max-md:py-0.5 max-md:font-body max-md:text-[14px] max-md:tracking-normal max-md:shadow-none'
const PILL_LIGHT = 'bg-white text-primary'
// The CV download is a quiet text link under the main "Let's Talk" pill,
// so the hero keeps one primary action (it is not in the Figma frame).
const CV_LINK =
  'inline-flex items-center gap-1.5 pl-1 font-sans text-[16px] font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors duration-200 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary max-md:hidden'

// The design stage is 900px tall. On short laptop screens it is scaled
// down so the portrait and the marquee under it fit in the first screen.
const STAGE = 900
const VISIBLE = 840 // the marquee overlaps the stage below this line
const CHROME = 188 // navbar + top padding + a peek of the marquee

function useStageScale() {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const update = () => {
      const byHeight = (window.innerHeight - CHROME) / VISIBLE
      const byWidth = (window.innerWidth - 64) / STAGE
      setScale(Math.min(1, Math.max(0.6, Math.min(byHeight, byWidth))))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return scale
}

function Hero() {
  const scale = useStageScale()
  const { site, sections } = useContent()
  const hero = sections.hero
  if (!hero) return null
  const portrait = site.heroPortrait
  const hasBadge = Boolean(hero.badge_years || hero.badge_label)

  return (
    <section id="home" className="relative w-full scroll-mt-20 pt-[56px] max-lg:pt-6 max-md:pt-0" aria-label="Hero" style={{ '--hero-s': scale }}>
      <div className="relative -left-4 mx-auto h-[900px] w-[900px] max-w-full origin-top lg:mb-[calc((var(--hero-s)-1)*900px-var(--hero-s)*43px+10px)] lg:scale-(--hero-s) max-lg:left-0 max-lg:flex max-lg:h-auto max-lg:w-full max-lg:max-w-[640px] max-lg:flex-col max-lg:items-center max-lg:px-6 max-lg:pt-6 max-md:block max-md:h-[120vw] max-md:max-w-none max-md:p-0">
        {/* ── Layers 1 + 2: gradient circle, portrait and its soft shadow ── */}
        <div className="pointer-events-none absolute inset-0 max-lg:relative max-lg:inset-auto max-lg:order-4 max-lg:mt-4 max-lg:flex max-lg:w-full max-lg:justify-center max-md:absolute max-md:inset-0 max-md:m-0 max-md:block">
          <img
            src={heroCircle}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-1 size-[900px] animate-circle-in motion-reduce:animate-none max-lg:top-1/2 max-lg:left-1/2 max-lg:h-auto max-lg:w-[min(88vw,440px)] max-lg:-translate-x-1/2 max-lg:-translate-y-1/2 max-lg:animate-fade-in max-md:top-[72vw] max-md:left-[53vw] max-md:w-[132vw]"
            width="900"
            height="900"
          />

          {portrait ? (
            <>
              <img
                src={portrait.url}
                alt=""
                aria-hidden="true"
                className="absolute bottom-[-23px] left-[calc(50%+40px)] z-2 h-[829px] w-auto max-w-none -translate-x-1/2 object-contain object-bottom opacity-30 blur-[25px] max-lg:hidden"
              />
              <img
                src={portrait.url}
                alt={portrait.alt}
                className="absolute bottom-[8px] left-[calc(50%+13px)] z-2 h-[829px] w-auto max-w-none -translate-x-1/2 object-contain object-bottom animate-fade-in motion-reduce:animate-none max-lg:relative max-lg:bottom-auto max-lg:left-auto max-lg:h-auto max-lg:w-[min(62vw,320px)] max-lg:translate-x-0 max-md:absolute max-md:bottom-0 max-md:left-[52%] max-md:h-[110vw] max-md:w-auto max-md:-translate-x-1/2"
                width={portrait.width ?? undefined}
                height={portrait.height ?? undefined}
                loading="eager"
                // React 18 has no fetchPriority prop; the lowercase attribute passes through.
                // eslint-disable-next-line react/no-unknown-property
                fetchpriority="high"
              />
            </>
          ) : null}
        </div>

        {/* ── Layer 3: headings and interactive content ── */}

        {/* Semantic h1: "I'm" and "Azzam" as spans */}
        <h1 className="pointer-events-none absolute inset-0 z-4 m-0 p-0 max-lg:pointer-events-auto max-lg:static max-lg:order-1 max-lg:flex max-lg:w-full max-lg:flex-wrap max-lg:items-baseline max-lg:justify-center max-lg:gap-x-4 max-md:pointer-events-none max-md:absolute max-md:inset-0 max-md:block">
          <span className="text-gradient pointer-events-auto absolute top-[61px] left-[111px] bg-linear-133 from-black from-17% to-[#af4507] to-[116%] font-label text-[209px] leading-[normal] font-normal tracking-[-0.015em] animate-fade-in motion-reduce:animate-none max-lg:static max-lg:text-[clamp(38px,10.5vw,84px)] max-lg:leading-none max-md:absolute max-md:top-[10vw] max-md:left-[6vw] max-md:text-[25vw] max-md:font-light max-md:tracking-[-0.04em] max-md:leading-none">{hero.lead}</span>
          <span className="text-gradient pointer-events-auto absolute top-[357px] left-[466px] w-[375px] bg-linear-113 from-[#763131] from-27% to-[#dc5b5b] to-87% text-right font-display text-[129px] leading-[142px] font-normal tracking-[-0.015em] drop-shadow-[-11px_11px_6.9px_rgba(0,0,0,0.25)] animate-fade-in motion-reduce:animate-none max-lg:static max-lg:w-auto max-lg:drop-shadow-[0_4px_16px_rgba(122,34,48,0.25)] max-lg:text-[clamp(44px,12.5vw,100px)] max-lg:leading-none max-md:absolute max-md:top-[61vw] max-md:right-[7vw] max-md:left-auto max-md:text-[10vw]">{hero.heading}</span>
        </h1>

        {/* 3a: quote mark and tagline, left of the portrait */}
        <div className="absolute top-[235px] left-[75px] z-4 flex w-[324px] flex-col gap-[22px] animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-2 max-lg:mt-4 max-lg:w-auto max-lg:items-center max-lg:gap-2 max-md:absolute max-md:top-[42vw] max-md:left-[4vw] max-md:z-1 max-md:m-0 max-md:items-start max-md:gap-1">
          <span className="block h-[34px] font-display text-[72px] leading-[0.85] font-extrabold text-slate max-lg:h-auto max-lg:text-[48px] max-lg:leading-[0.6] max-md:font-normal max-md:text-[max(22px,6vw)] max-md:text-ink" aria-hidden="true">
            &ldquo;
          </span>
          <p className="m-0 max-w-[298px] font-quote text-[18.6px] leading-[normal] tracking-[-0.015em] text-slate max-lg:max-w-[38ch] max-lg:text-center max-lg:text-[16px] max-md:max-w-[38vw] max-md:text-left max-md:text-[max(12px,3.4vw)] max-md:leading-[1.45] max-md:tracking-normal">{hero.tagline}</p>
        </div>

        {/* 3b: experience badge under "Azzam", right-aligned */}
        {hasBadge ? (
          <div
            className="absolute top-[501px] left-[466px] z-4 flex w-[375px] flex-col items-end gap-[5px] text-[#171717] drop-shadow-[-11px_11px_6.9px_rgba(0,0,0,0.25)] animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-3 max-lg:mt-4 max-lg:w-auto max-lg:items-center max-lg:drop-shadow-none max-md:absolute max-md:top-[72vw] max-md:right-[7vw] max-md:left-auto max-md:m-0 max-md:items-end max-md:gap-0"
            aria-label={`${hero.badge_years} ${hero.badge_label}`.trim()}
          >
            <span className="font-body text-[47px] leading-none font-bold tracking-[-0.015em] max-lg:text-[28px] max-md:text-[max(13px,3.3vw)] max-md:leading-[1.1]">{hero.badge_years}</span>
            <span className="font-body text-[20px] leading-none tracking-[-0.015em] max-lg:text-[14px] max-lg:font-medium max-md:text-[max(8px,2vw)] max-md:leading-tight">{hero.badge_label}</span>
          </div>
        ) : null}

        {/* 3c: star to the right of the head */}
        <div className="pointer-events-none absolute top-[231px] left-[624px] z-4 animate-fade-in motion-reduce:animate-none max-lg:top-0 max-lg:right-[2%] max-lg:left-auto max-md:top-[28vw] max-md:right-auto max-md:left-[72vw]" aria-hidden="true">
          <StarIcon size={115} color="var(--color-primary)" className="drop-shadow-[0_2px_8px_rgba(122,34,48,0.2)] max-lg:size-[52px] max-md:size-[15vw]" />
        </div>

        {/* 3d: buttons over the lower left of the portrait */}
        <div className="absolute top-[585px] left-[86px] z-5 flex flex-col items-start gap-3 animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-5 max-lg:mt-6 max-lg:mb-16 max-lg:w-full max-lg:flex-row max-lg:flex-wrap max-lg:justify-center max-md:absolute max-md:top-[88vw] max-md:left-[12vw] max-md:m-0 max-md:w-auto max-md:flex-nowrap">
          <a href="#contact" className={`${PILL} ${PILL_LIGHT}`}>
            {hero.cta_secondary_label}
          </a>
          {site.cvUrl ? (
            <a href={site.cvUrl} download className={CV_LINK}>
              {hero.cta_primary_label} <span aria-hidden="true">&darr;</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default Hero
