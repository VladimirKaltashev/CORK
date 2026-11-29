import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { ToastContainer } from '@/shared/ui/Toast'
import { OnboardingTour, OnboardingAutoStart } from '@/features/onboarding'
import { AddAchievementModal } from '@/features/profile/AddAchievementModal'
import { useAuthStore } from '@/entities/auth'
import { useCreateAchievementDialog } from '@/entities/achievements/createDialog'
import { CursorSmear, useThemeStore } from '@/entities/theme'

export function Layout() {
  const theme = useThemeStore(s => s.theme)
  const ambientMotion = useThemeStore(s => s.ambientMotion)
  const { token } = useAuthStore()
  const isDialogOpen = useCreateAchievementDialog((s) => s.isOpen)
  const closeDialog = useCreateAchievementDialog((s) => s.close)
  return (
    <div data-cork-world="" className="flex min-h-screen flex-col" style={{ background: 'var(--cork-bg)', color: 'var(--cork-text)' }}>
      <div className="world-scenery" aria-hidden="true" data-motion={ambientMotion ? 'on' : 'off'}>
        {theme === 'acid' && <><i className="skycar" /><i className="skycar skycar--far" /><i className="skycar skycar--return" /></>}
        {theme === 'obsidian' && <><i className="crystal-glint" /><i className="crystal-glint crystal-glint--right" /></>}
        {theme === 'blueprint' && <i className="drafting-compass" />}
      </div>
      <CursorSmear />
      <Header />
      <main id="page-content" className="world-content flex-1">
        <Outlet />
      </main>
      <ToastContainer />
      {token && <OnboardingAutoStart />}
      <OnboardingTour />
      {token && isDialogOpen && <AddAchievementModal feed onClose={closeDialog} />}
    </div>
  )
}