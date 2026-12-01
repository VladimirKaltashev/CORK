import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VerdictAvatar } from './VerdictAvatar'
import { getVerdictAvatarLabel, getVerdictAvatarState, getVerdictResult } from './verdictState'

describe('getVerdictAvatarState', () => {
  it('maps empty and even verdicts to passive states', () => {
    expect(getVerdictAvatarState(0, 0)).toBe('neutral')
    expect(getVerdictAvatarState(4, 4)).toBe('contested')
  })

  it('maps a strong crown verdict to the large crown state', () => {
    expect(getVerdictAvatarState(9, 1)).toBe('crown-major')
  })

  it('adds stronger clown attributes as crown share drops', () => {
    expect(getVerdictAvatarState(4, 6)).toBe('clown-lean')
    expect(getVerdictAvatarState(3, 7)).toBe('clown-major')
    expect(getVerdictAvatarState(2, 8)).toBe('clown-overwhelming')
    expect(getVerdictAvatarState(0, 1)).toBe('clown-overwhelming')
  })

  it('uses live verdict labels without duplicating reaction counts', () => {
    expect(getVerdictAvatarLabel('neutral')).toBe('Нет голосов')
    expect(getVerdictAvatarLabel('crown-major')).toBe('Король арены')
    expect(getVerdictAvatarLabel('crown-lean')).toBe('Претендент')
    expect(getVerdictAvatarLabel('contested')).toBe('Шаткая корона')
    expect(getVerdictAvatarLabel('clown-lean')).toBe('Корона пала')
    expect(getVerdictAvatarLabel('clown-major')).toBe('Трон потерян')
    expect(getVerdictAvatarLabel('clown-overwhelming')).toBe('Король клоунов')
  })
})

describe('getVerdictResult', () => {
  it.each([
    [0, 0, 'Нет голосов', null],
    [20, 80, 'Король клоунов', '80%'],
    [21, 79, 'Трон потерян', '79%'],
    [35, 65, 'Трон потерян', '65%'],
    [36, 64, 'Корона пала', '64%'],
    [50, 50, 'Шаткая корона', '50/50'],
    [51, 49, 'Претендент', '51%'],
    [75, 25, 'Король арены', '75%'],
  ] as const)('presents the established verdict for %i:%i', (crowns, clowns, title, share) => {
    expect(getVerdictResult(crowns, clowns)).toMatchObject({ title, share })
  })
})


describe('VerdictAvatar', () => {
  it('renders a verdict label without duplicating reaction counts', () => {
    render(<VerdictAvatar avatar={null} name="Григорий" crowns={1} clowns={3} />)

    expect(screen.getByText('Трон потерян')).toBeInTheDocument()
    expect(screen.queryByText(/👑/)).not.toBeInTheDocument()
    expect(screen.queryByText(/🤡/)).not.toBeInTheDocument()
  })

  it('switches the scout portrait when the verdict changes', () => {
    const { container, rerender } = render(<VerdictAvatar avatar={null} name="Скаут" crowns={0} clowns={0} />)
    expect(container.querySelector('img')?.getAttribute('src')).toContain('scout-curious')
    rerender(<VerdictAvatar avatar={null} name="Скаут" crowns={1} clowns={0} />)
    expect(container.querySelector('img')?.getAttribute('src')).toContain('scout-proud')
    rerender(<VerdictAvatar avatar={null} name="Скаут" crowns={1} clowns={2} />)
    expect(container.querySelector('img')?.getAttribute('src')).toContain('scout-sad')
  })

  it('renders the clown king state as a verdict mark', () => {
    render(<VerdictAvatar avatar={null} name="Григорий" crowns={0} clowns={1} />)

    expect(screen.getByText('Король клоунов')).toBeInTheDocument()
    expect(screen.getByLabelText(/Григорий: Король клоунов/)).toBeInTheDocument()
  })

  it('accepts face and crown anchors for future custom avatars', () => {
    const { container } = render(
      <VerdictAvatar
        avatar="/custom-avatar.png"
        name="Григорий"
        crowns={1}
        clowns={1}
        anchors={{ faceX: 48, faceY: 42, crownX: 52, crownY: 7 }}
        renderProfile={{ id: 'custom', canvasColor: '#f2efe8', headroom: 30 }}
      />,
    )

    expect(container.querySelector('.cork-verdict-avatar')).toHaveStyle({
      '--cork-avatar-canvas': '#f2efe8',
      '--cork-avatar-headroom': '30px',
    })
    expect(container.querySelector('.cork-verdict-avatar__status-layer')).toHaveStyle({
      '--cork-avatar-face-x': '48%',
      '--cork-avatar-face-y': '42%',
      '--cork-avatar-crown-x': '52%',
      '--cork-avatar-crown-y': '7%',
    })
    expect(container.querySelector('.cork-verdict-avatar__face-layer')).toBeInTheDocument()
  })

  it('applies a nose only to portraits with known face coordinates', () => {
    const { container, rerender } = render(<VerdictAvatar avatar={null} name="Саша" crowns={0} clowns={1} />)
    expect(container.querySelector('img')?.getAttribute('src')).toContain('scout-sad')
    expect(container.querySelector('.feed-fools-cap')).toBeInTheDocument()
    expect(container.querySelector('.cork-avatar-nose')).toBeInTheDocument()
    expect(container.querySelector('[data-kind="clown"]')).toBeInTheDocument()
    rerender(<VerdictAvatar avatar="/photo.jpg" name="Саша" crowns={0} clowns={1} />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/photo.jpg')
    expect(container.querySelector('.cork-avatar-nose')).toBeNull()
    expect(container.querySelector('[data-kind="clown"]')).toBeInTheDocument()
    rerender(<VerdictAvatar avatar="/photo.jpg" name="Саша" crowns={0} clowns={0} />)
    expect(container.querySelector('.cork-avatar-headpiece')).toBeNull()
  })

  it('selects a server-defined expression asset for a unique avatar profile', () => {
    const { container } = render(
      <VerdictAvatar
        avatar="/avatar-base.png"
        name="Григорий"
        crowns={3}
        clowns={7}
        renderProfile={{
          id: 'user-avatar-v2',
          expressionAssets: { 'clown-major': '/avatar-amused.png' },
        }}
      />,
    )

    expect(container.querySelector('img')).toHaveAttribute('src', '/avatar-amused.png')
    expect(container.querySelector('[data-avatar-profile="user-avatar-v2"]')).toBeInTheDocument()
  })
})
