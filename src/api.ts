/**
 * Optional API client for the production game backend.
 * Telegram initData must be validated by the backend before trusting any user.
 * This frontend intentionally never reads or embeds a bot token or service-role key.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE) throw new Error('API_BASE_NOT_CONFIGURED')
  const initData = window.Telegram?.WebApp?.initData || ''
  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  if (initData) headers.set('Authorization', `tma ${initData}`)
  const response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers,
    credentials: 'omit',
  })
  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(`API_${response.status}: ${message.slice(0, 180)}`)
  }
  return response.json() as Promise<T>
}

export function isTelegramLaunch(): boolean {
  return Boolean(window.Telegram?.WebApp?.initData)
}
