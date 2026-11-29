import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShineIcon } from '@/shared/ui/Icon'
import { challengeAwards, useChallengesStore, type ChallengeStats } from '@/entities/challenges'
import { useAuthStore } from '@/entities/auth'
import type { Challenge } from '@/shared/types'

function formatTimer(startsAt: string, endsAt: string, status: string): { label: string; urgent: boolean; icon: string } {
  const now = Date.now()
  const start = new Date(startsAt).getTime()
  const end = new Date(endsAt).getTime()

  if (status === 'active') {
    const diff = end - now
    if (diff <= 0) return { label: 'Плановый срок прошёл', urgent: false, icon: 'clock' }
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    return { label: `Осталось ${days}д ${hours}ч`, urgent: days < 2, icon: 'clock' }
  }

  if (status === 'scheduled') {
    const diff = start - now
    if (diff <= 0) return { label: 'Стартует скоро', urgent: false, icon: 'calendar' }
    const days = Math.floor(diff / 86400000)
    return { label: `Стартует через ${days}д`, urgent: false, icon: 'calendar' }
  }

  return { label: 'Итоги открыты', urgent: false, icon: 'done' }
}

function getStatusTag(status: string): { text: string; className: string } {
  switch (status) {
    case 'active': return { text: 'Активен', className: 'cork-tag--active' }
    case 'scheduled': return { text: 'Предстоит', className: 'cork-tag--upcoming' }
    case 'completed': return { text: 'Завершён', className: 'cork-tag--done' }
    case 'archived': return { text: 'В архиве', className: 'cork-tag--done' }
    default: return { text: status, className: '' }
  }
}

function getActionLabel(status: Challenge['status']): string {
  if (status === 'active') return 'Войти в арену'
  if (status === 'scheduled') return 'Открыть правила'
  return 'Смотреть итоги'
}

function ChallengeMeta({ challenge, stats }: { challenge: Challenge; stats: ChallengeStats }) {
  const timer = formatTimer(challenge.startsAt, challenge.endsAt, challenge.status)
  return (
    <div className="challenge-card__meta">
      <span className={timer.urgent ? 'is-urgent' : ''}>{timer.label}</span>
      <span>{stats.entries} заявок</span>
      <span>{stats.awards} наград</span>
      {challenge.status !== 'active' && (
        <span>
          {new Date(challenge.startsAt).toLocaleDateString('ru-RU')}
          {' — '}
          {new Date(challenge.endsAt).toLocaleDateString('ru-RU')}
        </span>
      )}
    </div>
  )
}

function ChallengeCard({ challenge, stats }: { challenge: Challenge; stats: ChallengeStats }) {
  const statusTag = getStatusTag(challenge.status)
  const awards = challenge.config.awards as string[] | undefined
  const start = new Date(challenge.startsAt)

  const [params] = useSearchParams()
  const listState = { challengeListSearch: params.toString() }

  return (
    <article className="challenge-card">
      <div className="challenge-card__top">
        <time className="world-date" dateTime={challenge.startsAt}>
          <b>{start.getDate()}</b>
          <small>{start.toLocaleDateString('ru-RU', { month: 'short' })}</small>
        </time>
        <div className="challenge-card__body">
          <div className="challenge-card__tags">
            <span className={`cork-tag ${statusTag.className}`}>{statusTag.text}</span>
            {awards?.map((award) => (
              <span key={award} className="cork-tag">{challengeAwards[award]?.label ?? award}</span>
            ))}
          </div>
          <h2 className="cork-title">
            <Link to={`/challenges/${challenge.id}`} state={listState}>{challenge.title}</Link>
          </h2>
          <p className="cork-desc">{challenge.description}</p>
        </div>
      </div>

      <div className="challenge-card__footer">
        <ChallengeMeta challenge={challenge} stats={stats} />
        <Link to={`/challenges/${challenge.id}`} state={listState} className="cork-btn cork-btn-primary">
          {getActionLabel(challenge.status)}
        </Link>
      </div>
    </article>
  )
}

function RankHubCard({ isLoggedIn }: { isLoggedIn: boolean }) {
  const rank = useChallengesStore((s) => s.expertTier)

  if (!isLoggedIn) {
    return (
      <div className="rank-card rank-card--compact">
        <div className="rank-card__top">
          <span className="rank-card__icon"><ShineIcon /></span>
          <div className="rank-card__body">
            <div className="rank-card__eyebrow">Ранг судьи</div>
            <div className="rank-card__title">Гость</div>
          </div>
        </div>
        <p className="rank-card__hint">Войдите, чтобы подавать заявки и копить ранг судьи.</p>
      </div>
    )
  }

  return (
    <div className="rank-card rank-card--compact">
      <div className="rank-card__top">
        <span className="rank-card__icon"><ShineIcon /></span>
        <div className="rank-card__body">
          <div className="rank-card__eyebrow">Ранг судьи</div>
          <div className="rank-card__title">{rank.displayTier}</div>
        </div>
        <div className="rank-card__score">
          <b>{rank.reactions}</b>
          <span>реакций</span>
        </div>
      </div>
      <div className="rank-meter" aria-label={`Прогресс ранга ${rank.progressPct}%`}>
        <span style={{ width: `${rank.progressPct}%` }} />
      </div>
      <div className="rank-card__foot">
        <span>{rank.isMaxTier ? 'макс. ранг' : `до ${rank.nextTier}: ${rank.remainingToNext}`}</span>
        <span>голос ×{rank.votePower}</span>
        <span>{rank.canPropose ? 'Предложения открыты' : 'Предложения с Silver'}</span>
      </div>
    </div>
  )
}

const TABS = ['Все', 'Активные', 'Предстоящие', 'Завершённые'] as const
type Tab = typeof TABS[number]

export function ChallengesPage() {
  const {
    activeChallenges,
    upcomingChallenges,
    completedChallenges,
    statsByChallenge,
    isLoading,
    error,
    loadChallenges,
    loadExpertTier,
  } = useChallengesStore()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    loadChallenges()
  }, [loadChallenges])

  useEffect(() => {
    if (user?.id) loadExpertTier(user.id)
  }, [user?.id, loadExpertTier])

  const [params, setParams] = useSearchParams()
  const statuses = ['all', 'active', 'scheduled', 'completed'] as const
  const activeTab: Tab = TABS[statuses.findIndex(status => status === params.get('status'))] ?? 'Все'
  const setActiveTab = (tab: Tab) => setParams(previous => {
    const next = new URLSearchParams(previous)
    if (tab === 'Все') next.delete('status')
    else next.set('status', statuses[TABS.indexOf(tab)])
    return next
  })

  const visible = useMemo(() => {
    switch (activeTab) {
      case 'Активные': return activeChallenges
      case 'Предстоящие': return upcomingChallenges
      case 'Завершённые': return completedChallenges
      default: return [...activeChallenges, ...upcomingChallenges, ...completedChallenges]
    }
  }, [activeTab, activeChallenges, upcomingChallenges, completedChallenges])

  const getStats = (challengeId: string): ChallengeStats =>
    statsByChallenge[challengeId] ?? { entries: 0, awards: 0 }

  return (
    <div className="cork-page">
      <div className="cork-shell">
        <div className="cork-main">
          <div className="challenge-hub-head">
            <div>
              <h1 className="cork-head" style={{ marginBottom: 6 }}>Челленджи</h1>
              <p>
                Выбери челлендж, прочитай правила и подай заявку до окончания голосования.
              </p>
            </div>
            <RankHubCard isLoggedIn={!!user} />
          </div>

          <div className="challenge-toolbar">
            <div className="cork-tabs">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  className={`cork-tab${activeTab === tab ? ' active' : ''}`}
                  aria-pressed={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

          </div>

          {isLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="cork-card" style={{ height: 140 }}>
                  <div className="cork-skeleton" style={{ width: '60%', height: 20, marginBottom: 12 }} />
                  <div className="cork-skeleton" style={{ width: '40%', height: 14, marginBottom: 8 }} />
                  <div className="cork-skeleton" style={{ width: '80%', height: 14 }} />
                </div>
              ))}
            </div>
          )}

          {error && !isLoading && (
            <div className="cork-empty">

              {error}
              <br />
              <button className="cork-btn" style={{ marginTop: 12 }} onClick={loadChallenges}>Повторить</button>
            </div>
          )}

          {!isLoading && !error && visible.length === 0 && (
            <div className="cork-empty">

              Нет челленджей
            </div>
          )}

          {!isLoading && !error && visible.length > 0 && (
            <>
              {activeTab === 'Все' ? (
                <>
                  {activeChallenges.length > 0 && (
                    <section className="challenge-section">
                      <div className="cork-section-title">
                        Активные
                        <span className="count">{activeChallenges.length}</span>
                      </div>
                      {activeChallenges.map((challenge) => (
                        <ChallengeCard key={challenge.id} challenge={challenge} stats={getStats(challenge.id)} />
                      ))}
                    </section>
                  )}
                  {upcomingChallenges.length > 0 && (
                    <section className="challenge-section">
                      <div className="cork-section-title">
                        Предстоящие
                        <span className="count">{upcomingChallenges.length}</span>
                      </div>
                      {upcomingChallenges.map((challenge) => (
                        <ChallengeCard key={challenge.id} challenge={challenge} stats={getStats(challenge.id)} />
                      ))}
                    </section>
                  )}
                  {completedChallenges.length > 0 && (
                    <section className="challenge-section">
                      <div className="cork-section-title">
                        Завершённые
                        <span className="count">{completedChallenges.length}</span>
                      </div>
                      {completedChallenges.map((challenge) => (
                        <ChallengeCard key={challenge.id} challenge={challenge} stats={getStats(challenge.id)} />
                      ))}
                    </section>
                  )}
                </>
              ) : (
                <section className="challenge-section">
                  {visible.map((challenge) => (
                    <ChallengeCard key={challenge.id} challenge={challenge} stats={getStats(challenge.id)} />
                  ))}
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
