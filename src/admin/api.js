// Small fetch wrapper for the admin API: sends the session cookie and the
// CSRF token (FR-31) and turns error responses into exceptions.
let csrfToken = null
export const setCsrfToken = (token) => {
  csrfToken = token
}

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export async function api(method, path, body) {
  const headers = {}
  let payload
  if (body instanceof FormData) payload = body
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken

  const response = await fetch(path, { method, headers, body: payload, credentials: 'same-origin' })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(response.status, data.error || `Request gagal (${response.status})`, data.details)
  return data
}

export const describeError = (error) =>
  [error.message, ...(error.details || []).map((d) => (d.path ? `${d.path}: ${d.message}` : d.message))].join('\n')
