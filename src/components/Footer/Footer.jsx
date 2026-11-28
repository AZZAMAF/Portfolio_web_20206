import { contact, footer, navItems, site } from '../../data/content.js'
import Icon from '../ui/Icon/index.js'
import logo from '../../assets/azzam ge.svg'

function Footer() {
  const phoneHref = `tel:${contact.phone.replace(/[^+\d]/g, '')}`

  return (
    <footer className="mx-auto w-full max-w-[1440px] rounded-t-3xl bg-primary text-[#fcfcfd] [&_a:focus-visible]:outline-white">
      <div className="flex flex-col gap-12 px-[71px] pt-[50px] pb-10 max-lg:gap-9 max-lg:px-6 max-lg:pt-10 max-lg:pb-8">
        <div className="flex items-center justify-between gap-6 max-ft:flex-col max-ft:items-start">
          <p className="font-body text-[64px] leading-[1.2] font-bold tracking-[-0.015em] max-lg:text-[44px] max-ft:text-[36px]">{footer.title}</p>
          <a href={`mailto:${contact.email}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-[60px] bg-white py-2.5 pr-5 pl-7 font-body text-[26px] font-semibold text-[#0d0d0d] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(0,0,0,0.25)] max-lg:text-[20px]">
            {footer.hireLabel}
            <Icon name="arrowUpRight" size={32} />
          </a>
        </div>

        <hr className="border-0 border-t border-white/85" />

        <div className="grid grid-cols-[minmax(0,635px)_auto_auto] justify-between gap-12 max-lg:grid-cols-2 max-ft:grid-cols-1">
          <div className="flex flex-col gap-8 max-lg:col-span-full">
            <a href="#home" className="inline-flex items-center gap-2.5 font-body text-[22px] font-bold tracking-[0.02em]">
              <img src={logo} alt="" width="46" height="46" />
              <span>{site.name}</span>
            </a>
            <p className="font-body text-[20px] leading-[1.35] max-ft:text-[16px]">{contact.footerBio}</p>
            <ul className="flex gap-4" aria-label={footer.socialLabel}>
              {footer.socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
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

          <nav className="flex flex-col gap-7" aria-label={footer.navTitle}>
            <p className="font-body text-[20px] font-bold text-white">{footer.navTitle}</p>
            <ul className="flex flex-col gap-5 font-body text-[16px] [&_a]:transition-opacity [&_a]:duration-200 [&_a:hover]:underline [&_a:hover]:opacity-75">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-7">
            <p className="font-body text-[20px] font-bold text-white">{footer.contactTitle}</p>
            <ul className="flex flex-col gap-5 font-body text-[16px] [&_a]:transition-opacity [&_a]:duration-200 [&_a:hover]:underline [&_a:hover]:opacity-75">
              <li>
                <a href={phoneHref}>{contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={contact.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-0 border-t border-white/85" />

        <p className="font-body text-[20px] max-ft:text-[16px]">{contact.copyright}</p>
      </div>
    </footer>
  )
}

export default Footer
