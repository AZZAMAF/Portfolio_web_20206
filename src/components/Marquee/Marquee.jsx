import { useContent } from '../../lib/content.jsx'
import StarIcon from '../ui/StarIcon/index.js'

function Marquee() {
  const { marquee: marqueeItems } = useContent()
  if (marqueeItems.length === 0) return null

  // Repeat items twice per group to ensure dense coverage across wide viewports
  const repeatedItems = [...marqueeItems, ...marqueeItems]

  return (
    <div className="relative z-10 -mt-[60px] w-full max-lg:-mt-8" aria-label="Services highlights">
      <div className="group -ml-[5vw] w-[110vw] -rotate-2 overflow-hidden bg-primary py-4">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {/* Primary loop group */}
          <div className="flex shrink-0 items-center">
            {repeatedItems.map((item, idx) => (
              <span key={`a-${idx}`} className="inline-flex items-center gap-6 px-6 max-xs:gap-4 max-xs:px-4">
                <span className="font-display text-[40px] font-semibold tracking-[0.04em] whitespace-nowrap text-white uppercase max-lg:text-[28px] max-md:text-[30px]">{item}</span>
                <StarIcon size={20} color="#FFFFFF" className="inline-block shrink-0" />
              </span>
            ))}
          </div>

          {/* Duplicate loop group for seamless continuous loop */}
          <div className="flex shrink-0 items-center" aria-hidden="true">
            {repeatedItems.map((item, idx) => (
              <span key={`b-${idx}`} className="inline-flex items-center gap-6 px-6 max-xs:gap-4 max-xs:px-4">
                <span className="font-display text-[40px] font-semibold tracking-[0.04em] whitespace-nowrap text-white uppercase max-lg:text-[28px] max-md:text-[30px]">{item}</span>
                <StarIcon size={20} color="#FFFFFF" className="inline-block shrink-0" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Marquee
