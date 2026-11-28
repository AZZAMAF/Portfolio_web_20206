import { useContent } from '../../lib/content.jsx'
import SectionTitle from '../ui/SectionTitle/index.js'

function About() {
  const about = useContent().sections.about
  if (!about) return null

  return (
    <section id="about" className="relative w-full scroll-mt-20 bg-bg pt-[51px] pb-[60px] max-lg:pt-14 max-lg:pb-12" aria-labelledby="about-title">
      <div className="mx-auto max-w-content px-8 max-lg:px-6">
        <SectionTitle id="about-title" title={about.title} />
        <p className="mx-auto mt-[41px] max-w-[1070px] text-center font-body text-[34px] leading-[39px] font-normal text-primary max-lg:mt-8 max-lg:text-[22px] max-lg:leading-8 max-xs:text-[18px] max-xs:leading-7">{about.text}</p>
      </div>
    </section>
  )
}

export default About
