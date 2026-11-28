import { useContent } from '../../lib/content.jsx'
import StarIcon from '../ui/StarIcon/index.js'

function Marquee() {
  const { marquee: marqueeItems } = useContent()
  if (marqueeItems.length === 0) return null

  // Repeat items twice per group to ensure dense coverage across wide viewports
  const repeatedItems = [...marqueeItems, ...marqueeItems]

  return (
    <div className="relative z-10 -mt-[40px] w-full max-lg:-mt-8" aria-label="Services highlights">
      <div className="group -ml-[5vw] flex h-[118px] w-[110vw] -rotate-[2.68deg] items-center overflow-hidden bg-primary max-lg:h-auto max-lg:-rotate-2 max-lg:py-4">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {/* Primary loop group */}
          <div className="flex shrink-0 items-center">
            {repeatedItems.map((item, idx) => (
              <span key={`a-${idx}`} className="inline-flex items-center gap-8 px-4 max-lg:gap-6 max-lg:px-6 max-xs:gap-4 max-xs:px-4">
                <span className={`${idx % 2 === 0 ? 'font-label' : 'font-display'} text-[59px] leading-[normal] font-normal tracking-[-0.015em] whitespace-nowrap text-white uppercase max-lg:text-[28px] max-md:text-[30px]`}>{item}</span>
                <StarIcon size={24} color="#FFFFFF" className="inline-block shrink-0 max-lg:size-5" />
              </span>
            ))}
          </div>

          {/* Duplicate loop group for seamless continuous loop */}
          <div className="flex shrink-0 items-center" aria-hidden="true">
            {repeatedItems.map((item, idx) => (
              <span key={`b-${idx}`} className="inline-flex items-center gap-8 px-4 max-lg:gap-6 max-lg:px-6 max-xs:gap-4 max-xs:px-4">
                <span className={`${idx % 2 === 0 ? 'font-label' : 'font-display'} text-[59px] leading-[normal] font-normal tracking-[-0.015em] whitespace-nowrap text-white uppercase max-lg:text-[28px] max-md:text-[30px]`}>{item}</span>
                <StarIcon size={24} color="#FFFFFF" className="inline-block shrink-0 max-lg:size-5" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Marquee
