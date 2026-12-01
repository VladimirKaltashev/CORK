import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ClaimComposer } from './ClaimComposer'

const addAchievement = vi.hoisted(() => vi.fn())
vi.mock('@/entities/achievements/store', () => ({ useAchievementsStore: () => ({ addAchievement }) }))
vi.mock('@/entities/auth', () => ({ useAuthStore: () => ({ user: { id: 'author', name: 'Автор' } }) }))
vi.mock('@/shared/lib/toast', () => ({ showToast: vi.fn() }))

describe('feed composer', () => {
  beforeEach(() => addAchievement.mockReset().mockResolvedValue({ id: 'claim' }))

  it('submits plain text with default metadata and no hashtag', async () => {
    const close = vi.fn()
    render(<ClaimComposer onClose={close} />)
    expect(screen.queryByText('Ветка карточки')).toBeNull()
    expect(screen.getByText('Дополнительные поля').closest('details')).not.toHaveAttribute('open')
    fireEvent.change(screen.getByLabelText('Текст заявки'), { target: { value: 'Собрал куб за 12 секунд' } })
    fireEvent.click(screen.getByRole('button', { name: 'Опубликовать' }))
    await waitFor(() => expect(close).toHaveBeenCalledOnce())
    expect(addAchievement.mock.calls[0][0].meta).toEqual({ claim_type: 'self_achievement', subject_type: 'self' })
  })

  it('stores a typed hashtag in the existing thread and respects optional details', async () => {
    render(<ClaimComposer onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Текст заявки'), { target: { value: 'Полезная находка' } })
    fireEvent.click(screen.getByRole('button', { name: 'Тип заявки' }))
    fireEvent.click(within(screen.getByRole('region', { name: 'Тип заявки' })).getByRole('button', { name: /Находка/ }))
    fireEvent.change(screen.getByLabelText(/Хэштег/), { target: { value: '#кубинг' } })
    fireEvent.click(screen.getByText('Дополнительные поля'))
    fireEvent.change(screen.getByLabelText('Название или имя'), { target: { value: 'Клуб' } })
    fireEvent.click(screen.getByRole('button', { name: 'Раздел архива' }))
    fireEvent.click(screen.getByRole('button', { name: 'Спорт' }))
    fireEvent.click(screen.getByRole('button', { name: 'Опубликовать' }))
    await waitFor(() => expect(addAchievement).toHaveBeenCalledWith(expect.objectContaining({
      category: 'sport', meta: { claim_type: 'discovery', subject_type: 'project', subject_name: 'Клуб', thread: 'кубинг' },
    })))
  })

  it('saves a precise date and can switch the draft back to a year', async () => {
    render(<ClaimComposer onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Текст заявки'), { target: { value: 'Заявка с датой' } })
    fireEvent.click(screen.getByText('Дополнительные поля'))
    fireEvent.click(screen.getByRole('button', { name: 'Дата события' }))
    const calendar = within(screen.getByRole('region', { name: 'Дата события' }))
    fireEvent.click(calendar.getByRole('button', { name: /Перейти к году/ }))
    fireEvent.click(calendar.getByRole('button', { name: '2020' }))
    fireEvent.click(calendar.getByRole('button', { name: 'Февраль' }))
    fireEvent.click(calendar.getByRole('button', { name: '29 февраля 2020' }))
    fireEvent.click(screen.getByRole('button', { name: 'Опубликовать' }))
    await waitFor(() => expect(addAchievement).toHaveBeenLastCalledWith(expect.objectContaining({
      year: 2020, meta: { claim_type: 'self_achievement', subject_type: 'self', event_date: '2020-02-29' },
    })))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Опубликовать' })).toBeEnabled())
    fireEvent.click(calendar.getByRole('button', { name: 'Только год' }))
    fireEvent.click(calendar.getByRole('button', { name: '2019' }))
    fireEvent.click(screen.getByRole('button', { name: 'Опубликовать' }))
    await waitFor(() => expect(addAchievement).toHaveBeenLastCalledWith(expect.objectContaining({
      year: 2019, meta: { claim_type: 'self_achievement', subject_type: 'self' },
    })))
  })

  it('closes a picker before closing the dialog on Escape', () => {
    const close = vi.fn()
    render(<ClaimComposer onClose={close} />)
    const typeButton = screen.getByRole('button', { name: 'Тип заявки' })
    fireEvent.click(typeButton)
    fireEvent.keyDown(screen.getByRole('region', { name: 'Тип заявки' }), { key: 'Escape' })
    expect(typeButton).toHaveFocus()
    expect(close).not.toHaveBeenCalled()
    fireEvent.keyDown(typeButton, { key: 'Escape' })
    expect(close).toHaveBeenCalledOnce()
  })
})
