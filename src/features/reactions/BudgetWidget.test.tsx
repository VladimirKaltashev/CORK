import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BudgetWidget } from './BudgetWidget'

const mockAuthState: { user: { id: string } | null } = { user: { id: 'scout' } }
const mockReactionsState = { budgetRemaining: 7, budgetLoaded: true, loadBudget: vi.fn() }

vi.mock('@/entities/auth', () => ({
  useAuthStore: (selector: (state: typeof mockAuthState) => unknown) => selector(mockAuthState),
}))

vi.mock('@/entities/reactions', () => ({
  useReactionsStore: (selector: (state: typeof mockReactionsState) => unknown) => selector(mockReactionsState),
}))

describe('BudgetWidget', () => {
  beforeEach(() => {
    mockAuthState.user = { id: 'scout' }
    mockReactionsState.loadBudget.mockClear()
  })

  it('hides the budget for guests', () => {
    mockAuthState.user = null
    const { container } = render(<BudgetWidget />)
    expect(container.firstChild).toBeNull()
    expect(mockReactionsState.loadBudget).not.toHaveBeenCalled()
  })

  it('renders remaining votes and reloads the budget on entry to the feed', () => {
    render(<BudgetWidget />)
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByText('Сброс в понедельник в 03:00 МСК')).toBeInTheDocument()
    expect(mockReactionsState.loadBudget).toHaveBeenCalledOnce()
  })
})
