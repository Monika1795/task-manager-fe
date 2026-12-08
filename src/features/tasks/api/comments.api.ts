import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { Comment } from '@/shared/types/models'

export async function listComments(taskId: string) {
  const { data } = await http.get<ApiResponse<{ comments: Comment[] }>>(
    `/api/v1/tasks/${taskId}/comments`,
  )
  return data.data.comments
}

export async function createComment(taskId: string, content: string) {
  const { data } = await http.post<ApiResponse<{ comment: Comment }>>(
    `/api/v1/tasks/${taskId}/comments`,
    { content },
  )
  return data.data.comment
}

export async function deleteComment(taskId: string, commentId: string) {
  await http.delete(`/api/v1/tasks/${taskId}/comments/${commentId}`)
}
