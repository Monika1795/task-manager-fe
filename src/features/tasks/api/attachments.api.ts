import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/types/api'
import type { Attachment } from '@/shared/types/models'

export async function listAttachments(taskId: string) {
  const { data } = await http.get<ApiResponse<{ attachments: Attachment[] }>>(
    `/api/v1/tasks/${taskId}/attachments`,
  )
  return data.data.attachments
}

export async function uploadAttachment(taskId: string, file: File) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await http.post<ApiResponse<{ attachment: Attachment }>>(
    `/api/v1/tasks/${taskId}/attachments`,
    form,
  )
  return data.data.attachment
}

export async function deleteAttachment(taskId: string, attachmentId: string) {
  await http.delete(`/api/v1/tasks/${taskId}/attachments/${attachmentId}`)
}
