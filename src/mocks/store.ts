import {
  seedAttachments,
  seedComments,
  seedMembers,
  seedProjects,
  seedTasks,
  seedUsers,
  type MockUser,
} from './data/seed'
import type {
  Attachment,
  Comment,
  DashboardSummary,
  Pagination,
  Project,
  ProjectMember,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '@/shared/types/models'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function nowIso() {
  return new Date().toISOString()
}

function nextId(items: { id: string }[]) {
  const max = items.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0)
  return String(max + 1)
}

function toPublicUser(user: MockUser): User {
  const { password: _password, ...publicUser } = user
  return publicUser
}

function paginate<T>(items: T[], page: number, limit: number): { rows: T[]; pagination: Pagination } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * limit
  return {
    rows: items.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
  }
}

class MockStore {
  users = clone(seedUsers)
  projects = clone(seedProjects)
  members = clone(seedMembers)
  tasks = clone(seedTasks)
  comments = clone(seedComments)
  attachments = clone(seedAttachments)
  sessions = new Map<string, { userId: string; refreshToken: string }>()

  reset() {
    this.users = clone(seedUsers)
    this.projects = clone(seedProjects)
    this.members = clone(seedMembers)
    this.tasks = clone(seedTasks)
    this.comments = clone(seedComments)
    this.attachments = clone(seedAttachments)
    this.sessions.clear()
  }

  // ── Auth ──────────────────────────────────────────────
  login(email: string, password: string) {
    const user = this.users.find(
      (u) => u.email === email.toLowerCase() && u.password === password && u.is_active,
    )
    if (!user) return null

    const accessToken = `access-${user.id}-${Date.now()}`
    const refreshToken = `refresh-${user.id}-${Date.now()}`
    this.sessions.set(accessToken, { userId: user.id, refreshToken })
    return {
      user: toPublicUser(user),
      accessToken,
      refreshToken,
      refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }
  }

  refresh(refreshToken: string) {
    const entry = [...this.sessions.entries()].find(([, v]) => v.refreshToken === refreshToken)
    if (!entry) return null
    const [, session] = entry
    const user = this.users.find((u) => u.id === session.userId && u.is_active)
    if (!user) return null

    this.sessions.delete(entry[0])
    const accessToken = `access-${user.id}-${Date.now()}`
    const nextRefresh = `refresh-${user.id}-${Date.now()}`
    this.sessions.set(accessToken, { userId: user.id, refreshToken: nextRefresh })
    return {
      accessToken,
      refreshToken: nextRefresh,
      refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }
  }

  logout(accessToken: string) {
    this.sessions.delete(accessToken.replace(/^Bearer\s+/i, ''))
  }

  userFromAuth(authHeader: string | null): User | null {
    if (!authHeader?.startsWith('Bearer ')) return null
    const token = authHeader.slice(7)
    const session = this.sessions.get(token)
    if (!session) return null
    const user = this.users.find((u) => u.id === session.userId && u.is_active)
    return user ? toPublicUser(user) : null
  }

  // ── Users ─────────────────────────────────────────────
  listUsers(params: {
    page: number
    limit: number
    search?: string
    isActive?: boolean
  }) {
    let rows = this.users.map(toPublicUser)
    if (params.search) {
      const q = params.search.toLowerCase()
      rows = rows.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      )
    }
    if (params.isActive !== undefined) {
      rows = rows.filter((u) => u.is_active === params.isActive)
    }
    rows = [...rows].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime() ||
        Number(b.id) - Number(a.id),
    )
    const page = paginate(rows, params.page, params.limit)
    return { users: page.rows, pagination: page.pagination }
  }

  getUser(id: string) {
    const user = this.users.find((u) => u.id === id)
    return user ? toPublicUser(user) : null
  }

  createUser(input: { name: string; email: string; password: string; role?: 'admin' | 'user' }) {
    const email = input.email.toLowerCase()
    if (this.users.some((u) => u.email === email)) {
      return { error: 'Email already in use' as const }
    }
    const user: MockUser = {
      id: nextId(this.users),
      name: input.name,
      email,
      password: input.password,
      is_active: true,
      role: input.role ?? 'user',
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    this.users.push(user)
    return { user: toPublicUser(user) }
  }

  updateUser(id: string, fields: { name?: string; email?: string }) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return null
    if (fields.email) {
      const email = fields.email.toLowerCase()
      if (this.users.some((u) => u.email === email && u.id !== id)) {
        return { error: 'Email already in use' as const }
      }
      user.email = email
    }
    if (fields.name) user.name = fields.name
    user.updated_at = nowIso()
    return { user: toPublicUser(user) }
  }

  deactivateUser(id: string) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return null
    user.is_active = false
    user.updated_at = nowIso()
    return toPublicUser(user)
  }

  // ── Projects ──────────────────────────────────────────
  listProjects(search?: string) {
    let rows = [...this.projects]
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q),
      )
    }
    return rows.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
  }

  getProject(id: string) {
    return this.projects.find((p) => p.id === id) ?? null
  }

  createProject(input: { name: string; description?: string | null }, ownerId: string) {
    const project: Project = {
      id: nextId(this.projects),
      name: input.name,
      description: input.description ?? null,
      owner_id: ownerId,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    this.projects.push(project)
    this.members.push({
      id: nextId(this.members),
      project_id: project.id,
      user_id: ownerId,
      joined_at: nowIso(),
    })
    return project
  }

  updateProject(id: string, fields: { name?: string; description?: string | null }) {
    const project = this.projects.find((p) => p.id === id)
    if (!project) return null
    if (fields.name !== undefined) project.name = fields.name
    if (fields.description !== undefined) project.description = fields.description
    project.updated_at = nowIso()
    return project
  }

  deleteProject(id: string) {
    const index = this.projects.findIndex((p) => p.id === id)
    if (index === -1) return false
    this.projects.splice(index, 1)
    this.members = this.members.filter((m) => m.project_id !== id)
    this.tasks = this.tasks.filter((t) => t.project_id !== id)
    return true
  }

  listProjectMembers(projectId: string) {
    return this.members.filter((m) => m.project_id === projectId)
  }

  addProjectMember(projectId: string, userId: string) {
    if (!this.getProject(projectId)) return { error: 'Project not found' as const }
    if (!this.getUser(userId)) return { error: 'User not found' as const }
    if (this.members.some((m) => m.project_id === projectId && m.user_id === userId)) {
      return { error: 'User is already a project member' as const }
    }
    const member: ProjectMember = {
      id: nextId(this.members),
      project_id: projectId,
      user_id: userId,
      joined_at: nowIso(),
    }
    this.members.push(member)
    return { member }
  }

  removeProjectMember(projectId: string, userId: string) {
    const project = this.getProject(projectId)
    if (!project) return { error: 'Project not found' as const }
    if (project.owner_id === userId) {
      return { error: 'Cannot remove project owner' as const }
    }
    const index = this.members.findIndex(
      (m) => m.project_id === projectId && m.user_id === userId,
    )
    if (index === -1) return { error: 'Member not found' as const }
    this.members.splice(index, 1)
    return { ok: true as const }
  }

  // ── Tasks ─────────────────────────────────────────────
  listTasks(filters: {
    search?: string
    status?: TaskStatus
    priority?: TaskPriority
    projectId?: string
    assigneeId?: string
  }) {
    let rows = [...this.tasks]
    if (filters.search) {
      const q = filters.search.toLowerCase()
      rows = rows.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description ?? '').toLowerCase().includes(q),
      )
    }
    if (filters.status) rows = rows.filter((t) => t.status === filters.status)
    if (filters.priority) rows = rows.filter((t) => t.priority === filters.priority)
    if (filters.projectId) rows = rows.filter((t) => t.project_id === filters.projectId)
    if (filters.assigneeId) rows = rows.filter((t) => t.assignee_id === filters.assigneeId)
    return rows.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
  }

  getTask(id: string) {
    return this.tasks.find((t) => t.id === id) ?? null
  }

  createTask(
    input: {
      title: string
      description?: string | null
      project_id: string
      assignee_id?: string | null
      status?: TaskStatus
      priority?: TaskPriority
      due_date?: string | null
    },
    createdBy: string,
  ) {
    if (!this.getProject(input.project_id)) return { error: 'Project not found' as const }
    const task: Task = {
      id: nextId(this.tasks),
      title: input.title,
      description: input.description ?? null,
      project_id: input.project_id,
      created_by: createdBy,
      assignee_id: input.assignee_id ?? null,
      status: input.status ?? 'todo',
      priority: input.priority ?? 'medium',
      due_date: input.due_date ?? null,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    this.tasks.push(task)
    return { task }
  }

  updateTask(
    id: string,
    fields: Partial<
      Pick<
        Task,
        | 'title'
        | 'description'
        | 'project_id'
        | 'assignee_id'
        | 'status'
        | 'priority'
        | 'due_date'
      >
    >,
  ) {
    const task = this.tasks.find((t) => t.id === id)
    if (!task) return null
    Object.assign(task, fields, { updated_at: nowIso() })
    return task
  }

  deleteTask(id: string) {
    const index = this.tasks.findIndex((t) => t.id === id)
    if (index === -1) return false
    this.tasks.splice(index, 1)
    this.comments = this.comments.filter((c) => c.task_id !== id)
    this.attachments = this.attachments.filter((a) => a.task_id !== id)
    return true
  }

  // ── Comments ──────────────────────────────────────────
  listComments(taskId: string) {
    return this.comments
      .filter((c) => c.task_id === taskId)
      .sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      )
  }

  createComment(taskId: string, userId: string, content: string) {
    if (!this.getTask(taskId)) return { error: 'Task not found' as const }
    const trimmed = content.trim()
    if (!trimmed) return { error: 'Content is required' as const }
    const comment: Comment = {
      id: nextId(this.comments),
      task_id: taskId,
      user_id: userId,
      content: trimmed,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    this.comments.push(comment)
    return { comment }
  }

  deleteComment(taskId: string, commentId: string, userId: string, isAdmin: boolean) {
    const index = this.comments.findIndex(
      (c) => c.id === commentId && c.task_id === taskId,
    )
    if (index === -1) return { error: 'Comment not found' as const }
    const comment = this.comments[index]
    if (!isAdmin && comment.user_id !== userId) {
      return { error: 'Not allowed to delete this comment' as const }
    }
    this.comments.splice(index, 1)
    return { ok: true as const }
  }

  // ── Attachments ───────────────────────────────────────
  listAttachments(taskId: string) {
    return this.attachments
      .filter((a) => a.task_id === taskId)
      .sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
  }

  createAttachment(
    taskId: string,
    uploadedBy: string,
    input: {
      file_name: string
      file_url: string
      file_size?: number | null
      mime_type?: string | null
    },
  ) {
    if (!this.getTask(taskId)) return { error: 'Task not found' as const }
    const attachment: Attachment = {
      id: nextId(this.attachments),
      task_id: taskId,
      uploaded_by: uploadedBy,
      file_name: input.file_name,
      file_url: input.file_url,
      file_size: input.file_size ?? null,
      mime_type: input.mime_type ?? null,
      created_at: nowIso(),
    }
    this.attachments.push(attachment)
    return { attachment }
  }

  deleteAttachment(taskId: string, attachmentId: string) {
    const index = this.attachments.findIndex(
      (a) => a.id === attachmentId && a.task_id === taskId,
    )
    if (index === -1) return false
    this.attachments.splice(index, 1)
    return true
  }

  dashboardSummary(): DashboardSummary {
    const completedTasks = this.tasks.filter((t) => t.status === 'done').length
    const pendingTasks = this.tasks.filter((t) => t.status !== 'done').length
    const recentProjects = [...this.projects]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
    const recentTasks = [...this.tasks]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)

    return {
      totalProjects: this.projects.length,
      totalTasks: this.tasks.length,
      completedTasks,
      pendingTasks,
      recentProjects,
      recentTasks,
    }
  }
}

export const db = new MockStore()
