import { useState } from 'react'
import { useContent } from '../../lib/content.jsx'
import { track } from '../../lib/track.js'
import Icon from '../ui/Icon/index.js'
import silverStars from '../../assets/image 303.png'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ContactCTA() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const { site, sections } = useContent()
  const contactSection = sections.contact_cta
  if (!contactSection) return null

  const handleSubmit = async (event) => {
    event.preventDefault()
    const value = email.trim()

    if (!EMAIL_PATTERN.test(value)) {
      setStatus('error')
      setMessage(contactSection.error_invalid)
      return
    }

    // Honeypot (US-18 AC4): bots fill the hidden field; pretend it worked.
    if (honeypot) {
      setStatus('success')
      setMessage(contactSection.success_text)
      setEmail('')
      return
    }

    // No Formspree endpoint configured: hand off to the visitor's email app
    if (!site.formEndpoint) {
      track('email')
      const subject = encodeURIComponent('Project inquiry')
      const body = encodeURIComponent(`Hi Azzam,\n\nPlease get in touch with me at ${value}.\n`)
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
      setStatus('success')
      setMessage(contactSection.success_text)
      setEmail('')
      return
    }

    setStatus('sending')
    setMessage('')
    try {
      const response = await fetch(site.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: value, _gotcha: honeypot }),
      })
      if (!response.ok) throw new Error(`Request failed: ${response.status}`)
      track('form_submit')
      setStatus('success')
      setMessage(contactSection.success_text)
      setEmail('')
    } catch {
      setStatus('error')
      setMessage(contactSection.error_failed)
    }
  }

  return (
    <section id="contact" className="relative w-full py-[98px] max-lg:py-[72px]" aria-labelledby="contact-title">
      <img
        src={silverStars}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-[84px] right-[5%] h-auto w-[233px] mix-blend-multiply max-lg:top-6 max-lg:w-[120px] max-md:hidden"
        width="233"
        height="234"
        loading="lazy"
      />

      <div className="mx-auto flex max-w-[880px] flex-col items-center px-8 max-lg:px-6 max-xs:px-4">
        <h2 id="contact-title" className="m-0 mb-8 max-w-[799px] text-center font-body text-[64px] leading-[1.2] font-bold tracking-[-0.015em] text-slate max-lg:text-[44px] max-xs:text-[32px]">
          {contactSection.title_lead}{' '}
          <span className="text-primary">{contactSection.title_accent}</span>
        </h2>

        <form className="flex h-[86px] w-full max-w-[832px] items-center gap-4 rounded-[50px] border border-primary bg-white/70 p-3.5 backdrop-blur-[7.5px] focus-within:shadow-[0_0_0_3px_rgba(118,34,42,0.15)] max-xs:h-16 max-xs:gap-2 max-xs:p-2" onSubmit={handleSubmit} noValidate>
          <span className="inline-flex h-[58px] w-16 shrink-0 items-center justify-center rounded-[50px] bg-peach text-primary max-xs:h-[46px] max-xs:w-11" aria-hidden="true">
            <Icon name="mail" size={28} />
          </span>
          <label htmlFor="cta-email" className="sr-only">
            {contactSection.input_label}
          </label>
          <input
            id="cta-email"
            type="email"
            name="email"
            autoComplete="email"
            className="h-full min-w-0 flex-1 border-0 bg-transparent font-body text-[20px] font-medium text-black placeholder:text-black placeholder:opacity-85 focus:outline-none max-xs:text-[16px]"
            placeholder={contactSection.input_placeholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (status === 'error') setStatus('idle')
            }}
            aria-invalid={status === 'error' ? 'true' : undefined}
            aria-describedby="cta-status"
            required
          />
          {/* Honeypot: hidden from people and assistive tech, filled by bots */}
          <input
            type="text"
            name="_gotcha"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
          <button type="submit" className="h-[58px] shrink-0 cursor-pointer rounded-[60px] border-0 bg-primary px-10 font-body text-[20px] font-semibold text-white transition-[background-color,transform] duration-200 enabled:hover:-translate-y-px enabled:hover:bg-primary-dark disabled:cursor-progress disabled:opacity-70 max-xs:h-[46px] max-xs:px-5 max-xs:text-[16px]" disabled={status === 'sending'}>
            {status === 'sending' ? contactSection.sending_label : contactSection.submit_label}
          </button>
        </form>

        <p
          id="cta-status"
          role="status"
          className={`mt-2 min-h-[1.6em] font-body text-[16px] font-medium ${status === 'error' ? 'text-error' : 'text-primary'}`}
        >
          {message}
        </p>

        <ul className="flex w-full max-w-[770px] flex-wrap justify-between gap-4 max-md:flex-col max-md:items-center">
          {contactSection.highlights.map((item) => (
            <li key={item.text} className="flex items-center gap-1.5 font-body text-[16px] font-medium text-black">
              <Icon name={item.icon} size={22} className="text-black" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ContactCTA
