import { useMemo, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import silverStars from '../../assets/image 303.png'

// Ticket-shaped card. The notches are page-coloured radial "bites" painted
// by the ticket-corners / ticket-sides utilities (styles/index.css).
const CARD =
  "relative flex min-h-0 flex-col px-(--card-pad-x) pt-8 pb-[30px] transition-transform duration-250 [--card-pad-x:22px] [--notch-corner:18px] [--notch-side:14px] after:ticket-corners after:pointer-events-none after:absolute after:inset-0 after:content-[''] hover:-translate-y-1.5 motion-reduce:hover:translate-y-0 xs:pt-10 xs:pb-9 xs:[--card-pad-x:28px] xs:[--notch-corner:26px] xs:[--notch-side:18px] lg:min-h-[724px] lg:pt-[63px] lg:pb-12 lg:[--card-pad-x:43px]"
const PLACEHOLDER =
  'flex size-full items-center justify-center p-6 text-center font-display text-[40px] font-bold'

// Maroon/cream alternation: plain stripes in one column, a checkerboard
// (maroon, cream / cream, maroon) in the two-column grid.
const isDarkOneCol = (index) => index % 2 === 0
const isDarkTwoCol = (index) => index % 4 === 0 || index % 4 === 3
const cardTone = (index) =>
  `${isDarkOneCol(index) ? 'bg-primary text-white' : 'bg-cream-card text-primary'} ${
    isDarkTwoCol(index) ? 'md:bg-primary md:text-white' : 'md:bg-cream-card md:text-primary'
  }`
const placeholderTone = (index) =>
  `${isDarkOneCol(index) ? 'bg-white/10 text-cream' : 'bg-[rgba(118,34,42,0.08)] text-primary'} ${
    isDarkTwoCol(index)
      ? 'md:bg-white/10 md:text-cream'
      : 'md:bg-[rgba(118,34,42,0.08)] md:text-primary'
  }`

const ALL = 'all'
const projectLink = (project) => project.liveUrl || project.repoUrl || project.figmaUrl

function Portfolio() {
  const { projects, categories, sections } = useContent()
  const intro = sections.portfolio_intro
  const [category, setCategory] = useState(ALL) // ALL or a category id

  const categoryNames = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])
  // US-16: a project with several categories shows under each of them.
  const visible = useMemo(
    () => (category === ALL ? projects : projects.filter((p) => p.categoryIds.includes(category))),
    [category, projects],
  )
  const chips = [{ id: ALL, name: intro?.all_label }, ...categories]

  if (!intro) return null

  return (
    <section id="project" className="relative w-full pt-10 pb-[120px] max-lg:pb-[72px]" aria-labelledby="portfolio-title">
      <img
        src={silverStars}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-[8%] h-auto w-[186px] rotate-180 mix-blend-multiply max-lg:right-[4%] max-lg:w-[110px] max-md:hidden"
        width="186"
        height="186"
        loading="lazy"
      />

      <div className="mx-auto max-w-wide px-8 max-lg:px-6 max-xs:px-4">
        <div className="mx-auto mb-20 flex max-w-[845px] flex-col items-center gap-12 max-lg:mb-12 max-lg:gap-8">
          <h2 id="portfolio-title" className="m-0 text-center font-display text-[80px] leading-none font-bold text-heading max-lg:text-[56px] max-xs:text-[40px]">
            {intro.title_lead}
            <span className="block text-primary">{intro.title_accent}</span>
          </h2>

          <div className="flex flex-wrap justify-center gap-[19px] max-xs:gap-2.5" role="group" aria-label="Filter projects by category">
            {chips.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className={`cursor-pointer rounded-xl border-2 border-primary px-6 py-3 font-sans text-[24px] font-semibold transition-colors duration-200 max-lg:px-[18px] max-lg:py-2.5 max-lg:text-[18px] max-xs:rounded-[10px] max-xs:px-3.5 max-xs:py-2 max-xs:text-[15px] ${id === category ? 'bg-primary text-white' : 'bg-transparent text-primary hover:bg-[rgba(118,34,42,0.08)]'}`}
                aria-pressed={id === category}
                onClick={() => setCategory(id)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="text-center font-sans text-[20px] text-primary">{intro.empty_text}</p>
        ) : (
          <ul className="grid animate-grid-in grid-cols-1 motion-reduce:animate-none md:grid-cols-2 md:gap-x-[27px]" key={category}>
            {visible.map((project, index) => (
              <li key={project.id} className={`${CARD} ${cardTone(index)}`}>
                <div className="aspect-[533/337] overflow-hidden rounded-3xl">
                  {project.mockup ? (
                    <img
                      src={project.mockup.url}
                      alt={project.mockup.alt}
                      className="size-full object-cover"
                      width="533"
                      height="337"
                      loading="lazy"
                    />
                  ) : (
                    <div className={`${PLACEHOLDER} ${placeholderTone(index)}`} aria-hidden="true">
                      {project.title}
                    </div>
                  )}
                </div>

                <span className="ticket-sides relative mx-[calc(var(--card-pad-x)*-1)] mt-12 block h-[calc(var(--notch-side)*2)] before:absolute before:top-1/2 before:right-9 before:left-9 before:-translate-y-1/2 before:border-t-4 before:border-dotted before:border-dot before:opacity-85 before:content-[''] max-lg:mt-8 max-xs:before:right-5 max-xs:before:left-5" aria-hidden="true" />

                <div className="pt-10 max-lg:pt-6">
                  <p className="font-label text-[15px] font-medium tracking-[0.08em] uppercase opacity-75">{project.categoryIds.map((id) => categoryNames.get(id)).filter(Boolean).join(' · ')}</p>
                  <h3 className="m-0 font-sans text-[35px] leading-[1.5] font-extrabold tracking-[0.01em] max-lg:text-[26px]">{project.title}</h3>
                  <p className="mt-1.5 text-justify font-sans text-[23px] leading-[1.5] font-medium tracking-[0.01em] max-lg:text-left max-lg:text-[17px]">
                    {project.summary}{' '}
                    {projectLink(project) ? (
                      <a
                        href={projectLink(project)}
                        className="whitespace-nowrap underline underline-offset-3"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {intro.see_more_label}
                        <span className="sr-only"> about {project.title}</span>
                      </a>
                    ) : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default Portfolio
