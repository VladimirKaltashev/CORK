import { useReactionsStore, REACTION_COST } from '@/entities/reactions'
import type { ReactionKind } from '@/entities/reactions'
import { VerdictHeadpiece } from './VerdictHeadpiece'

interface ReactionBarProps {
  achievementId: string
  disabled?: boolean
  isOwner?: boolean
  ownerMessage?: string
  onVote?: (kind: ReactionKind | null) => void
  className?: string
}

export function ReactionBar({
  achievementId,
  disabled = false,
  isOwner = false,
  ownerMessage = 'Вы не можете голосовать за своё. Арена решит исход.',
  onVote,
  className = '',
}: ReactionBarProps) {
  const agg = useReactionsStore((s) => s.byAchievement[achievementId])
  const pending = useReactionsStore((s) => s.pending.has(achievementId))
  const budgetRemaining = useReactionsStore((s) => s.budgetRemaining)
  const toggle = useReactionsStore((s) => s.toggle)

  const crowns = agg?.crowns ?? 0
  const clowns = agg?.clowns ?? 0
  const myKind = agg?.myKind ?? null

  const handleClick = (kind: ReactionKind) => {
    if (disabled || pending || isOwner) return
    if (myKind !== kind && budgetRemaining < REACTION_COST[kind]) return
    onVote?.(myKind === kind ? null : kind)
    void toggle(achievementId, kind)
  }

  const total = crowns + clowns
  const kingPct = total === 0 ? 50 : (crowns / total) * 100
  const clownPct = total === 0 ? 50 : (clowns / total) * 100
  const verdictLabel = getVerdictLabel(crowns, clowns, kingPct, clownPct)
  const rootClassName = [
    'cork-reaction-control',
    'cork-reaction-control--feed-meter',
    pending ? 'is-pending' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className={rootClassName} aria-busy={pending}>
      <div className="cork-feed-meter__meta" aria-hidden="true">
        <strong><VerdictHeadpiece kind="crown" /> Корона · {crowns}</strong>
        <span>{total} голосов</span>
        <strong><VerdictHeadpiece kind="clown" /> Колпак · {clowns}</strong>
      </div>
      <div className="cork-feed-meter__row" data-readonly={isOwner || undefined}>
        {!isOwner && <ReactionButton
          count={crowns}
          active={myKind === 'crown'}
          cost={1}
          disabled={disabled || pending}
          onClick={() => handleClick('crown')}
          kind="crown"
        />}
        {total === 0 ? (
          <div className="cork-feed-meter__track feed-meter-empty" role="img" aria-label={verdictLabel}>Нет голосов</div>
        ) : <div className="cork-feed-meter__track" role="img" aria-label={verdictLabel}>
          <span className="cork-feed-meter__king" style={{ width: `${kingPct}%` }}>
            <b>{Math.round(kingPct)}%</b>
          </span>
          <span className="cork-feed-meter__clown" style={{ width: `${clownPct}%` }}>
            <b>{Math.round(clownPct)}%</b>
          </span>
        </div>}
        {!isOwner && <ReactionButton
          count={clowns}
          active={myKind === 'clown'}
          cost={2}
          disabled={disabled || pending}
          onClick={() => handleClick('clown')}
          kind="clown"
        />}
      </div>
      {isOwner && <div className="cork-reaction-control__hint"><strong>Это ваша заявка</strong> <span>{ownerMessage}</span></div>}
      {disabled && !isOwner && <span className="cork-reaction-control__hint">Войдите, чтобы голосовать</span>}
    </div>
  )
}

function getVerdictLabel(crowns: number, clowns: number, kingPct: number, clownPct: number): string {
  if (crowns + clowns === 0) return 'Нет голосов'
  if (crowns === clowns) return 'Ровно 50/50'
  if (crowns > clowns) return `Корона ведёт ${Math.round(kingPct)}%`
  return `Клоун ведёт ${Math.round(clownPct)}%`
}

interface ReactionButtonProps {
  count: number
  active: boolean
  cost: number
  disabled: boolean
  onClick: () => void
  kind: ReactionKind
}

function ReactionButton({ count, active, cost, disabled, onClick, kind }: ReactionButtonProps) {
  const label = kind === 'crown' ? 'Корона' : 'Колпак'

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`cork-reaction-button cork-reaction-button--${kind} ${active ? 'is-active' : ''} is-icon-only`}
      title={active ? `Снять реакцию «${label}»` : `${label}: стоит ${cost} ${cost === 1 ? 'голос' : 'голоса'}`}
      aria-label={`${label}, ${count}. ${active ? 'Реакция выбрана' : 'Поставить реакцию'}`}
      aria-pressed={active}
    >
      <VerdictHeadpiece kind={kind} />
    </button>
  )
}
