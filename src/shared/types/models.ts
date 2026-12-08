export type Role = 'admin' | 'user'

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface User {
  id: string
  name: string
  email: string
  is_active: boolean
  /** Present in MSW; optional until BE adds role column */
  role?: Role
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  owner_id: string
  created_at: string
  updated_at: string
}

export interface ProjectMember {
  id: string
  project_id: string
  user_id: string
  joined_at: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  project_id: string
  created_by: string
  assignee_id: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_at: string
  updated_at: string
}

/** Matches BE `comments` table */
export interface Comment {
  id: string
  task_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
}

/** Matches BE `attachments` table */
export interface Attachment {
  id: string
  task_id: string
  uploaded_by: string
  file_name: string
  file_url: string
  file_size: number | null
  mime_type: string | null
  created_at: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface DashboardSummary {
  totalProjects: number
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  recentProjects: Project[]
  recentTasks: Task[]
}
