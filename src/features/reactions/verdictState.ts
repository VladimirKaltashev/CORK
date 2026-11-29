export type VerdictAvatarState =
  | 'neutral'
  | 'crown-lean'
  | 'crown-major'
  | 'contested'
  | 'clown-lean'
  | 'clown-major'
  | 'clown-overwhelming'

export function getVerdictAvatarState(crowns: number, clowns: number): VerdictAvatarState {
  const total = crowns + clowns
  if (total === 0) return 'neutral'
  if (crowns === clowns) return 'contested'

  const crownShare = crowns / total
  if (crownShare >= 0.75) return 'crown-major'
  if (crownShare > 0.5) return 'crown-lean'
  if (crownShare <= 0.2) return 'clown-overwhelming'
  if (crownShare <= 0.35) return 'clown-major'
  return 'clown-lean'
}

export function getVerdictAvatarLabel(state: VerdictAvatarState): string {
  switch (state) {
    case 'neutral':
      return 'Нет голосов'
    case 'crown-lean':
      return 'Претендент'
    case 'crown-major':
      return 'Король арены'
    case 'contested':
      return 'Шаткая корона'
    case 'clown-lean':
      return 'Корона пала'
    case 'clown-major':
      return 'Трон потерян'
    case 'clown-overwhelming':
      return 'Король клоунов'
  }
}
