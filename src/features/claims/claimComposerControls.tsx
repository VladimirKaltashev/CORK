import { useId } from 'react'
import type { KeyboardEvent, MouseEventHandler, ReactNode } from 'react'

const paths = {
  edit: 'M13 5H5v14h14v-8M11 13l1-4 6-6 3 3-6 6-4 1Z',
  close: 'm6 6 12 12M18 6 6 18',
  down: 'm6 9 6 6 6-6',
  left: 'm14 6-6 6 6 6',
  right: 'm10 6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  date: 'M5 5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm3-2v4m8-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2',
  type: 'm12 3 9 9-9 9-9-9 9-9Zm0 5 4 4-4 4-4-4 4-4Z',
  person: 'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
  archive: 'M4 8v12h16V8M3 4h18v4H3Zm6 8h6',
  award: 'M17 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-8 4-2 8 5-3 5 3-2-8',
  search: 'M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0ZM15 15l5 5',
  fail: 'M5 17h5l3-9 2 5h4M5 21h14',
  bolt: 'm13 3-7 11h6l-1 7 7-11h-6l1-7Z',
  compass: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-5-3-2 4-4 2 2-4 4-2Z',
  debate: 'M4 5h16v12H9l-5 4V5Zm4 5h8m-8 3h5',
  absurd: 'm12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z',
  project: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9v9m-8-13.5 8 4.5 8-4.5',
  photo: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm5 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm-6 8 4-3 3 2 4-5 5 5',
  link: 'm10 13 4-4m-6 7-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 8a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-1 1',
} as const

export type ComposerIconName = keyof typeof paths

export function ComposerIcon({ name }: { name: ComposerIconName }) {
  return (
    <svg className="claim-composer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export function ComposerIconButton({ icon, label, onClick, active, disabled }: {
  icon: ComposerIconName
  label: string
  onClick: MouseEventHandler<HTMLButtonElement>
  active?: boolean
  disabled?: boolean
}) {
  return (
    <button type="button" className="claim-composer__icon-button" aria-label={label} title={label}
      aria-pressed={active} disabled={disabled} onClick={onClick}>
      <ComposerIcon name={icon} />
    </button>
  )
}

export function ComposerFieldButton({ label, icon, expanded, panelId, onClick, children }: {
  label: string
  icon: ComposerIconName
  expanded: boolean
  panelId: string
  onClick: MouseEventHandler<HTMLButtonElement>
  children: ReactNode
}) {
  const valueId = useId()
  return (
    <div className="claim-composer__field">
      <span className="claim-composer__label">{label}</span>
      <button type="button" className="claim-composer__control" aria-label={label} aria-expanded={expanded}
        aria-controls={panelId} aria-describedby={valueId} onClick={onClick}>
        <ComposerIcon name={icon} />
        <span className="claim-composer__value" id={valueId}>{children}</span>
        <ComposerIcon name="down" />
      </button>
    </div>
  )
}

export interface ComposerOption<Value extends string> {
  value: Value
  label: string
  icon?: ComposerIconName
  note?: string
}

export function ComposerOptions<Value extends string>({ options, value, onSelect }: {
  options: readonly ComposerOption<Value>[]
  value: Value
  onSelect: (value: Value) => void
}) {
  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const buttons = [...event.currentTarget.querySelectorAll('button')]
    const current = buttons.findIndex(button => button === event.target)
    if (current < 0) return
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    buttons[(current + step + buttons.length) % buttons.length].focus()
  }

  return (
    <div className="claim-composer__options" onKeyDown={moveFocus}>
      {options.map(option => (
        <button type="button" key={option.value} className="claim-composer__option"
          aria-pressed={option.value === value} onClick={() => onSelect(option.value)}>
          {option.icon && <ComposerIcon name={option.icon} />}
          <span>
            <strong>{option.label}</strong>
            {option.note && <small>{option.note}</small>}
          </span>
          <ComposerIcon name="check" />
        </button>
      ))}
    </div>
  )
}
