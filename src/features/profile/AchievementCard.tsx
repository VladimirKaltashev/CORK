import { useEffect } from 'react'
import { useAuthStore } from '@/entities/auth'
import { useReactionsStore } from '@/entities/reactions'
import { useCommentsStore } from '@/entities/comments'
import { ReactionBar } from '@/features/reactions'
import { CommentSection } from '@/features/comments'
import { getEventDate, formatAchievementDate } from '@/shared/lib/achievementDate'
import { CategoryIcon, CheckIcon, HourglassIcon, CrossMarkIcon } from '@/shared/ui'
import { achievementToClaim, ClaimBadge, isClaimVisibleOnNormalSurface } from '@/entities/claims'
import type { Achievement, AchievementCategory, AchievementStatus } from '@/shared/types'

const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  olympiad: 'Олимпиады',
  academic: 'Успеваемость',
  it: 'IT',
  creative: 'Творчество',
  sport: 'Спорт',
  movies: 'Фильмы',
  games: 'Игры',
  other: 'Интересное',
}

function StatusBadge({ status }: { status: AchievementStatus }) {
  if (status === 'verified') {
    return (
      <CheckIcon
        className="ml-auto w-5 h-5"
        style={{ color: 'var(--cork-success)' }}
        aria-label="Подтверждено"
      />
    )
  }
  if (status === 'pending') {
    return (
      <HourglassIcon
        className="ml-auto w-5 h-5"
        style={{ color: 'var(--cork-text-mute)' }}
        aria-label="Пруф на проверке"
      />
    )
  }
  return (
    <CrossMarkIcon
      className="ml-auto w-5 h-5"
      style={{ color: 'var(--cork-clown)' }}
      aria-label="Отклонено"
    />
  )
}

interface AchievementCardProps {
  achievement: Achievement
  showModerationStatus?: boolean
}

export function AchievementCard({
  achievement,
  showModerationStatus = true,
}: AchievementCardProps) {
  const { user } = useAuthStore()
  const reactionByAchievement = useReactionsStore((s) => s.byAchievement)
  const claim = achievementToClaim(achievement)
  const isLiveClaim = isClaimVisibleOnNormalSurface(achievement.status)

  useEffect(() => {
    if (isLiveClaim) {
      useCommentsStore.getState().loadCounts([achievement.id])
    }
  }, [achievement.id, isLiveClaim])

  const proofHref =
    achievement.proofType !== 'none' && achievement.proofValue
      ? achievement.proofValue
      : undefined
  const isOwner = achievement.userId === user?.id

  const descTruncated =
    achievement.description.length > 100
      ? achievement.description.slice(0, 100) + '…'
      : achievement.description

  return (
    <div className="cork-card" style={{ padding: '12px' }}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5" style={{ color: 'var(--cork-text-dim)' }}>
          <CategoryIcon category={achievement.category} className="w-7 h-7" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1 mb-1">
            <span className="text-xs font-semibold" style={{ color: 'var(--cork-text-dim)' }}>{CATEGORY_LABELS[achievement.category]}</span>
            <span className="text-xs" style={{ color: 'var(--cork-text-mute)' }}>{formatAchievementDate(getEventDate(achievement.meta), achievement.year)}</span>
            {showModerationStatus && achievement.status === 'pending' && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: 'var(--cork-surface-3)', color: 'var(--cork-text-mute)' }}>Пруф на проверке</span>
            )}
            {showModerationStatus && <StatusBadge status={achievement.status} />}
          </div>
          <ClaimBadge feed type={claim.type} subjectName={claim.subjectName} thread={claim.thread} className="mb-1" />
          <p className="font-semibold m-0" style={{ color: 'var(--cork-text)' }}>{achievement.title}</p>
          {descTruncated && (
            <p className="text-sm mt-0.5 m-0" style={{ color: 'var(--cork-text-dim)' }}>{descTruncated}</p>
          )}
          {achievement.status === 'rejected' && achievement.rejectionReason && (
            <p className="text-xs mt-1 m-0" style={{ color: 'var(--cork-clown)' }}>Причина: {achievement.rejectionReason}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {proofHref && (
              <a
                href={proofHref}
                target="_blank"
                rel="noopener noreferrer"
                className="cork-link text-xs"
              >
                Открыть доказательство
              </a>
            )}
            {isLiveClaim && (
              <div className="w-full min-w-0">
                <ReactionBar achievementId={achievement.id} disabled={!user} isOwner={isOwner} />
              </div>
            )}
          </div>

          {/* Comments */}
          {isLiveClaim && (
            <CommentSection
              achievementId={achievement.id}
              currentUserReaction={reactionByAchievement[achievement.id]?.myKind ?? null}
            />
          )}
        </div>
      </div>
    </div>
  )
}
