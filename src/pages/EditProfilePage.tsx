import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import { useProfileStore } from '@/entities/profile'
import type { LocalProfile, ProfileContacts } from '@/entities/profile'
import { ProfileAvatar, ProfileBio, ProfileContactChips, ProfileIcon, ProfileJoined } from '@/features/profile/ProfileIdentity'
import { ROUTES } from '@/shared/constants/routes'

const BIO_LIMIT = 1000
const contactFields = [
  { key: 'telegram', label: 'Telegram', placeholder: '@username', type: 'text' },
  { key: 'github', label: 'GitHub', placeholder: 'username', type: 'text' },
  { key: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email' },
  { key: 'custom', label: 'Другой контакт', placeholder: 'Ссылка или username', type: 'text' },
] as const

function EditProfileForm({ profile }: { profile: LocalProfile }) {
  const navigate = useNavigate()
  const updateProfile = useProfileStore(s => s.updateProfile)
  const [name, setName] = useState(profile.name)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [avatar, setAvatar] = useState(profile.avatar)
  const [contacts, setContacts] = useState<ProfileContacts>(profile.contacts ?? {})
  const [saving, setSaving] = useState(false)
  const [readingPhoto, setReadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const photoButton = useRef<HTMLButtonElement>(null)
  const reader = useRef<FileReader | null>(null)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    heading.current?.focus()
    return () => {
      mounted.current = false
      reader.current?.abort()
    }
  }, [])

  const trimmedName = name.trim()
  const trimmedBio = bio.trim()
  const cleanedContacts: ProfileContacts = {}
  for (const { key } of contactFields) {
    const value = contacts[key]?.trim()
    if (value) cleanedContacts[key] = value
  }
  const dirty = trimmedName !== profile.name.trim() || trimmedBio !== (profile.bio ?? '').trim() ||
    avatar !== profile.avatar || contactFields.some(({ key }) => cleanedContacts[key] !== (profile.contacts?.[key]?.trim() || undefined))

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    reader.current?.abort()
    reader.current = null
    setPhotoError('')
    if (!file.type.startsWith('image/')) {
      setReadingPhoto(false)
      setPhotoError('Выбери файл изображения')
      return
    }
    const nextReader = new FileReader()
    reader.current = nextReader
    setReadingPhoto(true)
    nextReader.onloadend = () => {
      if (!mounted.current || reader.current !== nextReader) return
      reader.current = null
      setReadingPhoto(false)
      if (typeof nextReader.result === 'string') setAvatar(nextReader.result)
      else setPhotoError('Не удалось открыть это изображение')
    }
    nextReader.readAsDataURL(file)
  }

  function removePhoto() {
    const pending = reader.current
    reader.current = null
    pending?.abort()
    setAvatar(null)
    setReadingPhoto(false)
    setPhotoError('')
    photoButton.current?.focus()
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || readingPhoto || !dirty || !trimmedName) return
    setSaving(true)
    try {
      const saved = await updateProfile(profile.id, {
        name: trimmedName,
        bio: trimmedBio || undefined,
        avatar,
        contacts: Object.keys(cleanedContacts).length ? cleanedContacts : undefined,
      })
      if (!saved) return
      const auth = useAuthStore.getState()
      if (auth.user?.id === profile.id && auth.user.name !== trimmedName) auth.updateUser({ name: trimmedName })
      if (mounted.current) navigate(ROUTES.MY_PROFILE, { replace: true })
    } finally {
      if (mounted.current) setSaving(false)
    }
  }

  return (
    <div className="personal-profile personal-profile--edit">
      <Link className="personal-profile__back" to={ROUTES.MY_PROFILE}><ProfileIcon name="left" /> Мой профиль</Link>
      <h1 className="personal-profile__title" ref={heading} tabIndex={-1}>Редактировать профиль</h1>

      <form className="personal-profile__editor" onSubmit={save}>
        <div className="personal-profile__fields">
          <fieldset className="personal-profile__panel personal-profile__section" aria-labelledby="profile-main-section" disabled={saving}>
            <h2 id="profile-main-section">Основное</h2>
            <div className="personal-profile__avatar-editor">
              <ProfileAvatar name={trimmedName} avatar={avatar} />
              <button type="button" className="personal-profile__action" ref={photoButton} onClick={() => photoInput.current?.click()}>
                {avatar ? 'Заменить фото' : 'Загрузить фото'}
              </button>
              {avatar && <button type="button" className="personal-profile__quiet-action" onClick={removePhoto}>Удалить фото</button>}
              <input type="file" accept="image/*" ref={photoInput} onChange={handlePhoto} aria-label="Фото профиля" hidden />
            </div>
            {photoError && <p className="personal-profile__error" role="alert">{photoError}</p>}

            <label className="personal-profile__field">
              Имя
              <input className="personal-profile__control" value={name} autoComplete="nickname" required
                placeholder="Ваше имя" onChange={event => {
                  const input = event.currentTarget
                  input.setCustomValidity(input.value.trim() ? '' : 'Введите имя')
                  setName(input.value)
                }} />
            </label>
            <div className="personal-profile__field">
              <label htmlFor="profile-bio">О себе</label>
              <textarea className="personal-profile__control" id="profile-bio" aria-describedby="profile-bio-count"
                value={bio} maxLength={BIO_LIMIT} rows={4}
                placeholder="Чем увлекаешься? Над чем сейчас работаешь?"
                onChange={event => setBio(event.target.value)} />
              <span className="personal-profile__count" id="profile-bio-count">{bio.length} / {BIO_LIMIT}</span>
            </div>
          </fieldset>

          <fieldset className="personal-profile__panel personal-profile__section" aria-labelledby="profile-contacts-section" disabled={saving}>
            <div className="personal-profile__section-header"><h2 id="profile-contacts-section">Контакты</h2><span>по желанию</span></div>
            <p className="personal-profile__note">Заполненные контакты видны в профиле.</p>
            <div className="personal-profile__contact-fields">
              {contactFields.map(({ key, label, placeholder, type }) => (
                <label className="personal-profile__field" key={key}>
                  {label}
                  <input className="personal-profile__control" type={type} value={contacts[key] ?? ''}
                    placeholder={placeholder} spellCheck={false} autoCapitalize="off"
                    onChange={event => setContacts(current => ({ ...current, [key]: event.target.value }))} />
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="personal-profile__panel personal-profile__preview" aria-labelledby="profile-preview-title">
          <h2 id="profile-preview-title">Предпросмотр</h2>
          <div className="personal-profile__preview-cover" />
          <div className="personal-profile__preview-body">
            <ProfileAvatar name={trimmedName} avatar={avatar} />
            <p className="personal-profile__preview-name">{trimmedName || 'Имя профиля'}</p>
            <ProfileJoined registeredAt={profile.registeredAt} />
            <ProfileBio bio={trimmedBio} />
            <ProfileContactChips contacts={cleanedContacts} preview />
          </div>
        </aside>

        <div className="personal-profile__panel personal-profile__editor-actions">
          <p className="personal-profile__draft-status" role="status">
            {dirty && !saving ? 'Есть несохранённые изменения' : ''}
          </p>
          <Link className="personal-profile__quiet-action" to={ROUTES.MY_PROFILE}>Отмена</Link>
          <button type="submit" className="personal-profile__action personal-profile__primary"
            disabled={!dirty || !trimmedName || saving || readingPhoto}>
            {saving ? 'Сохранение…' : 'Сохранить изменения'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function EditProfilePage() {
  const userId = useAuthStore(s => s.user?.id)
  const profile = useProfileStore(s => userId ? s.profiles[userId] : undefined)
  const loadProfile = useProfileStore(s => s.loadProfile)
  const [requestedId, setRequestedId] = useState<string>()

  useEffect(() => {
    if (!userId || profile) return
    let active = true
    void loadProfile(userId).finally(() => {
      if (active) setRequestedId(userId)
    })
    return () => { active = false }
  }, [userId, profile, loadProfile])

  if (profile) return <EditProfileForm key={profile.id} profile={profile} />
  return (
    <div className="personal-profile personal-profile--edit">
      <Link className="personal-profile__back" to={ROUTES.MY_PROFILE}><ProfileIcon name="left" /> Мой профиль</Link>
      <p role="status">{userId && requestedId === userId ? 'Профиль не найден' : 'Загрузка…'}</p>
    </div>
  )
}
