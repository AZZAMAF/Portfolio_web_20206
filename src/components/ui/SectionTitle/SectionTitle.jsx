/**
 * Section heading with an optional kicker label above it.
 *
 * Props:
 *  - title: string (required) — rendered as an <h2>; uppercased unless
 *    `titleClassName` overrides it, so the data keeps sentence case.
 *  - label: string (optional) — small uppercase kicker, e.g. "Career Path".
 *    The leading em dash is added here, not by the data.
 *  - id: string (optional) — id applied to the <h2>, for aria-labelledby.
 *  - align: 'center' | 'left' (default: 'center')
 *  - className / labelClassName / titleClassName: extra classes
 */
const ALIGN = {
  center: 'items-center text-center',
  left: 'items-start text-left',
}

function SectionTitle({ title, label, id, align = 'center', className = '', labelClassName = '', titleClassName = 'uppercase' }) {
  return (
    <div className={`flex w-full flex-col gap-4 ${ALIGN[align]} ${className}`.trim()}>
      {label ? (
        <p
          className={`m-0 before:content-['—_'] ${labelClassName || 'font-body text-[14px] font-semibold tracking-[0.16em] text-primary uppercase'}`}
        >
          {label}
        </p>
      ) : null}
      <h2
        id={id}
        className={`m-0 font-display text-[64px] font-bold leading-[1.1] text-heading max-lg:text-[48px] max-xs:text-[36px] ${titleClassName}`}
      >
        {title}
      </h2>
    </div>
  )
}

export default SectionTitle
