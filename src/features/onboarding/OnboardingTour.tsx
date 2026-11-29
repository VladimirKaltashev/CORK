import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import type { ReactionKind } from '@/entities/reactions'
import { useCreateClaimDialog } from '@/features/claims/createDialog'
import { ROUTES } from '@/shared/constants/routes'
import { ArgumentsIcon, ClownHatIcon, CrownMarkIcon } from '@/shared/ui'
import { shouldShowOnboarding, useOnboardingStore } from './store'
import './onboarding.css'

const steps = [
  {
    title: 'Вынеси историю на суд',
    description: 'Расскажи о достижении, фейле или находке. Добавь фото или ссылку, если они помогут другим разобраться. Заявка сразу появится в ленте, а свои публикации ты найдёшь в «Моих заявках».',
  },
  {
    title: 'Попробуй вынести вердикт',
    description: 'Поддержи заявку короной за один голос или поставь колпак за два. На неделю у тебя 10 голосов. Нажми ещё раз, чтобы снять реакцию.',
  },
  {
    title: 'Объясни свою позицию',
    description: 'Открой «Аргументы» под карточкой и напиши, почему ты так решил. Там же можно добавить нейтральный комментарий. Вердикт относится к заявке.',
  },
] as const

function GuideDialog({ userId }: { userId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [reaction, setReaction] = useState<ReactionKind | null>(null)
  const complete = useOnboardingStore((state) => state.complete)
  const openComposer = useCreateClaimDialog((state) => state.open)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { title, description } = steps[step]
  const last = step === steps.length - 1

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function createClaim() {
    complete(userId)
    if (pathname !== ROUTES.FEED) navigate(ROUTES.FEED)
    openComposer()
  }

  return (
    <dialog
      ref={dialogRef}
      className="cork-onboarding"
      aria-labelledby="cork-onboarding-title"
      onCancel={(event) => {
        event.preventDefault()
        complete(userId)
      }}
    >
      <div className="cork-onboarding__bar">
        <span>Шаг {step + 1} из {steps.length}</span>
        <button type="button" className="cork-btn cork-btn-ghost" onClick={() => complete(userId)}>
          {last ? 'Закрыть' : 'Пропустить'}
        </button>
      </div>

      <div aria-live="polite" className="cork-onboarding__copy">
        <h2 id="cork-onboarding-title">{title}</h2>
        <p>{description}</p>
      </div>

      {step === 1 && (
        <div className="cork-onboarding__example" aria-label="Пример заявки">
          <p>Собрал куб за 12 секунд с первой попытки</p>
          <div className="cork-onboarding__votes">
            <button
              type="button"
              className="cork-btn cork-onboarding__crown"
              aria-pressed={reaction === 'crown'}
              onClick={() => setReaction((current) => current === 'crown' ? null : 'crown')}
            >
              <CrownMarkIcon /> Корона
            </button>
            <button
              type="button"
              className="cork-btn cork-onboarding__clown"
              aria-pressed={reaction === 'clown'}
              onClick={() => setReaction((current) => current === 'clown' ? null : 'clown')}
            >
              <ClownHatIcon /> Колпак
            </button>
          </div>
          <small>Пробный вердикт. Бюджет останется прежним.</small>
        </div>
      )}

      {last && (
        <div className="cork-onboarding__example">
          <div className="cork-onboarding__argument">
            <ArgumentsIcon />
            <span>«Поставил корону за скорость. Есть видео сборки?»</span>
          </div>
        </div>
      )}

      <div className="cork-onboarding__actions">
        {step > 0 && (
          <button type="button" className="cork-btn" onClick={() => setStep(step - 1)}>Назад</button>
        )}
        <button
          type="button"
          className="cork-btn cork-btn-primary"
          onClick={last ? createClaim : () => setStep(step + 1)}
        >
          {last ? 'Создать заявку' : 'Дальше'}
        </button>
      </div>
    </dialog>
  )
}

export function Onboarding({ composerOpen }: { composerOpen: boolean }) {
  const userId = useAuthStore((state) => state.user?.id)
  const activeUserId = useOnboardingStore((state) => state.activeUserId)
  const start = useOnboardingStore((state) => state.start)
  const { pathname } = useLocation()

  useEffect(() => {
    if (userId && pathname === ROUTES.FEED && !composerOpen && shouldShowOnboarding(userId)) {
      start(userId)
    }
  }, [userId, pathname, composerOpen, start])

  if (!userId || activeUserId !== userId || composerOpen) return null
  return <GuideDialog key={userId} userId={userId} />
}
