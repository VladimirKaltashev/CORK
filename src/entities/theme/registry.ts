export const THEME_REGISTRY = [
  {
    id: 'obsidian',
    name: 'Obsidian Blood',
    description: 'Полевой журнал. Графитовая бумага, светлые чернила и рубиновые жилы по краям листов.',
  },
  {
    id: 'acid',
    name: 'Acid Pop',
    description: 'Городской эфир. Ночной мегаполис, зелёные экраны и цифровые сигналы.',
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    description: 'Чертёжная мастерская. Светлая координатная сетка, кобальтовая тушь и точные шкалы.',
  },
] as const

export type Theme = (typeof THEME_REGISTRY)[number]['id']

export const DEFAULT_THEME: Theme = 'obsidian'

export function resolveTheme(input: string | null | undefined): Theme {
  const id = input?.toLowerCase()
  if (id === 'light') return 'blueprint'
  return THEME_REGISTRY.find((theme) => theme.id === id)?.id ?? DEFAULT_THEME
}
