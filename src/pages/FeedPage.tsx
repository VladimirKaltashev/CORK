import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '@/shared/lib/supabase'
import { showToast } from '@/shared/lib/toast'
import { useAuthStore } from '@/entities/auth'
import { useFriendsStore } from '@/entities/friends'
import { useReactionsStore } from '@/entities/reactions'
import { useCommentsStore } from '@/entities/comments'
import { useScoutStore } from '@/entities/scout'
import { BudgetWidget } from '@/features/reactions'
import { FeedClaimCard } from '@/features/feed'
import type { FeedClaimCardItem } from '@/features/feed'
import { InlineCreateCard } from '@/features/profile/InlineCreateCard'
import { CLAIM_TYPE_FILTER_OPTIONS, getArenaSortConfig, parseClaimTypeFilter } from '@/entities/claims'
import type { ArenaSort, ClaimTypeFilter } from '@/entities/claims'
import { getEventDate } from '@/shared/lib/achievementDate'

const PAGE_SIZE = 10


function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase() || '?'
}

async function loadPage(
  offset: number,
  claimType: ClaimTypeFilter,
  thread: string | null,
  sort: ArenaSort,
  friendIds?: string[],
  viewerId?: string,
): Promise<{ items: FeedClaimCardItem[]; hasMore: boolean }> {
  if (friendIds !== undefined && friendIds.length === 0) {
    return { items: [], hasMore: false }
  }

  const sortConfig = getArenaSortConfig(sort)
  let query = supabase
    .from('arena_items')
    .select('id, user_id, category, title, description, year, proof_type, proof_value, status, meta, created_at, crowns, clowns, comments, hot_score, controversy_score')

  if (claimType === 'self_achievement') {
    // The claim mapper also treats unrecognised legacy types as self achievements.
    const otherTypes = CLAIM_TYPE_FILTER_OPTIONS.map(({ value }) => value)
      .filter((value) => value !== 'all' && value !== 'self_achievement')
    query = query.or(`meta->>claim_type.is.null,meta->>claim_type.not.in.(${otherTypes.join(',')})`)
  } else if (claimType !== 'all') {
    query = query.eq('meta->>claim_type', claimType)
  }
  if (thread) query = query.eq('meta->>thread', thread)

  if (viewerId) {
    query = query.neq('user_id', viewerId)
  }

  if (friendIds && friendIds.length > 0) {
    query = query.in('user_id', friendIds)
  }

  if (sortConfig.needsControversyFilter) {
    query = query.gt('crowns', 0).gt('clowns', 0)
  }

  query = query
    .order(sortConfig.primaryColumn, { ascending: false })
    .order('created_at', { ascending: false })

  const { data: achData, error } = await query.range(offset, offset + PAGE_SIZE - 1)

  if (error) throw error
  if (!achData?.length) return { items: [], hasMore: false }

  const userIds = [...new Set(achData.map((r) => r.user_id))]

  const { data: profilesData } = await supabase
    .from('profiles')
    .select('id, name, avatar')
    .in('id', userIds)

  const profileMap: Record<string, { name: string; avatar: string | null }> = Object.fromEntries(
    (profilesData ?? []).map((p) => [p.id, { name: p.name, avatar: p.avatar ?? null }])
  )

  const mappedItems = achData.map((row) => ({
        id: row.id,
        userId: row.user_id,
        userName: profileMap[row.user_id]?.name ?? 'Пользователь',
        userAvatar: profileMap[row.user_id]?.avatar ?? null,
        category: row.category,
        title: row.title,
        description: row.description,
        year: row.year,
        eventDate: getEventDate(row.meta as Record<string, unknown> | null),
        meta: (row.meta as Record<string, unknown> | null) ?? {},
        proofType: row.proof_type,
        proofValue: row.proof_value ?? undefined,
        createdAt: row.created_at,
      }))

  return {
    items: mappedItems,
    hasMore: achData.length === PAGE_SIZE,
  }
}

type FeedMode = 'all' | 'friends'

const SORT_TABS: { value: ArenaSort; label: string }[] = [
  { value: 'new', label: 'Новое' },
  { value: 'hot', label: 'Горячее' },
  { value: 'controversial', label: 'Спорное' },
]

export function FeedPage() {
  const [params, setParams] = useSearchParams()
  const claimType = parseClaimTypeFilter(params.get('claim'))
  const thread = params.get('thread')
  const feedMode = params.get('source') === 'friends' ? 'friends' : 'all'
  const sort = SORT_TABS.find(tab => tab.value === params.get('sort'))?.value ?? 'new'
  const setFilter = (key: string, value: string, fallback: string) => setParams(previous => {
    const next = new URLSearchParams(previous)
    if (value === fallback) next.delete(key)
    else next.set(key, value)
    return next
  })
  const loadTopScouts = useScoutStore((state) => state.loadTopScouts)
  useEffect(() => { loadTopScouts(5) }, [loadTopScouts])
  const userId = useAuthStore((state) => state.user?.id)
  const records = useFriendsStore()
  const friendIds = feedMode === 'friends'
    ? (userId && records.currentUserId === userId ? records.acceptedFriendIds() : [])
    : undefined
  return <ArenaFeed key={JSON.stringify([userId, claimType, thread, feedMode, sort, friendIds])} friendIds={friendIds}
    claimTypeFilter={claimType} thread={thread} feedMode={feedMode} sort={sort}
    onModeChange={mode => setFilter('source', mode, 'all')} onSortChange={value => setFilter('sort', value, 'new')} />
}

function ArenaFeed({ friendIds, claimTypeFilter, thread, feedMode, sort, onModeChange, onSortChange }: {
  friendIds?: string[]
  claimTypeFilter: ClaimTypeFilter
  thread: string | null
  feedMode: FeedMode
  sort: ArenaSort
  onModeChange: (mode: FeedMode) => void
  onSortChange: (sort: ArenaSort) => void
}) {
  const { user } = useAuthStore()
  const friendsLoading = useFriendsStore(s => s.isLoading)
  const loadReactions = useReactionsStore((s) => s.loadForAchievements)
  const topScouts = useScoutStore((state) => state.topScouts)
  const [items, setItems] = useState<FeedClaimCardItem[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [, setSearchParams] = useSearchParams()

  useEffect(() => {
    let current = true
    loadPage(0, claimTypeFilter, thread, sort, friendIds, user?.id)
      .then(({ items: loaded, hasMore: more }) => {
        if (!current) return
        setItems(loaded)
        setOffset(loaded.length)
        setHasMore(more)
        loadReactions(loaded.map((item) => item.id), user?.id)
        useCommentsStore.getState().loadCounts(loaded.map((item) => item.id))
      })
      .catch(() => { if (current) showToast('error', 'Не удалось загрузить ленту') })
      .finally(() => { if (current) setIsLoading(false) })
    return () => { current = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- query changes remount ArenaFeed

  const handleLoadMore = async () => {
    setLoadingMore(true)
    try {
      const { items: more, hasMore: moreExists } = await loadPage(offset, claimTypeFilter, thread, sort, friendIds, user?.id)
      setItems((prev) => [...prev, ...more])
      setOffset((prev) => prev + more.length)
      setHasMore(moreExists)
      loadReactions(more.map((i) => i.id), user?.id)
      useCommentsStore.getState().loadCounts(more.map((i) => i.id))
    } catch {
      showToast('error', 'Не удалось загрузить ещё')
    } finally {
      setLoadingMore(false)
    }
  }

  const handleClaimTypeFilterChange = (next: ClaimTypeFilter) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (next === 'all') params.delete('claim')
      else params.set('claim', next)
      return params
    })
  }

  return (
    <div className="cork-shell community-feed">
        <header className="community-heading">
          <div className="community-intro">
            <h1 className="cork-head">Лента заявок</h1>
            <p>Здесь делятся достижениями и находками. Поставьте корону или клоунский колпак и объясните свой выбор.</p>
          </div>
        </header>
      <div className="cork-main">
          <div className="source-line">
          <div className="source-tabs" role="group" aria-label="Чьи заявки">
            {(['all', 'friends'] as FeedMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={feedMode === mode}
                onClick={() => onModeChange(mode)}
                className="source-choice"
              >
                {mode === 'all' ? 'Все заявки' : 'От друзей'}
              </button>
            ))}
          </div>
          {feedMode === 'friends' && <Link to="/friends" className="community-link">Мои друзья ↗</Link>}
        </div>

        <div className="feed-toolbar">
          <div className="feed-sort" role="group" aria-label="Сортировка">
            {SORT_TABS.map((tab) => (
              <button key={tab.value} type="button" aria-pressed={sort === tab.value} onClick={() => onSortChange(tab.value)}>
                {tab.label}
              </button>
            ))}
          </div>
          <label className="feed-type-filter">
            <span>Тип заявки</span>
            <select value={claimTypeFilter} onChange={(event) => handleClaimTypeFilterChange(parseClaimTypeFilter(event.target.value))}>
              {CLAIM_TYPE_FILTER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>

        {thread && <button className="feed-active-thread" type="button" aria-label={`Снять фильтр по теме ${thread}`}
          onClick={() => setSearchParams((prev) => { const next = new URLSearchParams(prev); next.delete('thread'); return next })}>
          #{thread} <span aria-hidden="true">×</span>
        </button>}

        {/* Create prompt */}
        {user && (
          <div className="mb-4">
            <InlineCreateCard />
          </div>
        )}

        {/* Feed items */}
        {(isLoading || (feedMode === 'friends' && friendsLoading && user)) ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="cork-card cork-skeleton">
                <div className="flex gap-3">
                  <div className="w-10 h-10 flex-shrink-0 cork-skeleton" style={{ borderRadius: 'var(--cork-radius-pill)' }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 cork-skeleton" />
                    <div className="h-3 w-full cork-skeleton" />
                    <div className="h-3 w-2/3 cork-skeleton" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          ) : items.length === 0 ? (
            <div className="cork-empty community-empty">
              {(thread || claimTypeFilter !== 'all') ? 'По этому фильтру пока нет заявок.' : feedMode === 'friends'
                ? user ? 'В ленте друзей пока нет заявок.' : 'Войдите, чтобы видеть заявки своих друзей.'
                : user ? 'Здесь вы судите заявки других. Чужих заявок пока нет.' : 'Заявок пока нет'}
              {feedMode === 'friends' && <Link className="cork-link" to={user ? '/friends' : '/login'} state={{ returnTo: '/feed?source=friends' }}>{user ? 'Открыть список друзей' : 'Войти'}</Link>}
            </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <FeedClaimCard key={item.id} item={item} canVote={Boolean(user)} />
            ))}

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="cork-btn cork-btn-primary cork-load-more"
                >
                  {loadingMore ? 'Загрузка...' : 'Загрузить ещё'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <aside className="cork-sidebar">
        <div className="sticky top-24 space-y-6">
          {/* Budget */}
          {user && (
            <div className="cork-panel feed-rail-panel">
              <h3 className="feed-rail-title">Бюджет голосов</h3>
              <BudgetWidget variant="feed" />
            </div>
          )}

          {/* Mini leaderboard */}
          <div className="cork-panel feed-rail-panel">
            <h3 className="feed-rail-title"><Link to="/leaderboard?board=scouts">Топ скаутов <span aria-hidden="true">↗</span></Link></h3>
            <p className="rail-description">Авторы, чьи заявки собрали больше всего откликов.</p>
            <div className="feed-scouts">
              {topScouts.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--cork-text-mute)' }}>
                  Скаутов пока нет. Принеси первую заявку на суд.
                </p>
              ) : (
                topScouts.map((scout, index) => (
                  <Link key={scout.userId} to={`/profile/${scout.userId}`} className="feed-scout-row">
                    <span className="feed-scout-rank" aria-label={`Место ${index + 1}`}>{index + 1}</span>
                    <span className="feed-scout-avatar">
                      {scout.avatar ? <img src={scout.avatar} alt="" /> : getInitials(scout.userName)}
                    </span>
                    <span className="feed-scout-name"><strong>{scout.userName}</strong><small>Заявок: {scout.submittedCount}</small></span>
                    <span className="feed-scout-score" aria-label={`${scout.scoutScore} очков`}>{scout.scoutScore}<small>очки</small></span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
