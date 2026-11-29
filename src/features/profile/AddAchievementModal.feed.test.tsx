import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AddAchievementModal } from './AddAchievementModal'

const addAchievement = vi.hoisted(() => vi.fn())
vi.mock('@/entities/achievements/store', () => ({ useAchievementsStore: () => ({ addAchievement }) }))
vi.mock('@/entities/auth', () => ({ useAuthStore: () => ({ user: { id: 'author', name: 'Автор' } }) }))
vi.mock('@/entities/profile', () => ({ useProfileStore: () => undefined }))
vi.mock('@/shared/ui', () => ({ CalendarIcon: () => <svg />, CategoryIcon: () => <svg /> }))
vi.mock('@/shared/lib/toast', () => ({ showToast: vi.fn() }))

describe('feed composer', () => {
  beforeEach(() => addAchievement.mockReset().mockResolvedValue({ id: 'claim' }))

  it('submits plain text with default metadata and no hashtag', async () => {
    const close = vi.fn()
    render(<AddAchievementModal feed onClose={close} />)
    expect(screen.queryByText('Ветка карточки')).toBeNull()
    expect(screen.getByText('Дополнительные поля').closest('details')).not.toHaveAttribute('open')
    fireEvent.change(screen.getByLabelText('Текст заявки'), { target: { value: 'Собрал куб за 12 секунд' } })
    fireEvent.click(screen.getByRole('button', { name: 'Отправить на проверку' }))
    await waitFor(() => expect(close).toHaveBeenCalledOnce())
    expect(addAchievement.mock.calls[0][0].meta).toEqual({ claim_type: 'self_achievement', subject_type: 'self' })
  })

  it('stores a typed hashtag in the existing thread and respects optional details', async () => {
    render(<AddAchievementModal feed onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Текст заявки'), { target: { value: 'Полезная находка' } })
    fireEvent.change(screen.getByLabelText('Тип заявки'), { target: { value: 'discovery' } })
    fireEvent.change(screen.getByLabelText(/Хэштег/), { target: { value: '#кубинг' } })
    fireEvent.click(screen.getByText('Дополнительные поля'))
    fireEvent.change(screen.getByLabelText('Название или имя'), { target: { value: 'Клуб' } })
    fireEvent.change(screen.getByLabelText('Раздел архива'), { target: { value: 'sport' } })
    fireEvent.click(screen.getByRole('button', { name: 'Отправить на проверку' }))
    await waitFor(() => expect(addAchievement).toHaveBeenCalledWith(expect.objectContaining({
      category: 'sport', meta: { claim_type: 'discovery', subject_type: 'project', subject_name: 'Клуб', thread: 'кубинг' },
    })))
  })
})
