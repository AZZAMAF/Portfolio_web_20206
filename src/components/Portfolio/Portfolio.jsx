import { useMemo, useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import Icon from '../ui/Icon/index.js'
import silverStars from '../../assets/image 303.png'

// Picture cards from Figma "Desktop - 9": the project mockup fills a rounded
// card and a maroon arrow sits in a notch at the bottom-right corner. The
// notch is a page-coloured block with a round inner corner, plus two small
// fillets so the card edges curve into it. 4 columns on desktop.
const CARD =
  'group relative block [--arrow:84px] [--gap:14px] [--fillet:16px] max-lg:[--arrow:68px] max-lg:[--gap:11px] max-lg:[--fillet:12px] max-xs:[--arrow:48px] max-xs:[--gap:7px] max-xs:[--fillet:9px]'
const CARD_IMAGE =
  'block aspect-[305/317] overflow-hidden rounded-[28px] max-xs:rounded-[18px]'
const NOTCH =
  "pointer-events-none absolute right-0 bottom-0 size-[calc(var(--arrow)+var(--gap))] rounded-tl-[calc(var(--arrow)/2+var(--gap))] bg-bg before:absolute before:right-full before:bottom-0 before:size-(--fillet) before:bg-[radial-gradient(circle_at_0_0,transparent_var(--fillet),var(--color-bg)_var(--fillet))] before:content-[''] after:absolute after:right-0 after:bottom-full after:size-(--fillet) after:bg-[radial-gradient(circle_at_0_0,transparent_var(--fillet),var(--color-bg)_var(--fillet))] after:content-['']"
const ARROW =
  'absolute right-0 bottom-0 flex size-(--arrow) items-center justify-center rounded-full bg-primary text-white transition-colors duration-200 group-hover:bg-primary-dark max-lg:[&_svg]:size-8 max-xs:[&_svg]:size-6'

const ALL = 'all'
const projectLink = (project) => project.liveUrl || project.repoUrl || project.figmaUrl

function Portfolio() {
  const { projects, categories, sections } = useContent()
  const intro = sections.portfolio_intro
  const [category, setCategory] = useState(ALL) // ALL or a category id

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
          <h2 id="portfolio-title" className="m-0 text-center font-display text-display font-bold text-heading">
            {intro.title_lead}
            <span className="block text-primary">{intro.title_accent}</span>
          </h2>

          <div className="flex flex-wrap justify-center gap-[19px] max-xs:gap-2.5" role="group" aria-label="Filter projects by category">
            {chips.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className={`cursor-pointer rounded-xl border-2 border-primary px-5 py-2 font-sans text-[16px] font-semibold transition-colors duration-200 max-lg:px-4 max-lg:py-2 max-lg:text-[15px] max-xs:rounded-[10px] max-xs:px-3.5 max-xs:py-2 max-xs:text-[15px] ${id === category ? 'bg-primary text-white' : 'bg-transparent text-primary hover:bg-[rgba(118,34,42,0.08)]'}`}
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
          <ul className="grid animate-grid-in grid-cols-4 gap-x-[17px] gap-y-[38px] motion-reduce:animate-none max-lg:grid-cols-2 max-lg:gap-6 max-xs:gap-3" key={category}>
            {visible.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function ProjectCard({ project }) {
  // Every card gets the notch and arrow, as in the design. Without a project
  // link the card opens the full mockup instead; with neither it is static.
  const href = projectLink(project) || project.mockup?.url
  const picture = (
    <span className={CARD_IMAGE}>
      {project.mockup ? (
        <img
          src={project.mockup.url}
          alt={href ? '' : project.mockup.alt}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
          width="305"
          height="317"
          loading="lazy"
        />
      ) : (
        <span className="flex size-full items-center justify-center bg-accent p-6 pb-20 text-center font-display text-[26px] leading-tight font-bold text-primary" aria-hidden={href ? true : undefined}>
          {project.title}
        </span>
      )}
    </span>
  )

  const corner = (
    <>
      <span className={NOTCH} aria-hidden="true" />
      <span className={ARROW} aria-hidden="true">
        <Icon name="arrowUpRight" size={40} />
      </span>
    </>
  )

  if (!href) {
    return (
      <div className={CARD}>
        {picture}
        {corner}
      </div>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`${CARD} transition-transform duration-250 hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:hover:translate-y-0`}
      aria-label={`${project.title}${project.summary ? `: ${project.summary}` : ''}`}
    >
      {picture}
      {corner}
    </a>
  )
}

export default Portfolio
