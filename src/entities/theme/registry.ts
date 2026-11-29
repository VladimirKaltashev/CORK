export type ThemeStatus = 'default' | 'available' | 'planned' | 'deprecated'

interface ThemeDefinition {
  id: string
  name: string
  description: string
  status: ThemeStatus
  designTraits?: readonly string[]
}

export const THEME_REGISTRY = [
  {
    id: 'obsidian',
    name: 'Obsidian Blood',
    description: 'Полевой журнал. Графитовая бумага, светлые чернила и рубиновые жилы по краям листов.',
    status: 'default',
    designTraits: [
      'graphite journal stock',
      'mineral seams at the sheet edge',
      'topographic contours',
      'editorial serif headings',
      'strong verdict accents',
      'crown/clown as social judgment',
    ],
  },
  {
    id: 'acid',
    name: 'Acid Pop',
    description: 'Городской эфир. Ночной мегаполис, зелёные экраны и цифровые сигналы.',
    status: 'available',
    designTraits: [
      'phosphor green on carbon',
      'sharp forms, zero radius',
      'monospace typography',
      'grid background with scanlines',
      'HUD corner decorations',
      'binary cursor trail',
    ],
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    description: 'Чертёжная мастерская. Светлая координатная сетка, кобальтовая тушь и точные шкалы.',
    status: 'available',
    designTraits: [
      'white/off-white technical paper',
      'blueprint blue lines',
      'grid/measurement marks',
      'precise borders',
      'stamped controls',
      'airy layout',
    ],
  },
  {
    id: 'bubblegum',
    name: 'Bubblegum',
    description: 'Soft expressive world — gum, candy, warm social energy',
    status: 'planned',
    designTraits: [
      'pastel pink/blue/lavender/cream',
      'large radii, pill controls',
      'soft shadows',
      'friendly cards',
      'must keep contrast and structure',
    ],
  },
  {
    id: 'tribunal-paper',
    name: 'Tribunal Paper',
    description: 'Paper/court/archive world — public judgment, record, verdict sheet',
    status: 'planned',
    designTraits: [
      'paper-like surfaces',
      'black typography',
      'red stamps/marks',
      'thin rules',
      'table/archive structure',
      'serious editorial feeling',
    ],
  },
] as const satisfies readonly ThemeDefinition[]

export type ThemeMetadata = (typeof THEME_REGISTRY)[number]
export type Theme = ThemeMetadata['id']

export const DEFAULT_THEME: Theme = 'obsidian'

export const LEGACY_THEME_MAP: Record<string, Theme> = {
  dark: 'obsidian',
  light: 'blueprint',
  system: 'obsidian',
}

export function getThemeMetadata(id: Theme): ThemeMetadata | undefined {
  return THEME_REGISTRY.find((t) => t.id === id)
}

export function getSelectableThemes(): ThemeMetadata[] {
  return THEME_REGISTRY.filter((t) => t.status === 'default' || t.status === 'available')
}

export function isThemeSelectable(id: Theme): boolean {
  const meta = getThemeMetadata(id)
  return meta?.status === 'default' || meta?.status === 'available'
}

export function resolveTheme(input: string | null | undefined): Theme {
  if (!input) return DEFAULT_THEME
  const normalized = input.toLowerCase()
  if (LEGACY_THEME_MAP[normalized]) return LEGACY_THEME_MAP[normalized]
  const valid = THEME_REGISTRY.find((t) => t.id === normalized)
  return valid ? valid.id : DEFAULT_THEME
}
