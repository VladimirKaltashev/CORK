import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { addDays, addMonths, addYears, eachDayOfInterval, endOfMonth, endOfWeek, format, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import { ComposerIconButton } from './claimComposerControls'

const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const dateLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
const daySteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

export const formatClaimDate = (date: string) => dateLabel.format(parseISO(date)).replace(/\sг\.$/, '')
const dateKey = (date: Date) => format(date, 'yyyy-MM-dd')

interface Props {
  value: string | null
  year: number
  minYear: number
  today: Date
  onChange: (date: string | null, year: number) => void
}

export function ClaimDatePicker({ value, year, minYear, today, onChange }: Props) {
  const maxYear = today.getFullYear()
  const [month, setMonth] = useState(() => value ? startOfMonth(parseISO(value)) :
    new Date(year, year === maxYear ? today.getMonth() : 0, 1))
  const [view, setView] = useState<'days' | 'months' | 'years' | 'only-year'>('days')
  const [focusedDay, setFocusedDay] = useState(value ?? dateKey(month))
  const calendarRef = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const monthIndex = month.getMonth()
  const shownYear = month.getFullYear()
  const onlyYear = view === 'only-year'
  const keyToday = dateKey(today)
  const weekOptions = { weekStartsOn: 1 as const }

  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    calendarRef.current?.querySelector<HTMLButtonElement>(pendingFocus.current)?.focus()
    pendingFocus.current = null
  }, [focusedDay, month, view])

  const showMonth = (date: Date, focusDay = false) => {
    const first = startOfMonth(date)
    const key = dateKey(date)
    setMonth(first)
    setFocusedDay(key)
    if (focusDay) pendingFocus.current = '[data-day="' + key + '"]'
    setView('days')
  }

  const chooseDay = (day: Date) => {
    onChange(dateKey(day), day.getFullYear())
  }

  const moveDayFocus = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const delta = daySteps[event.key]
    let next: Date
    if (delta !== undefined) next = addDays(day, delta)
    else if (event.key === 'Home') next = startOfWeek(day, weekOptions)
    else if (event.key === 'End') next = endOfWeek(day, weekOptions)
    else if (event.key === 'PageUp') next = addMonths(day, -1)
    else if (event.key === 'PageDown') next = addMonths(day, 1)
    else return

    event.preventDefault()
    if (next.getFullYear() >= minYear && next.getFullYear() <= maxYear) showMonth(next, true)
  }

  const changeView = (next: typeof view) => {
    if (view === next) {
      setView('days')
      return
    }
    pendingFocus.current = '[data-calendar-choice][aria-pressed="true"]'
    setView(next)
  }

  const navigate = (step: number) => {
    if (view === 'days') showMonth(addMonths(month, step))
    else setMonth(addYears(month, step))
  }

  const selectYear = (next: number) => {
    if (onlyYear) {
      onChange(null, next)
      setMonth(new Date(next, monthIndex, 1))
      return
    }
    setMonth(new Date(next, monthIndex, 1))
    pendingFocus.current = '[data-calendar-choice][aria-pressed="true"]'
    setView('months')
  }

  return (
    <>
      <p className="claim-composer__hint">{onlyYear ? 'Укажи год события' : 'Выбери день или укажи только год'}</p>
      <div className="claim-composer__calendar" ref={calendarRef}>
        {!onlyYear && (
          <div className="claim-composer__calendar-nav">
            <ComposerIconButton icon="left" label={view === 'days' ? 'Предыдущий месяц' : 'Предыдущий год'}
              disabled={shownYear === minYear && (view !== 'days' || monthIndex === 0)} onClick={() => navigate(-1)} />
            <div className="claim-composer__calendar-caption">
              <button type="button" aria-label={'Выбрать месяц, ' + monthNames[monthIndex]} aria-pressed={view === 'months'}
                onClick={() => changeView('months')}>{monthNames[monthIndex]}</button>
              <button type="button" aria-label={'Перейти к году, ' + shownYear} aria-pressed={view === 'years'}
                onClick={() => changeView('years')}>{shownYear}</button>
            </div>
            <ComposerIconButton icon="right" label={view === 'days' ? 'Следующий месяц' : 'Следующий год'}
              disabled={shownYear === maxYear && (view !== 'days' || monthIndex === 11)} onClick={() => navigate(1)} />
          </div>
        )}
        {view === 'days' && (
          <>
            <div className="claim-composer__week" aria-hidden="true">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
            <div className="claim-composer__days" role="group" aria-label="Дни месяца">
              {eachDayOfInterval({ start: startOfWeek(month, weekOptions), end: endOfWeek(endOfMonth(month), weekOptions) }).map(day => {
                const key = dateKey(day)
                if (day.getMonth() !== monthIndex) {
                  return <span key={key} className="claim-composer__calendar-cell is-outside" aria-hidden="true">{day.getDate()}</span>
                }
                return (
                  <button key={key} type="button" className="claim-composer__calendar-cell" data-day={key}
                    aria-label={formatClaimDate(key)} aria-pressed={key === value} aria-current={key === keyToday ? 'date' : undefined}
                    tabIndex={key === focusedDay ? 0 : -1} onClick={() => chooseDay(day)} onKeyDown={event => moveDayFocus(event, day)}>
                    {day.getDate()}
                  </button>
                )
              })}
            </div>
          </>
        )}
        {view === 'months' && (
          <div className="claim-composer__calendar-grid" role="group" aria-label="Месяцы">
            {monthNames.map((name, index) => (
              <button key={name} type="button" className="claim-composer__calendar-cell" data-calendar-choice
                aria-label={name} aria-pressed={index === monthIndex} onClick={() => showMonth(new Date(shownYear, index, 1), true)}>
                {name.slice(0, 3)}
              </button>
            ))}
          </div>
        )}
        {(view === 'years' || onlyYear) && (
          <div className="claim-composer__calendar-grid claim-composer__years" role="group" aria-label="Годы">
            {Array.from({ length: maxYear - minYear + 1 }, (_, index) => maxYear - index).map(option => (
              <button key={option} type="button" className="claim-composer__calendar-cell" data-calendar-choice
                aria-pressed={option === (onlyYear ? year : shownYear)} onClick={() => selectYear(option)}>{option}</button>
            ))}
          </div>
        )}
      </div>
      <div className="claim-composer__calendar-actions">
        <button type="button" className="claim-composer__secondary"
          onClick={() => onlyYear ? showMonth(month, true) : changeView('only-year')}>{onlyYear ? 'К календарю' : 'Только год'}</button>
        <button type="button" className="claim-composer__today" onClick={() => {
          chooseDay(today)
          showMonth(today, true)
        }}>Сегодня</button>
      </div>
    </>
  )
}
