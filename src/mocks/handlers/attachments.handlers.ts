import { http } from 'msw'
import { db } from '@/mocks/store'
import { api, fail, ok, requireAuth } from './helpers'

export const attachmentsHandlers = [
  http.get(api('/tasks/:taskId/attachments'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const taskId = String(params.taskId)
    if (!db.getTask(taskId)) return fail('Task not found', 404)
    return ok(
      { attachments: db.listAttachments(taskId) },
      'Attachments fetched successfully',
    )
  }),

  http.post(api('/tasks/:taskId/attachments'), async ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user

    const contentType = request.headers.get('content-type') ?? ''
    let payload: {
      file_name?: string
      file_url?: string
      file_size?: number | null
      mime_type?: string | null
    }

    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData()
      const file = form.get('file')
      if (!(file instanceof File)) return fail('file is required')
      const dataUrl = await fileToDataUrl(file)
      payload = {
        file_name: file.name,
        file_url: dataUrl,
        file_size: file.size,
        mime_type: file.type || null,
      }
    } else {
      payload = (await request.json()) as typeof payload
    }

    if (!payload.file_name || !payload.file_url) {
      return fail('file_name and file_url are required')
    }

    const result = db.createAttachment(String(params.taskId), user.id, {
      file_name: payload.file_name,
      file_url: payload.file_url,
      file_size: payload.file_size ?? null,
      mime_type: payload.mime_type ?? null,
    })
    if ('error' in result) return fail(result.error ?? 'Unable to upload', 404)
    return ok({ attachment: result.attachment }, 'Attachment uploaded successfully', 201)
  }),

  http.delete(api('/tasks/:taskId/attachments/:attachmentId'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const deleted = db.deleteAttachment(
      String(params.taskId),
      String(params.attachmentId),
    )
    if (!deleted) return fail('Attachment not found', 404)
    return ok(null, 'Attachment deleted successfully')
  }),
]

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
