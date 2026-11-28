import { useState } from 'react'
import { contact, contactSection } from '../../data/content.js'
import Icon from '../ui/Icon/index.js'
import silverStars from '../../assets/image 303.png'
import styles from './ContactCTA.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ContactCTA() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [message, setMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const value = email.trim()

    if (!EMAIL_PATTERN.test(value)) {
      setStatus('error')
      setMessage(contactSection.errorInvalid)
      return
    }

    // No form service configured yet: hand off to the visitor's email app
    if (!contactSection.formEndpoint) {
      const subject = encodeURIComponent('Project inquiry')
      const body = encodeURIComponent(`Hi Azzam,\n\nPlease get in touch with me at ${value}.\n`)
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
      setStatus('success')
      setMessage(contactSection.successText)
      setEmail('')
      return
    }

    setStatus('sending')
    setMessage('')
    try {
      const response = await fetch(contactSection.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: value }),
      })
      if (!response.ok) throw new Error(`Request failed: ${response.status}`)
      setStatus('success')
      setMessage(contactSection.successText)
      setEmail('')
    } catch {
      setStatus('error')
      setMessage(contactSection.errorFailed)
    }
  }

  return (
    <section id="contact" className={styles.cta} aria-labelledby="contact-title">
      <img
        src={silverStars}
        alt=""
        aria-hidden="true"
        className={styles.stars}
        width="233"
        height="234"
        loading="lazy"
      />

      <div className={styles.container}>
        <h2 id="contact-title" className={styles.title}>
          {contactSection.titleLead}{' '}
          <span className={styles.accent}>{contactSection.titleAccent}</span>
        </h2>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <span className={styles.mailIcon} aria-hidden="true">
            <Icon name="mail" size={28} />
          </span>
          <label htmlFor="cta-email" className="visually-hidden">
            {contactSection.inputLabel}
          </label>
          <input
            id="cta-email"
            type="email"
            name="email"
            autoComplete="email"
            className={styles.input}
            placeholder={contactSection.inputPlaceholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (status === 'error') setStatus('idle')
            }}
            aria-invalid={status === 'error' ? 'true' : undefined}
            aria-describedby="cta-status"
            required
          />
          <button type="submit" className={styles.submit} disabled={status === 'sending'}>
            {status === 'sending' ? contactSection.sendingLabel : contactSection.submitLabel}
          </button>
        </form>

        <p
          id="cta-status"
          role="status"
          className={`${styles.status} ${status === 'error' ? styles.statusError : ''}`}
        >
          {message}
        </p>

        <ul className={styles.highlights}>
          {contactSection.highlights.map((item) => (
            <li key={item.text} className={styles.highlight}>
              <Icon name={item.icon} size={22} className={styles.highlightIcon} />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ContactCTA
