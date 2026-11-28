import { useContent } from '../../lib/content.jsx'
import Button from '../ui/Button/index.js'
import StarIcon from '../ui/StarIcon/index.js'
import heroCircle from '../../assets/hero-circle.svg'

function Hero() {
  const { site, sections } = useContent()
  const hero = sections.hero
  if (!hero) return null
  const portrait = site.heroPortrait
  const hasBadge = Boolean(hero.badge_years || hero.badge_label)

  return (
    <section id="home" className="relative w-full scroll-mt-20 pt-8 max-lg:pt-6" aria-label="Hero">
      <div className="relative mx-auto min-h-[720px] max-w-content max-lg:flex max-lg:min-h-0 max-lg:max-w-[640px] max-lg:flex-col max-lg:items-center max-lg:px-6 max-lg:pt-6 max-xs:px-4">
        {/* ── Layers 1 + 2: decorative circle behind the portrait.
               Wrapped together so the pair can be absolutely positioned on
               desktop and flow-positioned (order: 4) on mobile/tablet. ── */}
        <div className="pointer-events-none absolute inset-0 max-lg:relative max-lg:inset-auto max-lg:order-4 max-lg:mt-4 max-lg:flex max-lg:w-full max-lg:justify-center">
          <img
            src={heroCircle}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[48%] left-1/2 z-1 size-[560px] -translate-x-[55%] -translate-y-1/2 animate-circle-in motion-reduce:animate-none max-lg:top-1/2 max-lg:h-auto max-lg:w-[min(88vw,440px)] max-lg:-translate-x-1/2 max-lg:animate-fade-in max-xs:w-[min(96vw,380px)]"
            width="560"
            height="560"
          />

          {portrait ? (
          <img
            src={portrait.url}
            alt={portrait.alt}
            className="absolute bottom-0 left-1/2 z-2 h-[600px] w-auto -translate-x-1/2 object-contain object-bottom animate-fade-in motion-reduce:animate-none max-lg:relative max-lg:bottom-auto max-lg:left-auto max-lg:h-auto max-lg:w-[min(62vw,320px)] max-lg:translate-x-0 max-xs:w-[min(72vw,280px)]"
            width={portrait.width ?? undefined}
            height={portrait.height ?? undefined}
            loading="eager"
            // React 18 has no fetchPriority prop; the lowercase attribute passes through.
            // eslint-disable-next-line react/no-unknown-property
            fetchpriority="high"
          />
          ) : null}
        </div>

        {/* ── Layer 3: Headings and interactive content ── */}

        {/* Semantic h1: contains "I'm" and "Azzam" as spans */}
        <h1 className="pointer-events-none absolute inset-0 z-4 m-0 p-0 max-lg:pointer-events-auto max-lg:static max-lg:order-1 max-lg:flex max-lg:w-full max-lg:flex-wrap max-lg:items-baseline max-lg:justify-center max-lg:gap-x-4">
          <span className="text-gradient pointer-events-auto absolute top-[60px] left-[60px] bg-linear-to-b from-[#1b0d10] to-primary font-display text-[160px] leading-[0.9] font-bold tracking-[-0.02em] italic animate-fade-in motion-reduce:animate-none max-lg:static max-lg:text-[clamp(38px,10.5vw,84px)] max-lg:leading-none">{hero.lead}</span>
          <span className="text-gradient pointer-events-auto absolute top-[290px] left-[calc(50%+40px)] bg-linear-to-b from-primary to-[#d83d47] font-display text-[130px] leading-[0.95] font-bold tracking-[-0.02em] italic drop-shadow-[0_4px_16px_rgba(122,34,48,0.25)] animate-fade-in motion-reduce:animate-none max-lg:static max-lg:text-[clamp(44px,12.5vw,100px)] max-lg:leading-none">{hero.heading}</span>
        </h1>

        {/* 3a: Under "I'm" -> line and tagline */}
        <div className="absolute top-[220px] left-[60px] z-4 flex flex-col gap-2 animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-2 max-lg:mt-4 max-lg:items-center">
          <span className="block h-0.5 w-10 rounded-[2px] bg-primary" aria-hidden="true" />
          <p className="m-0 max-w-[240px] font-display text-[14px] leading-[1.55] text-ink max-lg:max-w-[38ch] max-lg:text-center max-lg:text-[15px]">{hero.tagline}</p>
        </div>

        {/* 3b: Under "Azzam" -> right-aligned experience badge */}
        {hasBadge ? (
        <div
          className="absolute top-[425px] left-[calc(50%+40px)] z-4 flex w-[370px] flex-col items-end animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-3 max-lg:mt-4 max-lg:w-auto max-lg:items-center"
          aria-label={`${hero.badge_years} ${hero.badge_label}`.trim()}
        >
          <span className="font-body text-[28px] leading-[1.1] font-bold text-text">{hero.badge_years}</span>
          <span className="font-body text-[14px] font-medium text-text">{hero.badge_label}</span>
        </div>
        ) : null}

        {/* 3c: Maroon StarIcons to the upper right of the head */}
        <div className="pointer-events-none absolute top-[120px] left-[calc(50%+140px)] z-4 flex items-start gap-2 animate-fade-in motion-reduce:animate-none max-lg:top-0 max-lg:right-[2%] max-lg:left-auto max-lg:origin-top-right max-lg:scale-75 max-lg:gap-1" aria-hidden="true">
          <StarIcon size={70} color="var(--color-primary)" className="drop-shadow-[0_2px_8px_rgba(122,34,48,0.2)]" />
          <StarIcon size={20} color="var(--color-primary)" className="mt-1" />
        </div>

        {/* 3d: Bottom left of the photo -> CTA buttons */}
        <div className="absolute bottom-20 left-[60px] z-5 flex items-center gap-4 animate-fade-in motion-reduce:animate-none max-lg:static max-lg:order-5 max-lg:mt-6 max-lg:mb-16 max-lg:w-full max-lg:flex-wrap max-lg:justify-center max-xs:flex-col max-xs:items-stretch max-xs:*:w-full">
          {site.cvUrl ? (
            <Button href={site.cvUrl} download variant="primary">
              {hero.cta_primary_label}
            </Button>
          ) : null}
          <Button href="#contact" variant="outline">
            {hero.cta_secondary_label}
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Hero
