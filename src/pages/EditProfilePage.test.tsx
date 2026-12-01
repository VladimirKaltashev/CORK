import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '@/app/router'
import { useAuthStore } from '@/entities/auth'
import { useProfileStore } from '@/entities/profile'
import { OwnProfile } from '@/features/profile/OwnProfile'
import { ROUTES } from '@/shared/constants/routes'
import { EditProfilePage } from './EditProfilePage'

vi.mock('@/shared/ui', () => ({ CrownIcon: () => <svg />, ClownIcon: () => <svg /> }))

const profile = {
  id: 'scout',
  name: 'Moder',
  bio: 'Собираю кубик',
  avatar: 'data:image/png;base64,AA==',
  registeredAt: '2026-08-04T12:00:00.000Z',
  contacts: { telegram: '@scout' },
}

const updateProfile = vi.fn<ReturnType<typeof useProfileStore.getState>['updateProfile']>()

function ProfileFixture() {
  const saved = useProfileStore(state => state.profiles[profile.id])
  return <OwnProfile profile={saved} crowns={0} clowns={0} rank={null} />
}

function show(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<h1>Вход</h1>} />
        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.MY_PROFILE} element={<ProfileFixture />} />
          <Route path={ROUTES.EDIT_MY_PROFILE} element={<EditProfilePage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('personal profile editing', () => {
  beforeEach(() => {
    useAuthStore.setState({ token: 'session', user: { id: profile.id, name: profile.name, email: 'test@example.com', role: 'user' }, isLoading: false })
    updateProfile.mockReset().mockImplementation(async (id, changes) => {
      useProfileStore.setState({ profiles: { [id]: { ...profile, ...changes } } })
      return true
    })
    useProfileStore.setState({ profiles: { [profile.id]: profile }, updateProfile })
  })

  it('opens the dedicated editor, previews changes and saves them to the profile', async () => {
    show(ROUTES.MY_PROFILE)
    expect(screen.getByRole('link', { name: 'Мои заявки' })).toHaveAttribute('href', '/me')
    expect(screen.queryByRole('button', { name: 'Добавить описание' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Редактировать профиль' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Редактировать профиль' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Имя'), { target: { value: ' Новый автор ' } })
    fireEvent.change(screen.getByLabelText('О себе'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Telegram'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Удалить фото' }))
    const preview = within(screen.getByRole('complementary', { name: 'Предпросмотр' }))
    expect(preview.getByText('Новый автор')).toBeInTheDocument()
    expect(preview.getByText('Описание пока не заполнено')).toBeInTheDocument()
    expect(preview.queryByLabelText('Контакты')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить изменения' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Новый автор' })).toBeInTheDocument()
    expect(updateProfile).toHaveBeenCalledExactlyOnceWith(profile.id, {
      name: 'Новый автор', bio: undefined, avatar: null, contacts: undefined,
    })
    expect(useAuthStore.getState().user?.name).toBe('Новый автор')
  })

  it('keeps the original profile after cancelling a draft', () => {
    show(ROUTES.EDIT_MY_PROFILE)
    fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Черновик' } })
    fireEvent.click(screen.getByRole('link', { name: 'Отмена' }))
    expect(screen.getByRole('heading', { name: 'Moder' })).toBeInTheDocument()
    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('redirects anonymous visitors opening the editor directly', () => {
    useAuthStore.setState({ token: null, user: null })
    show(ROUTES.EDIT_MY_PROFILE)
    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
  })
})
