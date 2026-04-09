import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import AdminPage from './pages/AdminPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import PlayerPage from './pages/PlayerPage'
import ShowCreatePage from './pages/ShowCreatePage'
import ShowJoinPage from './pages/ShowJoinPage'
import ShowResumePage from './pages/ShowResumePage'
import CatalogEditPage from './pages/CatalogEditPage'
import CatalogsPage from './pages/CatalogsPage'
import WatchShowPage from './pages/WatchShowPage'
import { HomeRedirect } from './routes/HomeRedirect'
import { RequireAuth } from './routes/RequireAuth'
import { RequireRole } from './routes/RequireRole'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/watch/:showId" element={<WatchShowPage />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/show/create"
            element={
              <RequireAuth>
                <ShowCreatePage />
              </RequireAuth>
            }
          />
          <Route
            path="/show/join"
            element={
              <RequireAuth>
                <ShowJoinPage />
              </RequireAuth>
            }
          />
          <Route
            path="/show/resume"
            element={
              <RequireAuth>
                <ShowResumePage />
              </RequireAuth>
            }
          />
          <Route
            path="/catalogs"
            element={
              <RequireAuth>
                <CatalogsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/catalogs/:id"
            element={
              <RequireAuth>
                <CatalogEditPage />
              </RequireAuth>
            }
          />
          <Route path="/role" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <RequireRole role="admin">
                  <AdminPage />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route
            path="/play"
            element={
              <RequireAuth>
                <RequireRole role="player">
                  <PlayerPage />
                </RequireRole>
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
