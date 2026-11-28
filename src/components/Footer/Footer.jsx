import { contact, footer, navItems, site } from '../../data/content.js'
import Icon from '../ui/Icon/index.js'
import logo from '../../assets/azzam ge.svg'
import styles from './Footer.module.css'

function Footer() {
  const phoneHref = `tel:${contact.phone.replace(/[^+\d]/g, '')}`

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <p className={styles.title}>{footer.title}</p>
          <a href={`mailto:${contact.email}`} className={styles.hire}>
            {footer.hireLabel}
            <Icon name="arrowUpRight" size={32} />
          </a>
        </div>

        <hr className={styles.rule} />

        <div className={styles.middle}>
          <div className={styles.brandCol}>
            <a href="#home" className={styles.brand}>
              <img src={logo} alt="" width="46" height="46" />
              <span>{site.name}</span>
            </a>
            <p className={styles.bio}>{contact.footerBio}</p>
            <ul className={styles.socials} aria-label={footer.socialLabel}>
              {footer.socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    className={styles.social}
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

          <nav className={styles.col} aria-label={footer.navTitle}>
            <p className={styles.colTitle}>{footer.navTitle}</p>
            <ul className={styles.links}>
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.col}>
            <p className={styles.colTitle}>{footer.contactTitle}</p>
            <ul className={styles.links}>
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

        <hr className={styles.rule} />

        <p className={styles.copyright}>{contact.copyright}</p>
      </div>
    </footer>
  )
}

export default Footer
