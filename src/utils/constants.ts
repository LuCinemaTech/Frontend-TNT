export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8888'
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8888'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  GM_DASHBOARD: '/gm',
  PLAYER_DASHBOARD: '/player',
}
