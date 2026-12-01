import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ReactionBar } from './ReactionBar'

const mockToggle = vi.fn()
const mockState = {
  byAchievement: {} as Record<string, { crowns: number; clowns: number; myKind: string | null }>,
  pending: new Set<string>(),
  budgetRemaining: 10,
  toggle: mockToggle,
}

vi.mock('@/entities/reactions', () => ({
  useReactionsStore: (selector: (state: typeof mockState) => typeof mockState) => selector(mockState),
  REACTION_COST: { crown: 1, clown: 2 },
}))

vi.mock('@/shared/ui', () => ({
  CrownMarkIcon: () => <span>Crown</span>,
  ClownHatIcon: () => <span>Clown</span>,
}))

describe('ReactionBar', () => {
  beforeEach(() => {
    mockState.byAchievement = {}
    mockState.pending = new Set()
    mockState.budgetRemaining = 10
    mockToggle.mockClear()
  })

  it('renders with zero counts', () => {
    render(<ReactionBar achievementId="a1" />)
    expect(screen.getByRole('button', { name: /Корона, 0/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Колпак, 0/ })).toBeInTheDocument()
  })

  it('shows percentages on the feed meter only after someone votes', () => {
    const { rerender } = render(<ReactionBar achievementId="a1" />)
    expect(screen.getByText('Нет голосов')).toBeInTheDocument()
    expect(screen.queryByText('50%')).not.toBeInTheDocument()

    mockState.byAchievement.a1 = { crowns: 1, clowns: 1, myKind: null }
    rerender(<ReactionBar achievementId="a1" />)
    expect(screen.getAllByText('50%')).toHaveLength(2)
  })

  it('renders active crown', () => {
    mockState.byAchievement = { a1: { crowns: 5, clowns: 1, myKind: 'crown' } }
    render(<ReactionBar achievementId="a1" />)
    expect(screen.getByRole('button', { name: /Корона, 5/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Король арены · 83%' })).toBeInTheDocument()
  })

  it('renders active clown', () => {
    mockState.byAchievement = { a1: { crowns: 2, clowns: 3, myKind: 'clown' } }
    render(<ReactionBar achievementId="a1" />)
    expect(screen.getByRole('button', { name: /Колпак, 3/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Корона пала · 60%' })).toBeInTheDocument()
  })

  it('calls toggle on crown click', () => {
    render(<ReactionBar achievementId="a1" />)
    const buttons = screen.getAllByRole('button')
    buttons[0].click()
    expect(mockToggle).toHaveBeenCalledWith('a1', 'crown')
  })

  it('signals the avatar for a new vote, a switch and a withdrawal', () => {
    const onVote = vi.fn()
    const { rerender } = render(<ReactionBar achievementId="a1" onVote={onVote} />)
    screen.getByRole('button', { name: /Корона/ }).click()
    mockState.byAchievement.a1 = { crowns: 1, clowns: 0, myKind: 'crown' }
    rerender(<ReactionBar achievementId="a1" onVote={onVote} />)
    screen.getByRole('button', { name: /Колпак/ }).click()
    screen.getByRole('button', { name: /Корона/ }).click()
    expect(onVote.mock.calls).toEqual([['crown'], ['clown'], [null]])
  })

  it('does not toggle when disabled', () => {
    render(<ReactionBar achievementId="a1" disabled />)
    const buttons = screen.getAllByRole('button')
    buttons[0].click()
    expect(mockToggle).not.toHaveBeenCalled()
  })

  it('sends a crown-to-hat switch with one visible vote left', () => {
    mockState.budgetRemaining = 1
    mockState.byAchievement.a1 = { crowns: 1, clowns: 0, myKind: 'crown' }
    render(<ReactionBar achievementId="a1" />)
    screen.getByRole('button', { name: /Колпак/ }).click()
    expect(mockToggle).toHaveBeenCalledWith('a1', 'clown')
  })

  it('renders owner message instead of reaction buttons for own claim', () => {
    render(<ReactionBar achievementId="a1" isOwner />)
    expect(screen.getByText('Это ваша заявка')).toBeInTheDocument()
    expect(screen.getByText('Вы не можете голосовать за своё. Арена решит исход.')).toBeInTheDocument()
    expect(screen.queryByTestId('crown-icon')).not.toBeInTheDocument()
  })

  it('renders balanced verdict copy when votes are equal', () => {
    mockState.byAchievement = { a1: { crowns: 2, clowns: 2, myKind: null } }
    render(<ReactionBar achievementId="a1" />)
    expect(screen.getByRole('img', { name: 'Шаткая корона · 50/50' })).toBeInTheDocument()
  })
})
