import { useContent } from '../../lib/content.jsx'
import Icon from '../ui/Icon/index.js'
import logo from '../../assets/azzam ge.svg'

// Social icons available in ui/Icon; other platforms fall back to a link icon.
const ICONS = new Set(['linkedin', 'github'])

function Footer() {
  const { site, sections, socials: socialLinks } = useContent()
  const footer = sections.footer
  if (!footer) return null
  const navItems = sections.navbar?.items ?? []
  const linkedin = socialLinks.find((s) => s.platform === 'linkedin')

  // Email and WhatsApp are derived from site settings (single source).
  const socials = [
    ...socialLinks.map((s) => ({ name: s.label, icon: ICONS.has(s.platform) ? s.platform : 'link', href: s.url, track: s.platform })),
    ...(site.whatsappUrl ? [{ name: 'WhatsApp', icon: 'whatsapp', href: site.whatsappUrl, track: 'whatsapp' }] : []),
    ...(site.email ? [{ name: 'Email', icon: 'mail', href: `mailto:${site.email}`, track: 'email' }] : []),
  ]

  return (
    <footer className="mx-auto w-full max-w-[1440px] rounded-t-3xl bg-primary text-[#fcfcfd] [&_a:focus-visible]:outline-white">
      <div className="flex flex-col gap-12 px-[71px] pt-[50px] pb-10 max-lg:gap-9 max-lg:px-6 max-lg:pt-10 max-lg:pb-8">
        <div className="flex items-center justify-between gap-6 max-ft:flex-col max-ft:items-start">
          <p className="font-body text-[64px] leading-[1.2] font-bold tracking-[-0.015em] max-lg:text-[44px] max-ft:text-[36px]">{footer.title}</p>
          <a href={`mailto:${site.email}`} data-track="email" className="inline-flex shrink-0 items-center gap-1.5 rounded-[60px] bg-white py-2.5 pr-5 pl-7 font-body text-[26px] font-semibold text-[#0d0d0d] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(0,0,0,0.25)] max-lg:text-[20px]">
            {footer.hire_label}
            <Icon name="arrowUpRight" size={32} />
          </a>
        </div>

        <hr className="border-0 border-t border-white/85" />

        <div className="grid grid-cols-[minmax(0,635px)_auto_auto] justify-between gap-12 max-lg:grid-cols-2 max-ft:grid-cols-1">
          <div className="flex flex-col gap-8 max-lg:col-span-full">
            <a href="#home" className="inline-flex items-center gap-2.5 font-body text-[22px] font-bold tracking-[0.02em]">
              <img src={logo} alt="" width="46" height="46" />
              <span>{footer.brand_name}</span>
            </a>
            <p className="font-body text-[20px] leading-[1.35] max-ft:text-[16px]">{footer.bio}</p>
            <ul className="flex gap-4" aria-label={footer.social_label}>
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    data-track={social.track}
                    className="inline-flex text-white transition-[opacity,transform] duration-200 hover:-translate-y-0.5 hover:opacity-80"
                    aria-label={social.name}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    <Icon name={social.icon} size={24} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="flex flex-col gap-7" aria-label={footer.nav_title}>
            <p className="font-body text-[20px] font-bold text-white">{footer.nav_title}</p>
            <ul className="flex flex-col gap-5 font-body text-[16px] [&_a]:transition-opacity [&_a]:duration-200 [&_a:hover]:underline [&_a:hover]:opacity-75">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-7">
            <p className="font-body text-[20px] font-bold text-white">{footer.contact_title}</p>
            <ul className="flex flex-col gap-5 font-body text-[16px] [&_a]:transition-opacity [&_a]:duration-200 [&_a:hover]:underline [&_a:hover]:opacity-75">
              {site.phone ? (
                <li>
                  <a href={`tel:${site.phone}`} data-track="other">
                    {site.phone}
                  </a>
                </li>
              ) : null}
              <li>
                <a href={`mailto:${site.email}`} data-track="email">
                  {site.email}
                </a>
              </li>
              {linkedin ? (
                <li>
                  <a href={linkedin.url} target="_blank" rel="noreferrer" data-track="linkedin">
                    {linkedin.label}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <hr className="border-0 border-t border-white/85" />

        <p className="font-body text-[20px] max-ft:text-[16px]">{site.copyright}</p>
      </div>
    </footer>
  )
}

export default Footer
