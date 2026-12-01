import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { ToastContainer } from '@/shared/ui/Toast'
import { Onboarding } from '@/features/onboarding'
import { ClaimComposer } from '@/features/claims/ClaimComposer'
import { useAuthStore } from '@/entities/auth'
import { useCreateClaimDialog } from '@/features/claims/createDialog'
import { CursorSmear, useThemeStore } from '@/entities/theme'

export function Layout() {
  const theme = useThemeStore(s => s.theme)
  const ambientMotion = useThemeStore(s => s.ambientMotion)
  const { token } = useAuthStore()
  const isDialogOpen = useCreateClaimDialog((s) => s.isOpen)
  const closeDialog = useCreateClaimDialog((s) => s.close)
  return (
    <div data-cork-world="" className="flex min-h-screen flex-col" style={{ background: 'var(--cork-bg)', color: 'var(--cork-text)' }}>
      <div className="world-scenery" aria-hidden="true" data-motion={ambientMotion ? 'on' : 'off'}>
        {theme === 'acid' && <>
          <div className="acid-city">
            <i className="acid-city__windows" />
            <i className="acid-city__signals" />
          </div>
          <i className="skycar skycar--local" />
          <i className="skycar skycar--local skycar--express skycar--courier" />
          <i className="skycar skycar--inbound skycar--shuttle" />
          <i className="skycar skycar--inbound skycar--cross-town" />
          <i className="skycar skycar--distant skycar--courier" />
          <i className="skycar skycar--distant skycar--transit skycar--shuttle" />
          <i className="skycar skycar--distant skycar--horizon" />
        </>}
        {theme === 'obsidian' && <><i className="crystal-glint" /><i className="crystal-glint crystal-glint--right" /></>}
        {theme === 'blueprint' && <i className="drafting-compass" />}
      </div>
      <CursorSmear />
      <Header />
      <main id="page-content" className="world-content flex-1">
        <Outlet />
      </main>
      <ToastContainer />
      <Onboarding composerOpen={isDialogOpen} />
      {token && isDialogOpen && <ClaimComposer onClose={closeDialog} />}
    </div>
  )
}
