import { Link } from 'react-router-dom'
import { ROUTES } from '@/shared/constants/routes'

export function NotFoundPage() {
  return (
    <div className="world-not-found flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="cork-head text-6xl">404</h1>
      <p className="cork-desc text-lg">Страница не найдена</p>
      <Link
        to={ROUTES.HOME}
        className="cork-btn cork-btn-primary"
      >
        На главную
      </Link>
    </div>
  )
}
