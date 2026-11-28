import { createContext, useContext } from 'react'

/**
 * Site content comes from Postgres. In production Express injects it into
 * index.html as window.__CONTENT__ (FR-21), so the first render needs no
 * fetch. In dev (Vite on :5173) it is fetched from the API instead, with a
 * few retries because `npm run dev` opens Vite while the API is still
 * running migrate + seed.
 */
export async function loadContent() {
  if (window.__CONTENT__) return window.__CONTENT__
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch('/api/content')
      if (!response.ok) throw new Error(`GET /api/content failed: ${response.status}`)
      return await response.json()
    } catch (error) {
      if (attempt >= 10) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
}

const ContentContext = createContext(null)
export const ContentProvider = ContentContext.Provider

export function useContent() {
  const content = useContext(ContentContext)
  if (!content) throw new Error('useContent must be used inside <ContentProvider>')
  return content
}

/** "2022 - 2023", "2022 - Present", or "" for a draft without dates. */
export function formatYears(startDate, endDate, presentLabel) {
  const start = startDate?.slice(0, 4)
  if (!start) return ''
  const end = endDate ? endDate.slice(0, 4) : presentLabel
  return start === end ? start : `${start} - ${end}`
}
