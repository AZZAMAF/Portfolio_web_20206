import { services, servicesSection } from '../../data/content.js'
import styles from './Services.module.css'

function Services() {
  return (
    <section id="service" className={styles.services} aria-label="Services">
      <ul className={styles.grid}>
        {services.map((service, index) => (
          <li
            key={service.number}
            className={`${styles.card} ${index === 1 ? styles.featured : ''}`}
          >
            <span className={styles.number} aria-hidden="true">
              {service.number}
            </span>
            <h3 className={styles.title}>{service.title}</h3>
            <p className={styles.text}>
              {service.text}{' '}
              <a href={servicesSection.seeMoreHref} className={styles.more}>
                {servicesSection.seeMoreLabel}
                <span className="visually-hidden"> about {service.title}</span>
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Services
