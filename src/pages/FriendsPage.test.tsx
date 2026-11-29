import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useAuthStore } from '@/entities/auth'
import { useFriendsStore, type FriendRecord } from '@/entities/friends'
import { FriendsPage } from './FriendsPage'

function record(id: string, name: string): FriendRecord {
  return { id, userId: 'me', friendId: name, status: 'pending', createdAt: '', profile: { id: name, name, avatar: null } }
}

afterEach(() => {
  useAuthStore.setState(useAuthStore.getInitialState())
  useFriendsStore.setState(useFriendsStore.getInitialState())
})

describe('FriendsPage', () => {
  it('shows the login entry without exposing cached invitations to a guest', () => {
    useFriendsStore.setState({ currentUserId: 'somebody', outgoing: [record('1', 'Алиса')] })
    render(<MemoryRouter initialEntries={['/friends?tab=sent']}><FriendsPage /></MemoryRouter>)
    expect(screen.queryByText('Алиса')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Войти' })).toHaveAttribute('href', '/login')
  })

  it('opens the linked invitation tab and lets the sender revoke their own invitation', () => {
    const removeRecord = vi.fn().mockResolvedValue(undefined)
    useAuthStore.setState({ user: { id: 'me', name: 'Я', role: 'user', email: 'me@example.org' } })
    useFriendsStore.setState({ currentUserId: 'me', outgoing: [record('1', 'Алиса')], removeRecord })
    render(<MemoryRouter initialEntries={['/friends?tab=sent']}><FriendsPage /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Алиса/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Отозвать' }))
    expect(removeRecord).toHaveBeenCalledWith('1')
    fireEvent.click(screen.getByRole('button', { name: /Входящие/ }))
    expect(screen.getByText('Новых приглашений нет.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Перейти к заявкам друзей/ })).toHaveAttribute('href', '/feed?source=friends')
  })
})
