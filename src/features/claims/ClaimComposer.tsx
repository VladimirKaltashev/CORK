import { useEffect, useRef, useState } from 'react'
import { useAchievementsStore } from '@/entities/achievements/store'
import { useAuthStore } from '@/entities/auth'
import { supabase } from '@/shared/lib/supabase'
import { showToast } from '@/shared/lib/toast'
import { CalendarIcon } from '@/shared/ui'
import type { AchievementCategory, ProofType } from '@/shared/types'
import type { ClaimSubjectType, ClaimType } from '@/entities/claims'
import { buildClaimMeta, defaultSubjectTypeForClaimType } from '@/entities/claims'
import { applyChallengeContextToClaimMeta, buildChallengeThreadValue } from '@/entities/challenges/claimLinking'

const CATEGORIES: { value: AchievementCategory; label: string }[] = [
  { value: 'olympiad', label: 'Олимпиады' },
  { value: 'academic', label: 'Учёба' },
  { value: 'it',       label: 'IT' },
  { value: 'creative', label: 'Творчество' },
  { value: 'sport',    label: 'Спорт' },
  { value: 'movies',   label: 'Фильмы' },
  { value: 'games',    label: 'Игры' },
  { value: 'other',    label: 'Другое' },
]

const CLAIM_TYPES: { value: ClaimType; label: string }[] = [
  { value: 'self_achievement',  label: 'Моё' },
  { value: 'other_achievement', label: 'Нашёл' },
  { value: 'fail',              label: 'Фейл' },
  { value: 'flex',              label: 'Flex' },
  { value: 'discovery',         label: 'Находка' },
  { value: 'debate',            label: 'Спорно' },
  { value: 'absurd',            label: 'Абсурд' },
  { value: 'organization',      label: 'Орга/проект' },
]

const SUBJECT_TYPES: { value: ClaimSubjectType; label: string }[] = [
  { value: 'self',         label: 'Я' },
  { value: 'person',       label: 'Человек' },
  { value: 'organization', label: 'Организация' },
  { value: 'project',      label: 'Проект' },
  { value: 'event',        label: 'Событие' },
  { value: 'internet',     label: 'Интернет' },
  { value: 'unknown',      label: 'Неясно' },
]

const SUBJECT_PLACEHOLDERS: Partial<Record<ClaimSubjectType, string>> = {
  person: 'Имя человека или автора',
  organization: 'Название организации',
  project: 'Название проекта',
  event: 'Название события',
  internet: 'Что нашли в интернете?',
  unknown: 'Короткий контекст',
}

const HASHTAG_IDEAS = [
  'Самый неуклюжий',
  'Полезная находка',
  'Лучший проект',
  'Спорный flex',
  'Клоунская заявка',
]

const currentYear = new Date().getFullYear()
const MIN_YEAR = 2000
const MAX_TEXT = 600
const TITLE_LIMIT = 100

interface ClaimComposerProps {
  onClose: () => void
  challengeId?: string
  challengeTitle?: string
  onSubmitted?: () => void
}

export function ClaimComposer({ onClose, challengeId, challengeTitle, onSubmitted }: ClaimComposerProps) {
  const { addAchievement } = useAchievementsStore()
  const { user } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [text, setText] = useState('')
  const [claimType, setClaimType] = useState<ClaimType>('self_achievement')
  const [subjectType, setSubjectType] = useState<ClaimSubjectType>('self')
  const [subjectName, setSubjectName] = useState('')
  const initialChallengeThread = challengeId ? buildChallengeThreadValue({ challengeId, challengeTitle }) : ''

  const [customThread, setCustomThread] = useState(initialChallengeThread)
  const [category, setCategory] = useState<AchievementCategory>('other')
  const [year, setYear] = useState(currentYear)
  const [eventDate, setEventDate] = useState<string | null>(null)
  const [proofType, setProofType] = useState<ProofType>('none')
  const [proofValue, setProofValue] = useState<string | undefined>()
  const [submitting, setSubmitting] = useState(false)
  const subjectPristine = useRef(true)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (subjectPristine.current) {
      setSubjectType(defaultSubjectTypeForClaimType(claimType))
    }
  }, [claimType])

  const trimmed = text.trim()
  const canSubmit = trimmed.length >= 3 && !submitting && (proofType !== 'url' || !!proofValue?.trim())

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofType('photo')
        setProofValue(reader.result)
      }
    }
    reader.readAsDataURL(file)
    e.currentTarget.value = ''
  }

  const handleProofTypeChange = (pt: ProofType) => {
    setProofType(pt)
    setProofValue(undefined)
  }

  const handleSubmit = async () => {
    if (!canSubmit || !user) return
    setSubmitting(true)
    try {
      const title = trimmed.length <= TITLE_LIMIT
        ? trimmed
        : trimmed.slice(0, TITLE_LIMIT).replace(/\s+\S*$/, '') + '…'
      const effectiveYear = eventDate ? parseInt(eventDate.slice(0, 4), 10) : year
      const resolvedThread = customThread.trim().replace(/^#+/, '').trim()
      const meta = buildClaimMeta({
        eventDate,
        claimType,
        subjectType,
        subjectName: subjectType === 'self' ? undefined : subjectName,
        thread: resolvedThread,
      })
      if (challengeId) {
        applyChallengeContextToClaimMeta(meta, challengeId)
      }
      const createdAchievement = await addAchievement({
        userId: user.id,
        category,
        title,
        description: trimmed,
        year: effectiveYear,
        proofType,
        proofValue: proofValue?.trim() || undefined,
        claimAngle: 'judge',
        meta,
      })

      if (challengeId) {
        // Keep a single “current” challenge entry per user. When user submits again, we rotate the linked claim.
        const { data: existing, error: existingError } = await supabase
          .from('challenge_entries')
          .select('id, version')
          .eq('challenge_id', challengeId)
          .eq('user_id', user.id)
          .eq('is_current', true)
          .maybeSingle()

        if (existingError) throw existingError

        if (existing) {
          const nextVersion = (existing.version ?? 0) + 1
          const { error: updateError } = await supabase
            .from('challenge_entries')
            .update({
              claim_id: createdAchievement.id,
              title,
              description: trimmed || null,
              version: nextVersion,
              updated_at: new Date().toISOString(),
              is_current: true,
            })
            .eq('id', existing.id)

          if (updateError) throw updateError
        } else {
          const { error: insertError } = await supabase
            .from('challenge_entries')
            .insert({
              challenge_id: challengeId,
              user_id: user.id,
              claim_id: createdAchievement.id,
              title,
              description: trimmed || null,
              version: 1,
              is_current: true,
            })

          if (insertError) throw insertError
        }
      }

      showToast('success', challengeId ? 'Заявка опубликована в челлендже' : 'Заявка опубликована')
      onSubmitted?.()
      onClose()
    } catch {
      showToast('error', 'Не удалось отправить заявку')
    } finally {
      setSubmitting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  const countLeft = MAX_TEXT - text.length
  const dateControl = eventDate === null ? (
    <div className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs" style={{ color: 'var(--cork-text-dim)' }}>
      <CalendarIcon className="w-4 h-4" />
      <input
        aria-label="Год события"
        type="number"
        min={MIN_YEAR}
        max={currentYear}
        value={year}
        onChange={(e) => {
          const v = parseInt(e.target.value, 10)
          if (!isNaN(v)) setYear(Math.max(MIN_YEAR, Math.min(currentYear, v)))
        }}
        className="w-14 bg-transparent border-0 outline-none text-xs font-medium tabular-nums"
        style={{ color: 'var(--cork-text)' }}
      />
      <button
        type="button"
        onClick={() => setEventDate(`${year}-01-01`)}
        className="ml-1 font-medium"
        style={{ color: 'var(--cork-brand)' }}
      >
        + дата
      </button>
    </div>
  ) : (
    <div className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs" style={{ color: 'var(--cork-text)' }}>
      <CalendarIcon className="w-4 h-4" />
      <input
        aria-label="Дата события"
        type="date"
        min={`${MIN_YEAR}-01-01`}
        max={`${currentYear}-12-31`}
        value={eventDate}
        onChange={(e) => {
          const v = e.target.value
          if (!v) return
          setEventDate(v)
          setYear(parseInt(v.slice(0, 4), 10))
        }}
        className="bg-transparent border-0 outline-none text-xs font-medium"
        style={{ color: 'var(--cork-text)' }}
      />
      <button
        type="button"
        onClick={() => setEventDate(null)}
        aria-label="Только год"
        title="Только год"
        style={{ color: 'var(--cork-text-mute)' }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M6 6l12 12M6 18L18 6" />
        </svg>
      </button>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label={challengeId ? 'Заявка в челлендж' : 'Новая заявка'}
        data-feed-composer
        className="w-full max-w-xl overflow-hidden max-h-[92vh] flex flex-col"
        style={{ background: 'var(--cork-surface)', borderRadius: 'var(--cork-radius-card)', boxShadow: 'var(--cork-shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="feed-composer-heading flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--cork-border-light)' }}>
          <div>
            <span className="feed-heading-gem" aria-hidden="true" />
            <span className="text-sm font-semibold" style={{ color: 'var(--cork-text)' }}>
              {challengeId ? 'Заявка в челлендж' : 'Новая заявка'}
            </span>
            {challengeTitle && (
              <span className="text-xs ml-2 px-2 py-0.5 rounded" style={{ background: 'var(--cork-surface-2)', color: 'var(--cork-brand)' }}>
                {challengeTitle}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="transition-colors"
            style={{ color: 'var(--cork-text-mute)' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="feed-composer-text flex gap-3">
            <div className="flex-1 min-w-0">
              <textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT))}
                onKeyDown={handleKeyDown}
                rows={4}
                aria-label="Текст заявки"
                placeholder="Что случилось? Расскажи в нескольких строках."
                className="w-full resize-none border-0 outline-none text-base leading-relaxed bg-transparent"
                style={{ color: 'var(--cork-text)' }}
              />
            </div>
          </div>

          <div className="feed-composer-fields">
            <label>Тип заявки
              <select value={claimType} onChange={(event) => setClaimType(event.target.value as ClaimType)}>
                {CLAIM_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>Хэштег <small>по желанию</small>
              <span className="feed-hashtag-input"><b aria-hidden="true">#</b>
                <input list="feed-thread-ideas" value={customThread} placeholder="Своя тема"
                  onChange={(event) => setCustomThread(event.target.value)} />
              </span>
              <datalist id="feed-thread-ideas">
                {HASHTAG_IDEAS.map((tag) => <option key={tag} value={tag} />)}
              </datalist>
            </label>
            <details className="feed-composer-details">
              <summary>Дополнительные поля</summary>
              <div>
                <label>О ком или о чём
                  <select value={subjectType} onChange={(event) => {
                    subjectPristine.current = false
                    setSubjectType(event.target.value as ClaimSubjectType)
                  }}>
                    {SUBJECT_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label>Раздел архива
                  <select value={category} onChange={(event) => setCategory(event.target.value as AchievementCategory)}>
                    {CATEGORIES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                {subjectType !== 'self' && <label>Название или имя
                  <input value={subjectName} onChange={(event) => setSubjectName(event.target.value)} placeholder={SUBJECT_PLACEHOLDERS[subjectType]} />
                </label>}
                <div className="feed-composer-date"><span>Дата события</span>{dateControl}</div>
              </div>
            </details>
          </div>

          {/* Proof preview / picker */}
          {proofType === 'photo' && proofValue && (
            <div className="mt-3 relative inline-block">
              <img src={proofValue} alt="Прикреплённое фото" className="max-h-48 object-cover" style={{ borderRadius: 'var(--cork-radius-card)', border: '1px solid var(--cork-border)' }} />
              <button
                type="button"
                onClick={() => handleProofTypeChange('none')}
                aria-label="Убрать фото"
                className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center transition-colors"
                style={{ background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: 'var(--cork-radius-pill)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M6 6l12 12M6 18L18 6" />
                </svg>
              </button>
            </div>
          )}
          {proofType === 'url' && (
            <div className="mt-3 flex items-center gap-2 px-3 py-2" style={{ borderRadius: 'var(--cork-radius-card)', border: '1px solid var(--cork-border)', background: 'var(--cork-surface-2)' }}>
              <input
                type="url"
                placeholder="https://..."
                value={proofValue ?? ''}
                onChange={(e) => setProofValue(e.target.value)}
                className="flex-1 border-0 outline-none text-sm bg-transparent"
                style={{ color: 'var(--cork-text)' }}
              />
              <button
                type="button"
                onClick={() => handleProofTypeChange('none')}
                aria-label="Убрать ссылку"
                style={{ color: 'var(--cork-text-mute)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M6 6l12 12M6 18L18 6" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="feed-composer-footer flex items-center justify-between gap-2 px-4 py-3 border-t" style={{ borderColor: 'var(--cork-border-light)', background: 'var(--cork-surface-2)' }}>
          <div className="flex items-center gap-1">
            <ToolbarButton
              active={proofType === 'photo'}
              title="Прикрепить фото"
              onClick={() => {
                if (proofType === 'photo') {
                  handleProofTypeChange('none')
                } else {
                  fileInputRef.current?.click()
                }
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10.5" r="1.5" />
                <path d="M21 17l-5-5L5 21" />
              </svg>
            </ToolbarButton>

            <ToolbarButton
              active={proofType === 'url'}
              title="Прикрепить ссылку"
              onClick={() => handleProofTypeChange(proofType === 'url' ? 'none' : 'url')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
              </svg>
            </ToolbarButton>


            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs tabular-nums" style={{ color: countLeft < 50 ? 'var(--cork-brand-2)' : 'var(--cork-text-mute)' }}>
              {countLeft}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="px-4 py-1.5 text-sm font-semibold shadow-sm transition-colors"
              style={{
                borderRadius: 'var(--cork-radius-pill)',
                background: canSubmit ? 'var(--cork-brand)' : 'var(--cork-surface-3)',
                color: canSubmit ? 'var(--cork-brand-ink)' : 'var(--cork-text-mute)',
                cursor: canSubmit ? 'pointer' : 'not-allowed',
              }}
            >
              {submitting ? 'Отправка...' : challengeId ? 'Добавить в челлендж' : 'Опубликовать'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ToolbarButton({
  active,
  title,
  onClick,
  children,
}: {
  active: boolean
  title: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="inline-flex items-center justify-center w-8 h-8 transition-colors"
      style={{
        borderRadius: 'var(--cork-radius-btn)',
        background: active ? 'var(--cork-surface-3)' : 'transparent',
        color: active ? 'var(--cork-brand)' : 'var(--cork-text-mute)',
      }}
    >
      {children}
    </button>
  )
}
