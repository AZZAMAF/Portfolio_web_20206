/**
 * Reusable Button component.
 * Renders an <a> tag when `href` is supplied, otherwise <button>.
 *
 * Props:
 *  - variant: 'primary' | 'outline' (default: 'primary')
 *  - href: string (optional)
 *  - download: boolean | string (optional)
 *  - children: ReactNode
 */
const BASE =
  'inline-flex items-center justify-center whitespace-nowrap rounded-pill border-2 px-7 py-3 font-body text-[16px] font-semibold no-underline cursor-pointer transition-[transform,box-shadow,background-color,color,border-color] duration-200 ease-in-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary'

const VARIANTS = {
  primary:
    'border-primary bg-primary text-white shadow-[0_4px_14px_rgba(122,34,48,0.28)] hover:border-primary-dark hover:bg-primary-dark hover:shadow-[0_6px_18px_rgba(122,34,48,0.38)]',
  outline:
    'border-primary bg-transparent text-primary hover:bg-primary/8 hover:shadow-[0_4px_12px_rgba(122,34,48,0.15)]',
}

function Button({ variant = 'primary', href, download, children, onClick, className = '', ...rest }) {
  const combinedClassName = `${BASE} ${VARIANTS[variant]} ${className}`.trim()

  if (href) {
    return (
      <a
        href={href}
        className={combinedClassName}
        download={download ? (typeof download === 'string' ? download : true) : undefined}
        {...rest}
      >
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={combinedClassName} onClick={onClick} {...rest}>
      {children}
    </button>
  )
}

export default Button
