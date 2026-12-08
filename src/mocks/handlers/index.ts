import { authHandlers } from './auth.handlers'
import { usersHandlers } from './users.handlers'
import { projectsHandlers } from './projects.handlers'
import { tasksHandlers } from './tasks.handlers'
import { dashboardHandlers } from './dashboard.handlers'
import { commentsHandlers } from './comments.handlers'
import { attachmentsHandlers } from './attachments.handlers'

export const handlers = [
  ...authHandlers,
  ...usersHandlers,
  ...projectsHandlers,
  ...tasksHandlers,
  ...commentsHandlers,
  ...attachmentsHandlers,
  ...dashboardHandlers,
]
