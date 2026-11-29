import type { ReactionKind } from '@/entities/reactions'

import { useThemeStore } from '@/entities/theme'

export function VerdictHeadpiece({ kind }: { kind: ReactionKind }) {
  const acid = useThemeStore((state) => state.theme === 'acid')
  if (acid) {
    return kind === 'crown' ? (
      <svg className="cork-headpiece-art acid-crown" viewBox="0 0 100 48" aria-hidden="true">
        <path fill="#112c26" stroke="#81e9ba" strokeWidth="2.2" d="M7 11 31 26 50 4l19 22 24-15-9 25H16Z"/>
        <path fill="none" stroke="#c2ffe0" strokeWidth="3" d="m15 16 17 14 18-19 18 19 17-14M16 42h68"/>
        <path fill="#55d6a5" d="M4 7h7v7H4zm42-6h8v7h-8zm43 6h7v7h-7z"/>
        <path fill="#dcffed" d="m50 23 5 5-5 5-5-5z"/>
      </svg>
    ) : (
      <svg className="cork-headpiece-art acid-jester" viewBox="0 0 100 48" aria-hidden="true">
        <g fill="none" stroke="#dfb688" strokeWidth="4" strokeLinejoin="bevel">
          <path d="M8 32V16l12-8 18 9 8 18m9 0 11-18 14-3 11 9v12"/>
        </g>
        <path fill="#263735" stroke="#ccd9cc" strokeWidth="2" d="m24 29 51 1-5 12H29Z"/>
        <path stroke="#e9ae81" strokeWidth="3" d="M34 36h8m3 0h8m3 0h8"/>
        <g fill="#ffb281"><rect x="2" y="28" width="12" height="12" rx="4"/><rect x="85" y="32" width="12" height="12" rx="4"/></g>
      </svg>
    )
  }
  if (kind === 'clown') {
    // A folded fool's cap. The unequal tails hang below the brim and end in bells.
    return (
      <svg className="cork-headpiece-art feed-fools-cap" viewBox="0 0 100 48" aria-hidden="true">
        <path fill="var(--cap-shadow)" d="M6 34C8 5 25 0 42 12l14 13C72 2 92 13 94 36 83 22 77 24 71 39H27C26 17 18 11 6 34Z"/>
        <path fill="var(--cap-cloth)" d="M7 31C18-1 37 0 52 19l9 15-32 5C29 17 18 8 7 31Z"/>
        <path fill="var(--cap-light)" d="M15 15C24 1 35 6 42 11 29 9 27 17 29 24Z"/>
        <path fill="var(--cap-light)" d="M53 25c12-17 27-16 33-7-15-5-18 10-16 19l-16 1Z"/>
        <path fill="var(--cap-shadow)" stroke="var(--cap-light)" strokeWidth="1.6" d="M26 34q22-4 46 0l-2 8q-21-4-42 0Z"/>
        <g fill="var(--cap-bell)"><circle cx="6" cy="36" r="5.5"/><circle cx="94" cy="38" r="5.5"/></g>
      </svg>
    )
  }

  return (
    <svg className="cork-headpiece-art feed-regalia" viewBox="0 0 100 48" aria-hidden="true">
      <path fill="var(--metal-shadow)" stroke="var(--metal-light)" strokeWidth="1.6" d="M4 9l26 16L50 2l20 23L96 9l-9 34H13Z"/>
      <path fill="var(--metal-main)" d="m5 10 25 16 20-23 20 23 25-16-12 27H17Z"/>
      <path fill="var(--metal-light)" d="m5 10 17 22 8-6zm45-7-1 27-11-12zm45 7L77 32l-7-6Z"/>
      <path fill="var(--metal-shadow)" d="m50 6 12 14-12 10Z"/>
      <path fill="var(--metal-light)" d="M13 39h74l-2 6H15Z"/>
      <path fill="var(--cork-brand)" stroke="var(--metal-light)" strokeWidth="1.5" d="m50 28 7 7-7 8-7-8Z"/>
    </svg>
  )
}
