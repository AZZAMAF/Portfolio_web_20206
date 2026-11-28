import { useMemo, useState } from 'react'
import { portfolioSection, projectCategories, projects } from '../../data/content.js'
import silverStars from '../../assets/image 303.png'
import styles from './Portfolio.module.css'

function Portfolio() {
  const [category, setCategory] = useState(projectCategories[0])

  const visible = useMemo(
    () => (category === projectCategories[0] ? projects : projects.filter((p) => p.category === category)),
    [category]
  )

  return (
    <section id="project" className={styles.portfolio} aria-labelledby="portfolio-title">
      <img
        src={silverStars}
        alt=""
        aria-hidden="true"
        className={styles.stars}
        width="186"
        height="186"
        loading="lazy"
      />

      <div className={styles.container}>
        <div className={styles.header}>
          <h2 id="portfolio-title" className={styles.title}>
            {portfolioSection.titleLead}
            <span className={styles.accent}>{portfolioSection.titleAccent}</span>
          </h2>

          <div className={styles.filters} role="group" aria-label="Filter projects by category">
            {projectCategories.map((item) => (
              <button
                key={item}
                type="button"
                className={`${styles.chip} ${item === category ? styles.chipActive : ''}`}
                aria-pressed={item === category}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className={styles.empty}>{portfolioSection.emptyText}</p>
        ) : (
          <ul className={styles.grid} key={category}>
            {visible.map((project) => (
              <li key={project.title} className={styles.card}>
                <div className={styles.media}>
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={`${project.title} preview`}
                      className={styles.image}
                      width="533"
                      height="337"
                      loading="lazy"
                    />
                  ) : (
                    <div className={styles.placeholder} aria-hidden="true">
                      {project.title}
                    </div>
                  )}
                </div>

                <span className={styles.divider} aria-hidden="true" />

                <div className={styles.body}>
                  <p className={styles.category}>{project.category}</p>
                  <h3 className={styles.cardTitle}>{project.title}</h3>
                  <p className={styles.text}>
                    {project.text}{' '}
                    {project.link ? (
                      <a
                        href={project.link}
                        className={styles.more}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {portfolioSection.seeMoreLabel}
                        <span className="visually-hidden"> about {project.title}</span>
                      </a>
                    ) : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default Portfolio
