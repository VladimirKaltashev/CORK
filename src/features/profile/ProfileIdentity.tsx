import type { ProfileContacts } from '@/entities/profile'
import './personal-profile.css'

const icons = {
  edit: 'M13 5H5v14h14v-8M11 13l1-4 6-6 3 3-6 6-4 1Z',
  claims: 'M6 3.5h9l4 4v13H5v-17Zm9 0v5h4M8 12h8m-8 4h8',
  right: 'm9 6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
}

const contactLabels = {
  telegram: 'Telegram',
  github: 'GitHub',
  email: 'Email',
  custom: 'Контакт',
} satisfies Record<keyof ProfileContacts, string>

const profileDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

function contactHref(key: keyof ProfileContacts, value: string) {
  if (key === 'telegram' && /^@?\w+$/.test(value)) return 'https://t.me/' + value.replace(/^@/, '')
  if (key === 'github' && /^[\w-]+$/.test(value)) return 'https://github.com/' + value
  if (key === 'email' && /^[^@\s]+@[^@\s]+$/.test(value)) return 'mailto:' + value.split('@').map(encodeURIComponent).join('@')
  if (key === 'custom' && /^https?:\/\//i.test(value)) return value
}

export function ProfileIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="personal-profile__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}

export function ProfileAvatar({ name, avatar }: { name: string; avatar: string | null }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(word => Array.from(word)[0]).join('').toLocaleUpperCase('ru') || '?'

  return (
    <span className="personal-profile__avatar" aria-hidden="true">
      {avatar ? <img src={avatar} alt="" /> : initials}
    </span>
  )
}

export function ProfileJoined({ registeredAt }: { registeredAt: string }) {
  const date = new Date(registeredAt)
  if (Number.isNaN(date.getTime())) return null
  return (
    <p className="personal-profile__joined">
      В CORK с {profileDate.format(date).replace(/\sг\.$/, '')}
    </p>
  )
}

export function ProfileBio({ bio }: { bio?: string }) {
  return (
    <p className="personal-profile__bio" data-empty={!bio}>
      {bio || 'Описание пока не заполнено'}
    </p>
  )
}

export function ProfileContactChips({ contacts, preview = false }: {
  contacts?: ProfileContacts
  preview?: boolean
}) {
  const entries = (Object.keys(contactLabels) as (keyof ProfileContacts)[]).flatMap(key => {
    const value = contacts?.[key]?.trim()
    return value ? [{ key, value }] : []
  })
  if (!entries.length) return null

  return (
    <ul className="personal-profile__contacts" aria-label="Контакты">
      {entries.map(({ key, value }) => {
        const href = preview ? undefined : contactHref(key, value)
        const label = key === 'telegram' && /^\w+$/.test(value) ? '@' + value : value
        const content = <><strong>{contactLabels[key]}</strong><span>{label}</span></>

        return (
          <li key={key}>
            {href ? (
              <a className="personal-profile__contact" href={href}
                target={key === 'email' ? undefined : '_blank'} rel="noopener noreferrer">{content}</a>
            ) : <span className="personal-profile__contact">{content}</span>}
          </li>
        )
      })}
    </ul>
  )
}
