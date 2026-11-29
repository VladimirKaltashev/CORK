import { useState } from 'react'
import { useAuthStore } from '@/entities/auth'
import { Link, useSearchParams } from 'react-router-dom'
import { useFriendsStore, type FriendRecord } from '@/entities/friends'

type Tab = 'friends' | 'requests' | 'sent'

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase() || '?'
}

function Avatar({ name, avatar }: { name: string; avatar: string | null }) {
  return avatar ? (
    <img
      src={avatar}
      alt={name}
      className="w-10 h-10 object-cover flex-shrink-0"
      style={{ borderRadius: 'var(--cork-radius-pill)', border: '1px solid var(--cork-border-light)' }}
    />
  ) : (
    <div
      className="cork-avatar"
      style={{ color: 'var(--cork-brand-ink)' }}
    >
      {getInitials(name)}
    </div>
  )
}

function FriendRow({ record, sent = false }: { record: FriendRecord; sent?: boolean }) {
  const { removeRecord } = useFriendsStore()
  const [busy, setBusy] = useState(false)

  return (
    <div className="cork-user-card">
      <Link to={`/profile/${record.profile.id}`} className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity">
        <Avatar name={record.profile.name} avatar={record.profile.avatar} />
        <span className="text-sm font-medium truncate" style={{ color: 'var(--cork-text)' }}>{record.profile.name}</span>
      </Link>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try { await removeRecord(record.id) }
          finally { setBusy(false) }
        }}
        className="cork-btn cork-btn-ghost text-sm px-3 py-1 flex-shrink-0"
        style={{ letterSpacing: '0.02em', textTransform: 'none' }}
      >
        {busy ? '...' : sent ? 'Отозвать' : 'Удалить'}
      </button>
    </div>
  )
}

function RequestRow({ record }: { record: FriendRecord }) {
  const { acceptRequest, removeRecord } = useFriendsStore()
  const [busy, setBusy] = useState(false)

  return (
    <div className="cork-user-card">
      <Link to={`/profile/${record.profile.id}`} className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity">
        <Avatar name={record.profile.name} avatar={record.profile.avatar} />
        <span className="text-sm font-medium truncate" style={{ color: 'var(--cork-text)' }}>{record.profile.name}</span>
      </Link>
      <div className="flex gap-2 flex-shrink-0">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try { await acceptRequest(record.id) }
            finally { setBusy(false) }
          }}
          className="cork-btn cork-btn-primary text-sm px-3 py-1"
          style={{ letterSpacing: '0.02em', textTransform: 'none' }}
        >
          Принять
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try { await removeRecord(record.id) }
            finally { setBusy(false) }
          }}
          className="cork-btn cork-btn-ghost text-sm px-3 py-1"
          style={{ letterSpacing: '0.02em', textTransform: 'none' }}
        >
          Отклонить
        </button>
      </div>
    </div>
  )
}

export function FriendsPage() {
  const user = useAuthStore(state => state.user)
  const [params, setParams] = useSearchParams()
  const selected = params.get('tab')
  const tab: Tab = selected === 'requests' || selected === 'sent' ? selected : 'friends'
  const { outgoing, incoming, isLoading, currentUserId } = useFriendsStore()
  const ownRecords = Boolean(user && user.id === currentUserId)
  const friends = ownRecords ? [...outgoing, ...incoming]
    .filter(record => record.status === 'accepted')
    .sort((a, b) => a.profile.name.localeCompare(b.profile.name, 'ru')) : []
  const requests = ownRecords ? incoming.filter(record => record.status === 'pending') : []
  const sent = ownRecords ? outgoing.filter(record => record.status === 'pending') : []
  const tabs = [
    { id: 'friends', label: 'Мои друзья', records: friends },
    { id: 'requests', label: 'Входящие', records: requests },
    { id: 'sent', label: 'Отправленные', records: sent },
  ] as const
  const records = tab === 'requests' ? requests : tab === 'sent' ? sent : friends

  return (
    <section className="directory mx-auto">
      <header className="directory-heading">
        <div>
          <h1>Друзья</h1>
          <p>Ваши контакты и приглашения в одном месте.</p>
        </div>
        {user && <Link className="cork-btn cork-btn-primary" to="/search">Найти человека</Link>}
      </header>
      {user ? (
        <>
          <div className="source-line">
            <div className="source-tabs" role="group" aria-label="Список друзей">
              {tabs.map(item => <button key={item.id} type="button" className="source-choice"
                aria-pressed={tab === item.id} onClick={() => setParams(item.id === 'friends' ? {} : { tab: item.id })}>
                {item.label} <small>{item.records.length}</small>
              </button>)}
            </div>
          </div>
          {isLoading ? <p className="directory-message">Загрузка контактов…</p>
            : records.length > 0 ? <div className="directory-list">
              {records.map(record => tab === 'requests'
                ? <RequestRow key={record.id} record={record} />
                : <FriendRow key={record.id} record={record} sent={tab === 'sent'} />)}
            </div> : <div className="directory-message">
              {tab === 'requests' ? 'Новых приглашений нет.' : tab === 'sent'
                ? 'Отправленных приглашений пока нет.' : 'Пока никого нет. Найдите знакомого по имени и отправьте приглашение.'}
            </div>}
          <Link className="community-link directory-feed-link" to="/feed?source=friends">Перейти к заявкам друзей →</Link>
        </>
      ) : (
        <div className="directory-invite">
          <div className="contact-illustration" aria-hidden="true"><i /><i /></div>
          <div><h2>Соберите свой круг</h2>
          <p>После входа вы сможете найти знакомых, принять приглашения и читать их заявки в отдельной ленте.</p>
          <Link className="cork-btn cork-btn-primary" to="/login" state={{ returnTo: '/friends' }}>Войти</Link></div>
        </div>
      )}
    </section>
  )
}
