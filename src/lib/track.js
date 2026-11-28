// FR-30: contact-click tracking without third-party analytics. Links mark
// themselves with data-track="<channel>"; one listener sends a beacon.
// No cookie, no IP and no personal data is stored.
export function track(channel) {
  try {
    const body = JSON.stringify({ channel })
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
    } else {
      fetch('/api/track', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true })
    }
  } catch {
    // Tracking must never break a click.
  }
}

export function installClickTracking() {
  const onClick = (event) => {
    const link = event.target.closest?.('[data-track]')
    if (link) track(link.dataset.track)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
