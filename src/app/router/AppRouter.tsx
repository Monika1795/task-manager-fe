import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/app/layout/AppLayout'
import { ProtectedRoute } from '@/app/router/ProtectedRoute'
import { RequireRole } from '@/app/router/RequireRole'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { MembersPage } from '@/features/members/pages/MembersPage'
import { ProjectDetailPage } from '@/features/projects/pages/ProjectDetailPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { IssuePage } from '@/features/tasks/pages/IssuePage'
import { TasksPage } from '@/features/tasks/pages/TasksPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="projects/:projectId/issues/new" element={<IssuePage />} />
          <Route path="projects/:projectId/issues/:taskId" element={<IssuePage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route element={<RequireRole roles={['admin']} />}>
            <Route path="members" element={<MembersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
