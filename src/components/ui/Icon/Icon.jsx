/**
 * Small inline icon set for the contact highlights, footer socials and
 * form controls. Paths are 24x24, filled with currentColor.
 *
 * TODO: swap for the exact Figma icon exports (vuesax/bold set) once
 * www.figma.com is reachable from the build environment.
 */
const PATHS = {
  star: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z',
  award:
    'M12 2l2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 18l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1zM8 18.5L6.5 22l2.5-.7 1.5 1.7 1-3.3zm8 0l-3.5 1.2 1 3.3 1.5-1.7 2.5.7z',
  shield:
    'M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5zm-1.2 13.2l5.6-5.6-1.4-1.4-4.2 4.2-2-2-1.4 1.4z',
  mail: 'M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm9 7.2L4.4 7H4v1.2l8 5.4 8-5.4V7h-.4z',
  send: 'M3 20.5l18.5-8.5L3 3.5l.1 6.6L15 12 3.1 13.9z',
  arrowUpRight: 'M7 17L17 7M9 7h8v8',
  link: 'M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1',
  close: 'M6 6l12 12M18 6L6 18',
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M6 4h4v16H6zm8 0h4v16h-4z',
  linkedin:
    'M4.5 3A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zm2.6 3.6a1.6 1.6 0 110 3.2 1.6 1.6 0 010-3.2zM5.7 10.9h2.8V18H5.7zm4.5 0h2.7v1c.4-.7 1.3-1.2 2.6-1.2 2.4 0 2.9 1.6 2.9 3.6V18h-2.8v-3.3c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9V18h-2.8z',
  github:
    'M12 2a10 10 0 00-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 015 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0012 2z',
  whatsapp:
    'M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.4 13.9c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7a11.6 11.6 0 01-4.6-4.1c-.6-.9-1-1.9-1-3 0-1 .5-1.6.8-1.9.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z',
}

const STROKED = new Set(['arrowUpRight', 'link', 'close'])

function Icon({ name, size = 24, className = '' }) {
  const d = PATHS[name]
  if (!d) return null
  const stroked = STROKED.has(name)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill={stroked ? 'none' : 'currentColor'}
      stroke={stroked ? 'currentColor' : 'none'}
      strokeWidth={stroked ? 2 : 0}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

export default Icon
