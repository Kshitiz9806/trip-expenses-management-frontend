const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export class ApiError extends Error {
  constructor (status, detail) {
    super(detail || `Request failed with status ${status}`)
    this.status = status
    this.detail = detail
  }
}

/**
 * Thin fetch wrapper shared by every resource module in src/api/.
 * - Serializes JSON bodies automatically.
 * - Drops null/undefined query params instead of sending them as "undefined".
 * - Throws ApiError (status + backend-provided detail message) on non-2xx,
 *   so callers can catch one error type regardless of endpoint.
 */
export async function request (path, { method = 'GET', body, params } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value)
      }
    })
  }

  const response = await fetch(url, {
    method,
    headers:
      body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    throw new ApiError(response.status, data?.detail)
  }

  return data
}
