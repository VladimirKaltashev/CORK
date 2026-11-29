import { useEffect } from 'react'
import { useReactionsStore } from '@/entities/reactions'
import { useAuthStore } from '@/entities/auth'

export function BudgetWidget() {
  const userId = useAuthStore((state) => state.user?.id)
  const remaining = useReactionsStore((state) => state.budgetRemaining)
  const loaded = useReactionsStore((state) => state.budgetLoaded)
  const loadBudget = useReactionsStore((state) => state.loadBudget)

  useEffect(() => {
    if (userId) void loadBudget()
  }, [userId, loadBudget])

  if (!userId) return null

  return (
    <div className="feed-vote-budget">
      <div className="feed-budget-balance"><strong>{loaded ? remaining : '…'}</strong><span>/ 10 голосов</span></div>
      <div className="feed-budget-crystals" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <i key={i} data-filled={loaded && i < remaining} />)}
      </div>
      <small>Сброс в понедельник в 03:00 МСК</small>
    </div>
  )
}
