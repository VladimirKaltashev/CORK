import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { useThemeStore } from '@/entities/theme'
import { SettingsPage } from './SettingsPage'

afterEach(() => useThemeStore.setState(useThemeStore.getInitialState()))

it('saves the background motion preference independently of the cursor trail', () => {
  render(<SettingsPage />)
  const motion = screen.getByRole('checkbox', { name: 'Движение фона' })
  expect(motion).toBeChecked()
  fireEvent.click(motion)
  expect(motion).not.toBeChecked()
  expect(useThemeStore.getState()).toMatchObject({ ambientMotion: false, feedTrail: 'world' })
  expect(screen.queryByText('Вид карточки арены')).not.toBeInTheDocument()
})
