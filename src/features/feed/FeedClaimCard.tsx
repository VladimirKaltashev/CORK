import { useState } from 'react'
import type { ReactionKind } from '@/entities/reactions'
import { Link } from 'react-router-dom'
import { claimMetaFromAchievementMeta, ClaimBadge } from '@/entities/claims'
import { useReactionsStore } from '@/entities/reactions'
import { CommentSection } from '@/features/comments'
import { ReactionBar, VerdictAvatar } from '@/features/reactions'
import { formatAchievementDate } from '@/shared/lib/achievementDate'
import type { AchievementCategory, ProofType } from '@/shared/types'

export interface FeedClaimCardItem {
  id: string
  userId: string
  userName: string
  userAvatar: string | null
  category: AchievementCategory
  title: string
  description: string
  year: number
  eventDate: string | null
  proofType: ProofType
  proofValue?: string
  meta: Record<string, unknown>
  createdAt: string
}

interface FeedClaimCardProps {
  item: FeedClaimCardItem
  canVote: boolean
}

const CATEGORY_LABEL: Record<AchievementCategory, string> = {
  olympiad: 'олимпиада',
  academic: 'учёба',
  it: 'IT',
  creative: 'творчество',
  sport: 'спорт',
  movies: 'кино',
  games: 'игры',
  other: 'другое',
}

function shouldShowDescription(title: string, description: string): boolean {
  if (!description || description.trim().length === 0) return false
  const normalizedTitle = title.trim().toLowerCase()
  const normalizedDescription = description.trim().toLowerCase()
  if (normalizedDescription === normalizedTitle || normalizedDescription.length < 5) return false
  return !normalizedTitle.includes(normalizedDescription) && !normalizedDescription.includes(normalizedTitle)
}

function getDisplayHandle(name: string): string {
  const firstName = name.trim().split(/\s+/)[0] || 'user'
  return `@${firstName}`
}

export function FeedClaimCard({ item, canVote }: FeedClaimCardProps) {
  const [gesture, setGesture] = useState<{ kind: ReactionKind | null; sequence: number }>()
  const optimisticVerdict = useReactionsStore((state) => state.byAchievement[item.id])
  const confirmedVerdict = useReactionsStore((state) => state.confirmedByAchievement[item.id])
  const claimMeta = claimMetaFromAchievementMeta(item.meta)
  const avatarCrowns = confirmedVerdict?.crowns ?? 0
  const avatarClowns = confirmedVerdict?.clowns ?? 0

  return (
    <article className="cork-card cork-feed-card" data-layout="verdict-meter">
      <div className="cork-feed-card__content">
        <div className="cork-feed-card__meta">
          <Link to={`/profile/${item.userId}`} className="cork-feed-card__name">{item.userName}</Link>
          <span className="cork-feed-card__handle">{getDisplayHandle(item.userName)}</span>
          <span>{CATEGORY_LABEL[item.category]}</span>
          <span>{formatAchievementDate(item.eventDate, item.year)}</span>
        </div>

        <ClaimBadge
          feed
          type={claimMeta.claimType!}
          subjectName={claimMeta.subjectName}
          thread={claimMeta.thread}
          className="cork-feed-card__claim-meta"
        />

        <h2 className="cork-feed-card__title">{item.title}</h2>
        {shouldShowDescription(item.title, item.description) && (
          <p className="cork-feed-card__description">{item.description}</p>
        )}

        {item.proofType === 'url' && item.proofValue && (
          <a href={item.proofValue} target="_blank" rel="noopener noreferrer" className="cork-feed-card__proof">
            Открыть доказательство
          </a>
        )}
        {item.proofType === 'photo' && item.proofValue && (
          <a href={item.proofValue} target="_blank" rel="noopener noreferrer" className="cork-feed-card__proof">
            Открыть фото
          </a>
        )}
      </div>

      <Link to={`/profile/${item.userId}`} className="cork-feed-card__avatar" aria-label={`Профиль ${item.userName}`}>
        <VerdictAvatar gesture={gesture} avatar={item.userAvatar} name={item.userName} crowns={avatarCrowns} clowns={avatarClowns} />
      </Link>

      <ReactionBar
        achievementId={item.id}
        disabled={!canVote}
        onVote={(kind) => setGesture((last) => ({ kind, sequence: (last?.sequence ?? 0) + 1 }))}
        className="cork-feed-card__reactions"
      />

      <CommentSection
        achievementId={item.id}
        currentUserReaction={optimisticVerdict?.myKind ?? null}
        surface="feed-card"
      />
    </article>
  )
}
