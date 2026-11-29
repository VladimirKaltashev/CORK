import type { CSSProperties } from 'react'
import curiousScout from '@/assets/avatars/scout-curious.png'
import proudScout from '@/assets/avatars/scout-proud.png'
import sadScout from '@/assets/avatars/scout-sad.png'
import type { ReactionKind } from '@/entities/reactions'
import { VerdictHeadpiece } from './VerdictHeadpiece'
import { getVerdictAvatarLabel, getVerdictAvatarState } from './verdictState'
import type { VerdictAvatarState } from './verdictState'

export interface VerdictAvatarAnchors {
  faceX: number
  faceY: number
  crownX: number
  crownY: number
}

export interface AvatarRenderProfile {
  id: string
  baseAsset?: string
  expressionAssets?: Partial<Record<VerdictAvatarState, string>>
  anchors?: Partial<VerdictAvatarAnchors>
  canvasColor?: string
  headroom?: number
  fit?: 'cover' | 'contain'
}

interface VerdictAvatarProps {
  gesture?: { kind: ReactionKind | null; sequence: number }
  avatar: string | null
  name: string
  crowns: number
  clowns: number
  anchors?: Partial<VerdictAvatarAnchors>
  renderProfile?: AvatarRenderProfile
  stateOverride?: VerdictAvatarState
}

export function VerdictAvatar({
  gesture,
  avatar,
  name,
  crowns,
  clowns,
  anchors,
  renderProfile,
  stateOverride,
}: VerdictAvatarProps) {
  const state = stateOverride ?? getVerdictAvatarState(crowns, clowns)
  const label = getVerdictAvatarLabel(state)
  const resolvedAnchors = { ...renderProfile?.anchors, ...anchors }
  const source = renderProfile?.expressionAssets?.[state]
    ?? avatar
    ?? renderProfile?.baseAsset

  const isScout = !source
  const sad = state.startsWith('clown')
  const scoutPortrait = sad ? sadScout : state.startsWith('crown') ? proudScout : curiousScout
  const fit = renderProfile?.fit ?? (avatar ? 'cover' : 'contain')
  // Unknown photos get a piece on the frame. Face adornments require known landmarks.
  const hasFace = isScout || (resolvedAnchors.faceX != null && resolvedAnchors.faceY != null)
  const headpiece = state === 'neutral' ? null : state.startsWith('clown') ? 'clown' : 'crown'
  const anchorStyles = {
    '--cork-avatar-face-x': `${resolvedAnchors.faceX ?? 50}%`,
    '--cork-avatar-face-y': `${resolvedAnchors.faceY ?? (isScout ? 43 : 56)}%`,
    '--cork-avatar-crown-x': `${resolvedAnchors.crownX ?? 50}%`,
    '--cork-avatar-crown-y': `${resolvedAnchors.crownY ?? (isScout ? 11 : 0)}%`,
    '--cork-avatar-canvas': renderProfile?.canvasColor ?? 'var(--feed-portrait-bg)',
    '--cork-avatar-headroom': `${renderProfile?.headroom ?? 24}px`,
    '--cork-avatar-fit': fit,
  } as CSSProperties

  return (
    <div
      className={`cork-verdict-avatar cork-verdict-avatar--${state}`}
      aria-label={`${name}: ${label}. Корон ${crowns}, клоунов ${clowns}`}
      data-avatar-profile={renderProfile?.id ?? (isScout ? 'cork-scout' : 'uploaded')}
      style={anchorStyles}
    >
      <div className="cork-verdict-avatar__stage" aria-hidden="true">
        <div className="cork-avatar-figure" key={gesture?.sequence ?? 0} data-gesture={gesture ? gesture.kind ?? 'release' : undefined}>
          <div className="cork-verdict-avatar__portrait">
            <img src={source ?? scoutPortrait} alt="" />
          </div>
          <div className="cork-verdict-avatar__status-layer" style={anchorStyles}>
            {headpiece && (
              <span className="cork-avatar-headpiece" data-kind={headpiece}>
                <VerdictHeadpiece kind={headpiece} />
              </span>
            )}
            <span className="cork-verdict-avatar__face-layer">
              {hasFace && state.startsWith('clown') && <i className="cork-avatar-nose" />}
            </span>
          </div>
        </div>
      </div>
      <span className="cork-verdict-avatar__label" aria-hidden="true">{label}</span>
    </div>
  )
}
