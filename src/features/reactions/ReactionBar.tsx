import { useReactionsStore, REACTION_COST } from '@/entities/reactions'
import type { ReactionKind } from '@/entities/reactions'
import { VerdictHeadpiece } from './VerdictHeadpiece'
import { getVerdictResult } from './verdictState'

interface ReactionBarProps {
  achievementId: string
  disabled?: boolean
  isOwner?: boolean
  onVote?: (kind: ReactionKind | null) => void
  className?: string
}

export function ReactionBar({
  achievementId,
  disabled = false,
  isOwner = false,
  onVote,
  className = '',
}: ReactionBarProps) {
  const agg = useReactionsStore((s) => s.byAchievement[achievementId])
  const pending = useReactionsStore((s) => s.pending.has(achievementId))
  const toggle = useReactionsStore((s) => s.toggle)

  const crowns = agg?.crowns ?? 0
  const clowns = agg?.clowns ?? 0
  const myKind = agg?.myKind ?? null

  const handleClick = (kind: ReactionKind) => {
    if (disabled || pending || isOwner) return
    onVote?.(myKind === kind ? null : kind)
    void toggle(achievementId, kind)
  }

  const total = crowns + clowns
  const { title, share, crownShare, crownPercent, clownPercent } = getVerdictResult(crowns, clowns)
  const verdictLabel = share ? `${title} · ${share}` : title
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
        <span>{share ? title : '0 голосов'}</span>
        <strong><VerdictHeadpiece kind="clown" /> Колпак · {clowns}</strong>
      </div>
      <div className="cork-feed-meter__row" data-readonly={isOwner || undefined}>
        {!isOwner && <ReactionButton
          count={crowns}
          active={myKind === 'crown'}
          cost={REACTION_COST.crown}
          disabled={disabled || pending}
          onClick={() => handleClick('crown')}
          kind="crown"
        />}
        {total === 0 ? (
          <div className="cork-feed-meter__track feed-meter-empty" role="img" aria-label={verdictLabel}>Нет голосов</div>
        ) : <div className="cork-feed-meter__track" role="img" aria-label={verdictLabel}>
          <span className="cork-feed-meter__king" style={{ width: `${crownShare}%` }}>
            <b>{crownPercent}</b>
          </span>
          <span className="cork-feed-meter__clown" style={{ width: `${100 - crownShare}%` }}>
            <b>{clownPercent}</b>
          </span>
        </div>}
        {!isOwner && <ReactionButton
          count={clowns}
          active={myKind === 'clown'}
          cost={REACTION_COST.clown}
          disabled={disabled || pending}
          onClick={() => handleClick('clown')}
          kind="clown"
        />}
      </div>
      {isOwner && <div className="cork-reaction-control__hint"><strong>Это ваша заявка</strong> <span>Вы не можете голосовать за своё. Арена решит исход.</span></div>}
      {disabled && !isOwner && <span className="cork-reaction-control__hint">Войдите, чтобы голосовать</span>}
    </div>
  )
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
