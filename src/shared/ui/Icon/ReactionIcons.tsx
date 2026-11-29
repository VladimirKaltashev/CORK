import clownHatMask from '@/assets/icons/clown-hat-icons8.png'
import commentsMask from '@/assets/icons/comments-icons8.png'
import crownMask from '@/assets/icons/crown-icons8.png'
import { useId } from 'react'

type IconProps = React.SVGProps<SVGSVGElement>

function MaskedAssetIcon({ source, className, style, ...props }: IconProps & { source: string }) {
  const maskId = useId().replace(/:/g, '')

  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...props}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" style={{ maskType: 'alpha' }}>
          <image href={source} width="24" height="24" />
        </mask>
      </defs>
      <rect width="24" height="24" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}

export function CrownMarkIcon(props: IconProps) {
  return <MaskedAssetIcon source={crownMask} {...props} />
}

export function ArgumentsIcon(props: IconProps) {
  return <MaskedAssetIcon source={commentsMask} {...props} />
}

export function ClownHatIcon(props: IconProps) {
  return <MaskedAssetIcon source={clownHatMask} {...props} />
}
