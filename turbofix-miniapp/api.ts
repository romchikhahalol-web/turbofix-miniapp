/**
 * Centralised API client.
 *
 * LOCAL DEV:  VITE_API_URL is empty → requests go to '' (same origin)
 *             Vite dev server proxies /api/* → Express on :4000
 *
 * PRODUCTION: VITE_API_URL=https://api.yourdomain.com
 *             Requests go to https://api.yourdomain.com/api/...
 *
 * This means component code never has a hardcoded URL — just:
 *   import { apiPost } from '@/lib/api'
 *   await apiPost('/bookings', payload)
 */

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const url = `${BASE}/api${path}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    let message = `Server error (${res.status})`
    try {
      const json = await res.json()
      if (json?.error) message = json.error
    } catch {
      // non-JSON body — keep default message
    }
    throw new ApiError(res.status, message)
  }

  return res.json() as Promise<T>
}
