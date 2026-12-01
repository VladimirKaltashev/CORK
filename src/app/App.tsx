import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@/widgets/Layout'
import { ProtectedRoute, PublicRoute } from '@/app/router'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { EditProfilePage } from '@/pages/EditProfilePage'
import { FeedPage } from '@/pages/FeedPage'
import { AdminPage } from '@/pages/AdminPage'
import { SearchPage } from '@/pages/SearchPage'
import { FriendsPage } from '@/pages/FriendsPage'
import { LeaderboardPage } from '@/pages/LeaderboardPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { ChallengesPage } from '@/pages/ChallengesPage'
import { ChallengeDetailPage } from '@/pages/ChallengeDetailPage'
import { MyClaimsPage } from '@/pages/MyClaimsPage'
import { ThemeApplier } from '@/entities/theme'
import { ROUTES } from '@/shared/constants/routes'
import '@/styles/theme-tokens.css'
import '@/styles/theme-components.css'
import '@/styles/themes/acid.css'
import '@/styles/themes/obsidian.css'
import '@/styles/feed-world.css'
import '@/styles/feed-scenery.css'
import '@/styles/world-surfaces.css'
import '@/styles/community.css'
import '@/styles/themes/field-journal.css'
import '@/styles/themes/blueprint.css'
import '@/styles/world-scenery.css'

export function App() {
  return (
    <>
      <ThemeApplier />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Public routes — no auth required */}
            <Route path="/" element={<Navigate to="/feed" replace />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/profile/:id" element={<ProfilePage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/challenges/:id" element={<ChallengeDetailPage />} />


            {/* Protected routes — require auth */}
            <Route element={<ProtectedRoute />}>
              <Route path="/me" element={<MyClaimsPage />} />
              <Route path={ROUTES.MY_PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.EDIT_MY_PROFILE} element={<EditProfilePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}
