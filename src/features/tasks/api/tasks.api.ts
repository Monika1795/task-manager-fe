import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { Task, TaskPriority, TaskStatus } from '@/shared/types/models'

export interface ListTasksParams {
  search?: string
  status?: TaskStatus
  priority?: TaskPriority
  project_id?: string
  assignee_id?: string
}

export async function listTasks(params: ListTasksParams = {}) {
  const { data } = await http.get<ApiResponse<{ tasks: Task[] }>>('/api/v1/tasks', {
    params,
  })
  return data.data.tasks
}

export async function getTask(id: string) {
  const { data } = await http.get<ApiResponse<{ task: Task }>>(`/api/v1/tasks/${id}`)
  return data.data.task
}

export async function createTask(payload: {
  title: string
  description?: string | null
  project_id: string
  assignee_id?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string | null
}) {
  const { data } = await http.post<ApiResponse<{ task: Task }>>('/api/v1/tasks', payload)
  return data.data.task
}

export async function updateTask(
  id: string,
  payload: Partial<{
    title: string
    description: string | null
    project_id: string
    assignee_id: string | null
    status: TaskStatus
    priority: TaskPriority
    due_date: string | null
  }>,
) {
  const { data } = await http.patch<ApiResponse<{ task: Task }>>(
    `/api/v1/tasks/${id}`,
    payload,
  )
  return data.data.task
}

export async function deleteTask(id: string) {
  await http.delete(`/api/v1/tasks/${id}`)
}
