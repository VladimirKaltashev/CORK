import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { FeedClaimCard, type FeedClaimCardItem } from './FeedClaimCard'

const reactionState = {
  byAchievement: {
    claim1: { crowns: 8, clowns: 2, myKind: 'crown' as const },
  },
  confirmedByAchievement: {
    claim1: { crowns: 4, clowns: 4, myKind: null },
  },
}

vi.mock('@/entities/reactions', () => ({
  useReactionsStore: (selector: (state: typeof reactionState) => unknown) => selector(reactionState),
}))

vi.mock('@/entities/claims', () => ({
  claimMetaFromAchievementMeta: () => ({ claimType: 'achievement' }),
  ClaimBadge: () => <span>ClaimBadge</span>,
}))

vi.mock('@/features/comments', () => ({
  CommentSection: ({ surface }: { surface: string }) => <div data-testid="comments" data-surface={surface} />,
}))

vi.mock('@/features/reactions', () => ({
  ReactionBar: () => <div data-testid="reactions" />,
  VerdictAvatar: ({ crowns, clowns }: { crowns: number; clowns: number }) => (
    <div data-testid="avatar" data-crowns={crowns} data-clowns={clowns} />
  ),
}))

const item: FeedClaimCardItem = {
  id: 'claim1',
  userId: 'user1',
  userName: 'Саша Иванов',
  userAvatar: null,
  category: 'academic',
  title: 'Сдал диплом на отлично',
  description: 'Защитил сложный исследовательский проект перед комиссией.',
  year: 2026,
  eventDate: '2026-05-18',
  proofType: 'none',
  meta: {},
  createdAt: '2026-05-18T12:00:00Z',
}

describe('FeedClaimCard', () => {
  it('renders the verdict meter and arguments in every feed card', () => {
    const { container } = render(
      <MemoryRouter>
        <FeedClaimCard item={item} canVote />
      </MemoryRouter>,
    )

    expect(container.querySelector('article')).toHaveAttribute('data-layout', 'verdict-meter')
    expect(screen.getByTestId('reactions')).toBeInTheDocument()
    expect(screen.getByTestId('comments')).toHaveAttribute('data-surface', 'feed-card')
  })

  it('uses confirmed totals for avatar state while controls show the optimistic reaction', () => {
    render(
      <MemoryRouter>
        <FeedClaimCard item={item} canVote />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('avatar')).toHaveAttribute('data-crowns', '4')
    expect(screen.getByTestId('avatar')).toHaveAttribute('data-clowns', '4')
  })

  it('keeps author identity compact and uses the event date instead of relative age', () => {
    render(
      <MemoryRouter>
        <FeedClaimCard item={item} canVote />
      </MemoryRouter>,
    )

    expect(screen.getByText('Саша Иванов')).toBeInTheDocument()
    expect(screen.getByText('@Саша')).toBeInTheDocument()
    expect(screen.queryByText(/назад/)).not.toBeInTheDocument()
  })
})
