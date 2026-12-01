import { parseISO } from 'date-fns'

const dateLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export const formatClaimDate = (date: string) => dateLabel.format(parseISO(date)).replace(/\sг\.$/, '')
