import { useState, useEffect, useRef } from 'react'
import { useContent } from '../../lib/content.jsx'
import logo from '../../assets/azzam ge.svg'

// Map each section ID to its corresponding navigation item href.
// 'certificates' has no nav item of its own, so it highlights 'About'.
const SECTION_NAV_MAP = {
  home: '#home',
  about: '#about',
  service: '#service',
  certificates: '#about',
  experience: '#experience',
  project: '#project',
  contact: '#contact',
}

const NAV_LINK =
  'inline-flex items-center justify-center whitespace-nowrap rounded-pill px-[18px] py-2 font-body text-[15px] no-underline transition-colors duration-200 focus-visible:outline-white focus-visible:outline-offset-2 max-xl:px-[13px] max-xl:py-[7px] max-xl:text-[14px]'
const NAV_LINK_ACTIVE = 'bg-white font-semibold text-primary'
const NAV_LINK_IDLE = 'font-medium text-white hover:bg-white/15'
const MOBILE_LINK =
  'block rounded-xl border px-4 py-3 text-center font-label text-[16px] transition-colors duration-200 focus-visible:outline-white focus-visible:outline-offset-2'
const BAR = 'block h-0.5 w-full rounded-[2px] bg-white transition-[transform,opacity] duration-200 motion-reduce:transition-none'

const SECTION_IDS = ['home', 'about', 'service', 'certificates', 'experience', 'project', 'contact']

function Navbar() {
  const { sections } = useContent()
  const navItems = sections.navbar?.items ?? []
  const brandFirst = sections.navbar?.brand_first ?? ''
  const brandLast = sections.navbar?.brand_last ?? ''
  // Sections with their own nav item highlight it; others use the map.
  const hrefsRef = useRef(new Set())
  hrefsRef.current = new Set(navItems.map((item) => item.href))
  const [activeHref, setActiveHref] = useState('#home')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    // Keep track of observed entries
    const entriesMap = new Map()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entriesMap.set(entry.target.id, entry)
        })

        // Pick intersecting entries
        const intersecting = Array.from(entriesMap.values()).filter((e) => e.isIntersecting)

        if (intersecting.length > 0) {
          // Sort by proximity to top of the viewport
          intersecting.sort(
            (a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top)
          )
          const activeId = intersecting[0].target.id
          const ownHref = `#${activeId}`
          if (hrefsRef.current.has(ownHref)) setActiveHref(ownHref)
          else if (SECTION_NAV_MAP[activeId]) setActiveHref(SECTION_NAV_MAP[activeId])
        }
      },
      {
        root: null,
        rootMargin: '-20% 0px -50% 0px',
        threshold: [0, 0.2, 0.5],
      }
    )

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    // Reset to #home when scrolled to top
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveHref('#home')
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Close the mobile dropdown on Escape, and whenever the viewport grows past
  // the mobile breakpoint, so it can never linger over the desktop navbar.
  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    const handleQueryChange = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    desktopQuery.addEventListener('change', handleQueryChange)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      desktopQuery.removeEventListener('change', handleQueryChange)
    }
  }, [menuOpen])

  const handleNavClick = (href) => {
    setActiveHref(href)
    setMenuOpen(false)
  }

  // Split navItems: first 3 on the left, last 3 on the right
  const leftItems = navItems.slice(0, 3)
  const rightItems = navItems.slice(3)

  return (
    <header className="pointer-events-none sticky top-4 z-100 flex w-full justify-center max-md:top-0">
      <div className="pointer-events-auto relative w-[85%] max-w-content max-xl:w-[92%] max-md:w-full">
        <nav className="pointer-events-auto flex h-14 w-full items-center justify-between rounded-pill bg-primary px-2 shadow-[0_8px_28px_rgba(122,34,48,0.28)] max-md:h-[88px] max-md:rounded-none max-md:px-5 max-md:shadow-none" aria-label="Main">
          {/* Left items: Home, About, Service */}
          <ul className="m-0 flex flex-1 list-none items-center gap-1 p-0 max-md:hidden">
            {leftItems.map((item) => {
              const isActive = activeHref === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`${NAV_LINK} ${isActive ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleNavClick(item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Center brand: Azzam [AAF Logo Badge] Firdaus */}
          <a
            href="#home"
            className="flex shrink-0 items-center gap-2 rounded-pill px-2.5 py-1 text-white no-underline transition-opacity duration-200 hover:opacity-90 focus-visible:outline-white focus-visible:outline-offset-2 max-xl:gap-1.5 max-xl:px-2 max-md:gap-3 max-md:px-0"
            aria-label={`${brandFirst} ${brandLast}`}
            onClick={() => handleNavClick('#home')}
          >
            <span className="font-body text-[16px] font-medium tracking-[0.01em] text-white max-xl:text-[15px] max-md:order-2 max-md:text-[21px] max-md:font-bold">{brandFirst}</span>

            {/* AAF mark from Figma ("azzam ge", node 60:1206) */}
            <img src={logo} alt="" aria-hidden="true" className="inline-flex size-[34px] shrink-0 items-center justify-center rounded-full bg-white max-xl:size-[30px] max-md:order-1 max-md:size-[52px]" width="50" height="50" />

            <span className="font-body text-[16px] font-medium tracking-[0.01em] text-white max-xl:text-[15px] max-md:hidden">{brandLast}</span>
          </a>

          {/* Right items: Project, Experience, Contact */}
          <ul className="m-0 flex flex-1 list-none items-center gap-1 p-0 max-md:hidden justify-end">
            {rightItems.map((item) => {
              const isActive = activeHref === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`${NAV_LINK} ${isActive ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleNavClick(item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Mobile only: hamburger toggle for the dropdown below */}
          <button
            type="button"
            className="group hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors duration-200 hover:bg-white/15 focus-visible:outline-white focus-visible:outline-offset-2 max-md:inline-flex"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="flex h-3.5 w-5 flex-col justify-between" aria-hidden="true">
              <span className={`${BAR} group-aria-expanded:translate-y-1.5 group-aria-expanded:rotate-45`} />
              <span className={`${BAR} group-aria-expanded:opacity-0`} />
              <span className={`${BAR} group-aria-expanded:-translate-y-1.5 group-aria-expanded:-rotate-45`} />
            </span>
          </button>
        </nav>

        {/* Mobile only: full-width dropdown. Always in the DOM (hidden while
            closed) so aria-controls always resolves to a real element. */}
        <div id="mobile-nav-menu" className="pointer-events-auto absolute top-full right-0 left-0 max-h-[calc(100vh-88px)] animate-menu-in overflow-y-auto bg-primary px-5 pt-1 pb-6 shadow-[0_14px_34px_rgba(122,34,48,0.3)] motion-reduce:animate-none md:hidden" hidden={!menuOpen}>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {navItems.map((item) => {
              const isActive = activeHref === item.href
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`${MOBILE_LINK} ${isActive ? 'border-white bg-white font-semibold text-primary' : 'border-white/30 font-normal text-white hover:bg-white/10'}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleNavClick(item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </header>
  )
}

export default Navbar
