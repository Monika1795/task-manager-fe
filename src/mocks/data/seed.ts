import type {
  Attachment,
  Comment,
  Project,
  ProjectMember,
  Role,
  Task,
  User,
} from '@/shared/types/models'

export interface MockUser extends User {
  password: string
  role: Role
}

const now = new Date().toISOString()

export const seedUsers: MockUser[] = [
  {
    id: '1',
    name: 'Alice Owner',
    email: 'alice@example.com',
    password: 'Password@123',
    is_active: true,
    role: 'admin',
    created_at: now,
    updated_at: now,
  },
  {
    id: '2',
    name: 'Bob Member',
    email: 'bob@example.com',
    password: 'Password@123',
    is_active: true,
    role: 'user',
    created_at: now,
    updated_at: now,
  },
  {
    id: '3',
    name: 'Carol Tester',
    email: 'carol@example.com',
    password: 'Password@123',
    is_active: true,
    role: 'user',
    created_at: now,
    updated_at: now,
  },
]

export const seedProjects: Project[] = [
  {
    id: '1',
    name: 'Demo Project',
    description: 'Seeded project for local development',
    owner_id: '1',
    created_at: now,
    updated_at: now,
  },
  {
    id: '2',
    name: 'Website Redesign',
    description: 'Marketing site refresh',
    owner_id: '1',
    created_at: now,
    updated_at: now,
  },
]

export const seedMembers: ProjectMember[] = [
  { id: '1', project_id: '1', user_id: '1', joined_at: now },
  { id: '2', project_id: '1', user_id: '2', joined_at: now },
  { id: '3', project_id: '2', user_id: '1', joined_at: now },
  { id: '4', project_id: '2', user_id: '3', joined_at: now },
]

export const seedTasks: Task[] = [
  {
    id: '1',
    title: 'Setup repo',
    description: 'Initial backend setup',
    project_id: '1',
    created_by: '1',
    assignee_id: '1',
    status: 'done',
    priority: 'high',
    due_date: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: '2',
    title: 'Design schema',
    description: 'Phase 2 database foundation',
    project_id: '1',
    created_by: '1',
    assignee_id: '2',
    status: 'in_progress',
    priority: 'medium',
    due_date: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: '3',
    title: 'Homepage wireframes',
    description: null,
    project_id: '2',
    created_by: '1',
    assignee_id: '3',
    status: 'todo',
    priority: 'urgent',
    due_date: null,
    created_at: now,
    updated_at: now,
  },
]

export const seedComments: Comment[] = [
  {
    id: '1',
    task_id: '3',
    user_id: '1',
    content: 'Please align the hero section with the new brand guidelines.',
    created_at: now,
    updated_at: now,
  },
  {
    id: '2',
    task_id: '3',
    user_id: '3',
    content: 'Draft uploaded — feedback welcome.',
    created_at: now,
    updated_at: now,
  },
]

export const seedAttachments: Attachment[] = [
  {
    id: '1',
    task_id: '3',
    uploaded_by: '3',
    file_name: 'homepage-wireframe.pdf',
    file_url: 'mock://homepage-wireframe.pdf',
    file_size: 245760,
    mime_type: 'application/pdf',
    created_at: now,
  },
]
