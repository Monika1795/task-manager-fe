import { http } from 'msw'
import { db } from '@/mocks/store'
import { resolveRole } from '@/shared/utils/role'
import { api, fail, ok, requireAuth } from './helpers'

export const commentsHandlers = [
  http.get(api('/tasks/:taskId/comments'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const taskId = String(params.taskId)
    if (!db.getTask(taskId)) return fail('Task not found', 404)
    return ok(
      { comments: db.listComments(taskId) },
      'Comments fetched successfully',
    )
  }),

  http.post(api('/tasks/:taskId/comments'), async ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const body = (await request.json()) as { content?: string }
    const result = db.createComment(String(params.taskId), user.id, body.content ?? '')
    if ('error' in result) {
      const status = result.error === 'Task not found' ? 404 : 400
      return fail(result.error ?? 'Unable to create comment', status)
    }
    return ok({ comment: result.comment }, 'Comment created successfully', 201)
  }),

  http.delete(api('/tasks/:taskId/comments/:commentId'), ({ params, request }) => {
    const user = requireAuth(request)
    if (user instanceof Response) return user
    const result = db.deleteComment(
      String(params.taskId),
      String(params.commentId),
      user.id,
      resolveRole(user) === 'admin',
    )
    if ('error' in result) {
      const status =
        result.error === 'Comment not found'
          ? 404
          : result.error?.includes('Not allowed')
            ? 403
            : 400
      return fail(result.error ?? 'Unable to delete comment', status)
    }
    return ok(null, 'Comment deleted successfully')
  }),
]
