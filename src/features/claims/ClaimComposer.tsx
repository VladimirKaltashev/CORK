import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useAchievementsStore } from '@/entities/achievements/store'
import { useAuthStore } from '@/entities/auth'
import { supabase } from '@/shared/lib/supabase'
import { showToast } from '@/shared/lib/toast'
import type { AchievementCategory, ProofType } from '@/shared/types'
import type { ClaimSubjectType, ClaimType } from '@/entities/claims'
import { buildClaimMeta, defaultSubjectTypeForClaimType } from '@/entities/claims'
import { applyChallengeContextToClaimMeta, buildChallengeThreadValue } from '@/entities/challenges/claimLinking'
import { ClaimDatePicker } from './ClaimDatePicker'
import { formatClaimDate } from './claimDateFormat'
import { ComposerFieldButton, ComposerIcon, ComposerIconButton, ComposerOptions } from './claimComposerControls'
import type { ComposerOption } from './claimComposerControls'
import './ClaimComposer.css'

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

const CLAIM_TYPES: ComposerOption<ClaimType>[] = [
  { value: 'self_achievement', label: 'Моё', icon: 'award', note: 'Личное достижение' },
  { value: 'other_achievement', label: 'Нашёл', icon: 'search', note: 'Чужое достижение' },
  { value: 'fail', label: 'Фейл', icon: 'fail' },
  { value: 'flex', label: 'Flex', icon: 'bolt' },
  { value: 'discovery', label: 'Находка', icon: 'compass', note: 'Полезная вещь или идея' },
  { value: 'debate', label: 'Спорно', icon: 'debate' },
  { value: 'absurd', label: 'Абсурд', icon: 'absurd' },
  { value: 'organization', label: 'Орга/проект', icon: 'project' },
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

const PICKER_TITLES = {
  type: 'Тип заявки',
  thread: 'Хэштег',
  subject: 'О ком или о чём',
  category: 'Раздел архива',
  date: 'Дата события',
}

type Picker = keyof typeof PICKER_TITLES

const isNarrowLayout = () => window.matchMedia?.('(max-width: 720px)').matches ?? false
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
  const dialogRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLElement>(null)
  const pickerTrigger = useRef<HTMLElement | null>(null)
  const focusPickerOnOpen = useRef(false)
  const id = useId()

  const [today] = useState(() => new Date())
  const [picker, setPicker] = useState<Picker | null>(null)
  const [text, setText] = useState('')
  const [claimType, setClaimType] = useState<ClaimType>('self_achievement')
  const [subjectType, setSubjectType] = useState<ClaimSubjectType>('self')
  const [subjectName, setSubjectName] = useState('')
  const initialChallengeThread = challengeId ? buildChallengeThreadValue({ challengeId, challengeTitle }) : ''

  const [customThread, setCustomThread] = useState(initialChallengeThread)
  const [category, setCategory] = useState<AchievementCategory>('other')
  const [year, setYear] = useState(today.getFullYear())
  const [eventDate, setEventDate] = useState<string | null>(null)
  const [proofType, setProofType] = useState<ProofType>('none')
  const [proofValue, setProofValue] = useState<string | undefined>()
  const [submitting, setSubmitting] = useState(false)
  const subjectPristine = useRef(true)

  useEffect(() => {
    const returnFocus = document.activeElement
    const initialFocus = isNarrowLayout() ? dialogRef : textareaRef
    initialFocus.current?.focus({ preventScroll: true })
    return () => {
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true })
    }
  }, [])

  useLayoutEffect(() => {
    if (!picker || !focusPickerOnOpen.current) return
    focusPickerOnOpen.current = false
    pickerRef.current?.focus({ preventScroll: true })
    if (isNarrowLayout()) pickerRef.current?.scrollIntoView({ block: 'nearest' })
  }, [picker])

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

  const closePicker = (restoreFocus = true) => {
    setPicker(null)
    if (restoreFocus) pickerTrigger.current?.focus()
  }

  const togglePicker = (next: Picker, trigger: HTMLElement) => {
    if (picker === next) {
      closePicker()
      return
    }
    pickerTrigger.current = trigger
    focusPickerOnOpen.current = true
    setPicker(next)
  }

  const finishChoice = () => {
    if (isNarrowLayout()) closePicker()
  }

  const handleDialogKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      if (picker) closePicker()
      else onClose()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not([hidden]):not(:disabled), textarea, summary',
    )].filter(element => element.tabIndex >= 0 && (!element.closest('details:not([open])') || element.matches('summary')))
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && (event.target === first || event.target === event.currentTarget)) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  const pickerId = id + '-picker'
  const title = challengeId ? 'Заявка в челлендж' : 'Новая заявка'
  const tagText = customThread.trim().replace(/^#+/, '').trim()
  const tagQuery = tagText.toLocaleLowerCase('ru')
  const tagOptions = HASHTAG_IDEAS.filter(tag => tag.toLocaleLowerCase('ru').includes(tagQuery))
    .map(tag => ({ value: tag, label: tag }))

  let pickerContent: ReactNode
  switch (picker) {
    case 'type':
      pickerContent = <ComposerOptions options={CLAIM_TYPES} value={claimType} onSelect={next => {
        setClaimType(next)
        if (subjectPristine.current) setSubjectType(defaultSubjectTypeForClaimType(next))
        finishChoice()
      }} />
      break
    case 'thread':
      pickerContent = (
        <>
          <p className="claim-composer__hint">Выбери подсказку или впиши свою тему</p>
          {tagOptions.length ? <ComposerOptions options={tagOptions} value={tagText} onSelect={tag => {
            setCustomThread(tag)
            finishChoice()
          }} /> : <p className="claim-composer__hint">Можно оставить свой хэштег</p>}
        </>
      )
      break
    case 'subject':
      pickerContent = <ComposerOptions options={SUBJECT_TYPES} value={subjectType} onSelect={next => {
        subjectPristine.current = false
        setSubjectType(next)
        finishChoice()
      }} />
      break
    case 'category':
      pickerContent = <ComposerOptions options={CATEGORIES} value={category} onSelect={next => {
        setCategory(next)
        finishChoice()
      }} />
      break
    case 'date':
      pickerContent = <ClaimDatePicker value={eventDate} year={year} minYear={MIN_YEAR} today={today} onChange={(date, selectedYear) => {
        setEventDate(date)
        setYear(selectedYear)
      }} />
      break
  }

  return (
    <div className="claim-composer-overlay" onClick={onClose}>
      <div className="claim-composer" data-picker-open={!!picker} role="dialog" aria-modal="true" aria-labelledby={id + '-title'}
        ref={dialogRef} tabIndex={-1} onKeyDown={handleDialogKey} onClick={event => event.stopPropagation()}>
        <header className="claim-composer__header">
          <div className="claim-composer__title">
            <span className="claim-composer__title-mark"><ComposerIcon name="edit" /></span>
            <div>
              <h2 id={id + '-title'}>{title}</h2>
              {challengeTitle && <p>{challengeTitle}</p>}
            </div>
          </div>
          <ComposerIconButton icon="close" label="Закрыть" onClick={onClose} />
        </header>

        <div className="claim-composer__body">
          <div className="claim-composer__fields">
            <label className="claim-composer__label" htmlFor={id + '-text'}>Текст заявки</label>
            <div className="claim-composer__writing">
              <textarea ref={textareaRef} id={id + '-text'} value={text} maxLength={MAX_TEXT} rows={3}
                onChange={event => setText(event.target.value.slice(0, MAX_TEXT))} onKeyDown={handleKeyDown}
                placeholder="Что случилось? Расскажи в нескольких строках." />
              <span className="claim-composer__count">{text.length} / {MAX_TEXT}</span>
            </div>

            <div className="claim-composer__field-grid">
              <ComposerFieldButton label={PICKER_TITLES.type} icon="type" expanded={picker === 'type'} panelId={pickerId}
                onClick={event => togglePicker('type', event.currentTarget)}>
                {CLAIM_TYPES.find(option => option.value === claimType)?.label}
              </ComposerFieldButton>
              <div className="claim-composer__field">
                <label className="claim-composer__label" htmlFor={id + '-thread'}>Хэштег <small>по желанию</small></label>
                <div className="claim-composer__control claim-composer__tag" data-expanded={picker === 'thread'}>
                  <span aria-hidden="true">#</span>
                  <input id={id + '-thread'} value={customThread} placeholder="Своя тема" autoComplete="off"
                    onChange={event => {
                      setCustomThread(event.target.value)
                      if (picker !== 'thread') {
                        pickerTrigger.current = event.currentTarget
                        setPicker('thread')
                      }
                    }} />
                  <button type="button" className="claim-composer__icon-button" aria-label="Подсказки для хэштега"
                    aria-controls={pickerId} aria-expanded={picker === 'thread'}
                    onClick={event => togglePicker('thread', event.currentTarget)}>
                    <ComposerIcon name="down" />
                  </button>
                </div>
              </div>
            </div>

            <details className="claim-composer__details" onToggle={event => {
              if (!event.currentTarget.open && (picker === 'subject' || picker === 'category' || picker === 'date')) closePicker(false)
            }}>
              <summary><ComposerIcon name="down" /> Дополнительные поля</summary>
              <div className="claim-composer__field-grid">
                <ComposerFieldButton label={PICKER_TITLES.subject} icon="person" expanded={picker === 'subject'} panelId={pickerId}
                  onClick={event => togglePicker('subject', event.currentTarget)}>
                  {SUBJECT_TYPES.find(option => option.value === subjectType)?.label}
                </ComposerFieldButton>
                <ComposerFieldButton label={PICKER_TITLES.category} icon="archive" expanded={picker === 'category'} panelId={pickerId}
                  onClick={event => togglePicker('category', event.currentTarget)}>
                  {CATEGORIES.find(option => option.value === category)?.label}
                </ComposerFieldButton>
                {subjectType !== 'self' && (
                  <div className="claim-composer__wide">
                    <label className="claim-composer__label" htmlFor={id + '-subject-name'}>Название или имя</label>
                    <input className="claim-composer__control" id={id + '-subject-name'} value={subjectName}
                      placeholder={SUBJECT_PLACEHOLDERS[subjectType]} onChange={event => setSubjectName(event.target.value)} />
                  </div>
                )}
                <div className="claim-composer__wide">
                  <ComposerFieldButton label={PICKER_TITLES.date} icon="date" expanded={picker === 'date'} panelId={pickerId}
                    onClick={event => togglePicker('date', event.currentTarget)}>
                    {eventDate ? formatClaimDate(eventDate) : year}
                    <small>{eventDate ? 'Точная дата' : 'Только год'}</small>
                  </ComposerFieldButton>
                </div>
              </div>
            </details>

            {proofType === 'photo' && proofValue && (
              <div className="claim-composer__attachment">
                <img src={proofValue} alt="Прикреплённое фото" />
                <ComposerIconButton icon="close" label="Убрать фото" onClick={() => handleProofTypeChange('none')} />
              </div>
            )}
            {proofType === 'url' && (
              <div className="claim-composer__attachment">
                <input type="url" className="claim-composer__control" aria-label="Ссылка для заявки" placeholder="https://…"
                  value={proofValue ?? ''} onChange={event => setProofValue(event.target.value)} />
                <ComposerIconButton icon="close" label="Убрать ссылку" onClick={() => handleProofTypeChange('none')} />
              </div>
            )}
          </div>

          <section className="claim-composer__picker" id={pickerId} ref={pickerRef} tabIndex={-1}
            aria-labelledby={picker ? id + '-picker-title' : undefined} hidden={!picker}>
            {picker && <>
              <header className="claim-composer__picker-header">
                <h3 id={id + '-picker-title'}>{PICKER_TITLES[picker]}</h3>
                <ComposerIconButton icon="close" label="Закрыть панель" onClick={() => closePicker()} />
              </header>
              {pickerContent}
            </>}
          </section>
        </div>

        <footer className="claim-composer__footer">
          <div className="claim-composer__proof">
            <ComposerIconButton icon="photo" label="Прикрепить фото" active={proofType === 'photo'} onClick={() => {
              if (proofType === 'photo') handleProofTypeChange('none')
              else fileInputRef.current?.click()
            }} />
            <ComposerIconButton icon="link" label="Прикрепить ссылку" active={proofType === 'url'}
              onClick={() => handleProofTypeChange(proofType === 'url' ? 'none' : 'url')} />
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageChange} />
          </div>
          <button type="button" className="claim-composer__publish" onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? 'Отправка...' : challengeId ? 'Добавить в челлендж' : 'Опубликовать'}
          </button>
        </footer>
      </div>
    </div>
  )
}
