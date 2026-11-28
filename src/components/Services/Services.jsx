import { useContent } from '../../lib/content.jsx'
import { selectExperience } from '../Experience/index.js'

// The middle card is featured (maroon) by default. Hovering any card gives
// it the featured style and returns the middle card to the outline style.
const CARD =
  'group/card relative min-h-[354px] overflow-hidden rounded-[25px] border-2 px-[29px] pt-[84px] pb-8 transition-colors duration-250 hover:border-[#d9d9d9] hover:bg-primary hover:text-white max-lg:min-h-0 max-lg:px-6 max-lg:pt-[72px] max-lg:pb-7 max-xs:px-5 max-xs:pt-[60px] max-xs:pb-6'
const CARD_OUTLINE = 'border-[#d9d9d9] bg-cream text-heading'
const CARD_FEATURED =
  'border-[#d9d9d9] bg-primary text-white group-hover/grid:not-hover:bg-cream group-hover/grid:not-hover:text-heading'
const NUMBER =
  'absolute top-[14px] right-[30px] font-display text-[100px] leading-[1.1] font-bold tracking-[-0.015em] transition-colors duration-250 group-hover/card:text-cream max-lg:text-[96px] max-xs:right-5 max-xs:text-[80px]'
const NUMBER_OUTLINE = 'text-primary'
const NUMBER_FEATURED = 'text-cream group-hover/grid:group-[:not(:hover)]/card:text-primary'

function Services() {
  const { services, sections } = useContent()
  const seeMoreLabel = sections.services_intro?.see_more_label
  if (services.length === 0) return null

  return (
    <section id="service" className="w-full px-8 pt-10 pb-24 max-lg:px-6 max-lg:pt-6 max-lg:pb-16 max-xs:px-4" aria-label="Services">
      <ul className="group/grid mx-auto grid max-w-[1240px] grid-cols-[repeat(3,minmax(0,384px))] justify-center gap-[42px] max-lg:grid-cols-[minmax(0,520px)] max-lg:gap-6">
        {services.map((service, index) => (
          <li
            key={service.id}
            className={`${CARD} ${index === 1 ? CARD_FEATURED : CARD_OUTLINE}`}
          >
            <span className={`${NUMBER} ${index === 1 ? NUMBER_FEATURED : NUMBER_OUTLINE}`} aria-hidden="true">
              {service.number}
            </span>
            <h3 className="m-0 font-display text-[36px] leading-[1.5] font-extrabold tracking-[0.01em] max-xs:text-[30px]">{service.title}</h3>
            <p className="mt-2.5 text-justify font-sans text-[20px] leading-[1.5] font-light tracking-[0.01em] max-xs:text-[17px] max-xs:text-left">
              {service.body}{' '}
              {seeMoreLabel ? (
                <a
                  href="#experience"
                  className="font-normal whitespace-nowrap underline underline-offset-3"
                  onClick={() => service.experienceId && selectExperience(service.experienceId)}
                >
                  {seeMoreLabel}
                  <span className="sr-only"> about {service.title}</span>
                </a>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Services
