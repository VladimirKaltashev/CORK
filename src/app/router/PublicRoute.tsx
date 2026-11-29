import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import { loginDestination, ROUTES } from '@/shared/constants/routes'

export function PublicRoute() {
  const token = useAuthStore((s) => s.token)
  const { state } = useLocation()
  const afterLogin = loginDestination(state?.returnTo, ROUTES.HOME)
  return token ? <Navigate to={afterLogin} replace /> : <Outlet />
}
