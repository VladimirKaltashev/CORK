import { useState } from 'react'
import { AvatarUpload } from '@/shared/ui/AvatarUpload'
import type { LocalProfile, ProfileContacts } from '@/entities/profile'

interface EditProfileModalProps {
  profile: LocalProfile
  onSave: (data: Pick<LocalProfile, 'name' | 'bio' | 'avatar' | 'contacts'>) => Promise<boolean>
  onClose: () => void
}

export function EditProfileModal({ profile, onSave, onClose }: EditProfileModalProps) {
  const [name, setName] = useState(profile.name)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [avatar, setAvatar] = useState<string | null>(profile.avatar)
  const [telegram, setTelegram] = useState(profile.contacts?.telegram ?? '')
  const [github, setGithub] = useState(profile.contacts?.github ?? '')
  const [email, setEmail] = useState(profile.contacts?.email ?? '')
  const [custom, setCustom] = useState(profile.contacts?.custom ?? '')
  const [nameError, setNameError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSaving) return
    if (!name.trim()) { setNameError('Имя обязательно'); return }

    const contacts: ProfileContacts = {}
    if (telegram.trim()) contacts.telegram = telegram.trim()
    if (github.trim()) contacts.github = github.trim()
    if (email.trim()) contacts.email = email.trim()
    if (custom.trim()) contacts.custom = custom.trim()

    setIsSaving(true)
    const saved = await onSave({
      name: name.trim(),
      bio: bio.trim() || undefined,
      avatar,
      contacts: Object.keys(contacts).length > 0 ? contacts : undefined,
    })
    setIsSaving(false)
    if (saved) onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3"
      style={{ background: 'rgba(0,0,0,0.4)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md p-4 max-h-[90vh] overflow-y-auto"
        style={{ background: 'var(--cork-surface)', border: '1px solid var(--cork-border)' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="edit-profile-title" className="text-xl font-semibold mb-4" style={{ color: 'var(--cork-text)' }}>Редактировать профиль</h2>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3">

            <div className="flex justify-center">
              <AvatarUpload avatar={avatar} name={name || '?'} onChange={setAvatar} size="lg" />
            </div>

            <label className="cork-field">
              Имя
              <input
                className="cork-control"
                value={name}
                onChange={(e) => { setName(e.target.value); setNameError('') }}
                placeholder="Ваше имя"
                required
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'profile-name-error' : undefined}
              />
            </label>
            {nameError && <p id="profile-name-error" className="cork-control-error" role="alert">{nameError}</p>}

            <label className="cork-field">
              О себе
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="Расскажите о себе, своих интересах и целях..."
                className="cork-control"
              />
              <div className="text-right mt-1">
                <span className="text-xs" style={{ color: 'var(--cork-text-mute)' }}>{bio.length}/1000</span>
              </div>
            </label>

            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--cork-text-dim)' }}>Контакты</p>
              <div className="flex flex-col gap-2">
                <label className="cork-field">
                  Telegram
                  <input
                    className="cork-control"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                  />
                </label>
                <label className="cork-field">
                  GitHub
                  <input
                    className="cork-control"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="username"
                  />
                </label>
                <label className="cork-field">
                  Email
                  <input
                    className="cork-control"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="cork-field">
                  Другой контакт
                  <input
                    className="cork-control"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                    placeholder="Ссылка или username"
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="cork-btn flex-1"
                disabled={isSaving}
              >
                Отмена
              </button>
              <button
                type="submit"
                className="cork-btn-primary flex-1"
                disabled={isSaving}
              >
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
