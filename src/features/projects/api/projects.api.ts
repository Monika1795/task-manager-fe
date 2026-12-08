import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { Project, ProjectMember } from '@/shared/types/models'

export async function listProjects(search?: string) {
  const { data } = await http.get<ApiResponse<{ projects: Project[] }>>(
    '/api/v1/projects',
    { params: search ? { search } : undefined },
  )
  return data.data.projects
}

export async function getProject(id: string) {
  const { data } = await http.get<ApiResponse<{ project: Project }>>(
    `/api/v1/projects/${id}`,
  )
  return data.data.project
}

export async function createProject(payload: {
  name: string
  description?: string | null
}) {
  const { data } = await http.post<ApiResponse<{ project: Project }>>(
    '/api/v1/projects',
    payload,
  )
  return data.data.project
}

export async function updateProject(
  id: string,
  payload: { name?: string; description?: string | null },
) {
  const { data } = await http.patch<ApiResponse<{ project: Project }>>(
    `/api/v1/projects/${id}`,
    payload,
  )
  return data.data.project
}

export async function deleteProject(id: string) {
  await http.delete(`/api/v1/projects/${id}`)
}

export async function listProjectMembers(projectId: string) {
  const { data } = await http.get<ApiResponse<{ members: ProjectMember[] }>>(
    `/api/v1/projects/${projectId}/members`,
  )
  return data.data.members
}

export async function addProjectMember(projectId: string, userId: string) {
  const { data } = await http.post<ApiResponse<{ member: ProjectMember }>>(
    `/api/v1/projects/${projectId}/members`,
    { user_id: userId },
  )
  return data.data.member
}

export async function removeProjectMember(projectId: string, userId: string) {
  await http.delete(`/api/v1/projects/${projectId}/members/${userId}`)
}
