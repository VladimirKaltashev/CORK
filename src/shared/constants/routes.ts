export const ROUTES = {
  HOME: '/',
  FEED: '/feed',
  MY_CLAIMS: '/me',
  LOGIN: '/login',
  REGISTER: '/register',
  MY_PROFILE: '/profile/me',
  EDIT_MY_PROFILE: '/profile/me/edit',
  PROFILE: '/profile/:id',
  ADMIN: '/admin',
  SEARCH: '/search',
  FRIENDS: '/friends',
  CHALLENGES: '/challenges',
  CHALLENGE_DETAIL: '/challenges/:id',
  LEADERBOARD: '/leaderboard',
  SETTINGS: '/settings',
  NOT_FOUND: '*',
} as const

export function loginDestination(returnTo: unknown, fallback: string) {
  return returnTo === ROUTES.FRIENDS || returnTo === '/feed?source=friends' ? returnTo : fallback
}
