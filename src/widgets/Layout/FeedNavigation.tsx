import { NavLink } from 'react-router-dom'

const destinations = [
  { to: '/feed', label: 'Лента', icon: 'M3 4h18v6H3zM3 14h8v6H3zm12 0h6m-6 5h6' },
  { to: '/friends', label: 'Друзья', icon: 'M15 20v-2a5 5 0 0 0-10 0v2m9-15a4 4 0 0 1 0 7m3 2a5 5 0 0 1 4 5M13 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z' },
  { to: '/challenges', label: 'Челленджи', icon: 'm4 3 16 16m-3 2 4-4M20 3 4 19m-1-2 4 4M3 3l1 5 4-4Zm18 0-1 5-4-4Z' },
  { to: '/leaderboard', label: 'Рейтинг', icon: 'M3 20V11h5v9zm6 0V4h6v16zm7 0v-6h5v6z' },
]

export function FeedNavigation({ mobile = false, signedIn }: { mobile?: boolean; signedIn: boolean }) {
  const links = mobile
    ? [...destinations, { to: signedIn ? '/profile/me' : '/login', label: signedIn ? 'Профиль' : 'Войти', icon: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21c0-8 16-8 16 0' }]
    : destinations
  return (
    <nav className={mobile ? 'feed-bottom-nav' : 'feed-primary-nav'} aria-label="Основная навигация">
      {links.map(({ to, label, icon }) => (
        <NavLink key={to} to={to}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
