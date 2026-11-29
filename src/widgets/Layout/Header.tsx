import { useEffect, useRef, useState } from 'react'
import { THEME_REGISTRY, useThemeStore } from '@/entities/theme'
import { FeedNavigation } from './FeedNavigation'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import { useProfileStore } from '@/entities/profile'
import { useOnboardingStore } from '@/features/onboarding'
import { useCreateClaimDialog } from '@/features/claims/createDialog'
import { useFriendsStore } from '@/entities/friends'
import { showToast } from '@/shared/lib/toast'

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase() || '?'
}

export function Header() {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { token, user, logout } = useAuthStore()
  const theme = useThemeStore(s => s.theme)
  const setTheme = useThemeStore(s => s.setTheme)
  const navigate = useNavigate()
  const { loadProfile, getProfile } = useProfileStore()
  const startOnboarding = useOnboardingStore((s) => s.start)
  const openCreateDialog = useCreateClaimDialog((s) => s.open)
  const pendingCount = useFriendsStore((s) => s.pendingIncomingCount())
  const profile = user ? getProfile(user.id) : undefined
  const avatar = profile?.avatar ?? null
  const name = user?.name ?? ''

  const loadFriendships = useFriendsStore((s) => s.loadFriendships)

  useEffect(() => {
    if (token && user) {
      loadProfile(user.id)
      loadFriendships(user.id)
    }
  }, [token, user?.id, loadProfile, loadFriendships]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dropdownOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdownOpen])

  const handleLogout = () => {
    logout()
    showToast('success', 'Вы вышли из системы')
    navigate('/login')
    setDropdownOpen(false)
  }

  return (
    <>
    <header className="cork-header">
      <div className="cork-header__inner">
        {/* Brand */}
        <NavLink to="/feed" className="cork-header__brand">
          <i className="feed-brand-mark" aria-hidden="true" />
          <span>CORK</span>
        </NavLink>

        {/* Desktop nav — center */}
        <FeedNavigation signedIn={Boolean(token)} />

        {/* Desktop actions — right */}
        <div className="cork-header__actions">
          <label className="world-picker">
            <i aria-hidden="true" />
            <select aria-label="Оформление" value={theme} onChange={event => {
              const choice = THEME_REGISTRY.find(option => option.id === event.target.value)
              if (choice) setTheme(choice.id)
            }}>
              {THEME_REGISTRY.map(world => <option key={world.id} value={world.id}>{world.name}</option>)}
            </select>
          </label>
          {/* Search */}
          {token && <button
            type="button"
            onClick={() => navigate('/search')}
            className="cork-icon-btn"
            aria-label="Поиск"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="feed-action-label">Поиск</span>
          </button>}

          {/* Create + */}
          {token && (
            <button
              type="button"
              onClick={openCreateDialog}
              className="cork-create-btn"
              aria-label="Новая заявка"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="feed-action-label">Заявка</span>
            </button>
          )}

          {token ? (
            <div ref={dropdownRef} className="relative" onKeyDown={(event) => {
              if (event.key === 'Escape' && dropdownOpen) {
                setDropdownOpen(false)
                dropdownRef.current?.querySelector('button')?.focus()
              }
            }}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="cork-avatar relative"
                aria-expanded={dropdownOpen}
                aria-label="Меню профиля"
              >
                {avatar ? (
                  <img src={avatar} alt={name} className="w-full h-full object-cover" style={{ borderRadius: 'var(--cork-radius-pill)' }} />
                ) : (
                  getInitials(name)
                )}
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold" style={{ background: 'var(--cork-clown)', color: '#fff' }}>
                    {pendingCount}
                  </span>
                )}
              </button>

              {dropdownOpen && (
                <div className="dropdown">
                  <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--cork-border-light)' }}>
                    <p className="text-xs font-medium truncate" style={{ color: 'var(--cork-text)' }}>{name}</p>
                  </div>
                  <NavLink to="/me" onClick={() => setDropdownOpen(false)}>Мои заявки</NavLink>
                  <NavLink to="/profile/me" onClick={() => setDropdownOpen(false)}>Мой профиль</NavLink>
                  <NavLink to="/friends" onClick={() => setDropdownOpen(false)}>
                    Друзья
                    {pendingCount > 0 && (
                      <span className="ml-1.5 inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: 'var(--cork-clown)', color: '#fff' }}>
                        {pendingCount}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to="/settings" onClick={() => setDropdownOpen(false)}>Настройки</NavLink>
                  {token && user?.role === 'admin' && (
                    <NavLink to="/admin" onClick={() => setDropdownOpen(false)}>Модерация</NavLink>
                  )}
                  {user && (
                    <button type="button" onClick={() => {
                      setDropdownOpen(false)
                      startOnboarding(user.id)
                    }}>Как играть</button>
                  )}
                  <div className="separator" />
                  <button type="button" onClick={handleLogout} className="danger">Выйти</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className="cork-nav-link">Войти</NavLink>
              <NavLink to="/register" className="cork-btn-primary" style={{ padding: '8px 14px', fontSize: '12px' }}>Регистрация</NavLink>
            </div>
          )}
        </div>

      </div>
    </header>
    <FeedNavigation mobile signedIn={Boolean(token)} />
    </>
  )
}
