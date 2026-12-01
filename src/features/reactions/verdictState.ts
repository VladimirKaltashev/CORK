export function getVerdictResult(crownScore: number, clownScore: number) {
  const totalScore = crownScore + clownScore
  const crownShare = totalScore ? (crownScore / totalScore) * 100 : 50
  const roundedCrownShare = Math.round(crownShare)
  const leader = totalScore === 0 ? 'empty' : crownScore === clownScore ? 'tie' : crownScore > clownScore ? 'crown' : 'clown'
  const crownPercent = formatVoteShare(crownShare, roundedCrownShare)
  const clownPercent = formatVoteShare(100 - crownShare, 100 - roundedCrownShare)
  const title = getVerdictAvatarLabel(getVerdictAvatarState(crownScore, clownScore))
  const share = { empty: null, tie: '50/50', crown: crownPercent, clown: clownPercent }[leader]

  return { title, share, crownShare, crownPercent, clownPercent, leader }
}

function formatVoteShare(share: number, rounded: number): string {
  if (rounded === 100 && share < 100) return '>99%'
  if (rounded === 0 && share > 0) return '<1%'
  if (rounded === 50 && share !== 50) return share > 50 ? '>50%' : '<50%'
  return `${rounded}%`
}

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
