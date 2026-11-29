import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import { useCreateClaimDialog } from '@/features/claims/createDialog'
import { Onboarding } from './OnboardingTour'
import { useOnboardingStore } from './store'

vi.mock('@/shared/lib/supabase', () => ({ supabase: {} }))

const dialogMethods = {
  showModal() { this.setAttribute('open', '') },
  close() { this.removeAttribute('open') },
} satisfies Record<string, (this: HTMLDialogElement) => void>

function signIn(id: string) {
  useAuthStore.setState({ user: { id, name: 'Скаут', email: 'scout@example.test', role: 'user' } })
}

function renderGuide(path = '/feed') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/feed" element={<h1>Лента</h1>} />
        <Route path="/settings" element={<h1>Настройки</h1>} />
      </Routes>
      <Onboarding composerOpen={false} />
    </MemoryRouter>,
  )
}

beforeAll(() => {
  for (const [name, value] of Object.entries(dialogMethods)) {
    Object.defineProperty(HTMLDialogElement.prototype, name, { configurable: true, value })
  }
})

afterAll(() => {
  for (const name of Object.keys(dialogMethods)) {
    Reflect.deleteProperty(HTMLDialogElement.prototype, name)
  }
})

afterEach(() => {
  useAuthStore.setState(useAuthStore.getInitialState())
  useOnboardingStore.setState(useOnboardingStore.getInitialState())
  useCreateClaimDialog.getState().close()
  localStorage.clear()
})

it('lets a signed-in reader try a verdict and open the live composer', () => {
  signIn('first-guide')
  renderGuide()
  expect(screen.getByRole('dialog', { name: 'Вынеси историю на суд' })).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Дальше' }))
  const crown = screen.getByRole('button', { name: 'Корона' })
  const clown = screen.getByRole('button', { name: 'Колпак' })
  fireEvent.click(crown)
  expect(crown).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(clown)
  expect(crown).toHaveAttribute('aria-pressed', 'false')
  expect(clown).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(clown)
  expect(clown).toHaveAttribute('aria-pressed', 'false')

  fireEvent.click(screen.getByRole('button', { name: 'Дальше' }))
  expect(screen.getByRole('dialog', { name: 'Объясни свою позицию' })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Создать заявку' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(useCreateClaimDialog.getState().isOpen).toBe(true)
  expect(localStorage.getItem('cork_onboarding_v2:first-guide')).toBe('1')
})

it('remembers a skipped guide per account and can replay it from another page', () => {
  signIn('returning-guide')
  const { unmount } = renderGuide()
  fireEvent.click(screen.getByRole('button', { name: 'Пропустить' }))
  unmount()

  const returning = renderGuide()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  returning.unmount()

  signIn('another-guide')
  useOnboardingStore.getState().start('another-guide')
  renderGuide('/settings')
  expect(screen.getByRole('dialog', { name: 'Вынеси историю на суд' })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Дальше' }))
  fireEvent.click(screen.getByRole('button', { name: 'Дальше' }))
  fireEvent.click(screen.getByRole('button', { name: 'Создать заявку' }))
  expect(screen.getByRole('heading', { name: 'Лента' })).toBeVisible()
})

it('leaves the feed available to guests and skips automatic help on account pages', () => {
  const { unmount } = renderGuide()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  unmount()

  signIn('account-page-guide')
  renderGuide('/settings')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
