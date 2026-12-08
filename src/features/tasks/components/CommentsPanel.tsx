import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import {
  createComment,
  deleteComment,
  listComments,
} from '@/features/tasks/api/comments.api'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getErrorMessage } from '@/shared/api/http'
import { LoadingState } from '@/shared/components/LoadingState'
import { UserAvatar } from '@/shared/components/UserAvatar'
import type { User } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'

interface CommentsPanelProps {
  taskId: string
  usersById: Map<string, User>
}

export function CommentsPanel({ taskId, usersById }: CommentsPanelProps) {
  const { user, role } = useAuth()
  const queryClient = useQueryClient()
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)

  const commentsQuery = useQuery({
    queryKey: ['tasks', taskId, 'comments'],
    queryFn: () => listComments(taskId),
  })

  const createMutation = useMutation({
    mutationFn: () => createComment(taskId, content),
    onSuccess: async () => {
      setContent('')
      setError(null)
      await queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'comments'] })
    },
    onError: (err) => setError(getErrorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (commentId: string) => deleteComment(taskId, commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'comments'] })
    },
  })

  if (commentsQuery.isLoading) return <LoadingState label="Loading comments…" />

  const comments = commentsQuery.data ?? []

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Activity
      </Typography>

      <Stack spacing={2} sx={{ mb: 3 }}>
        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No comments yet. Start the conversation.
          </Typography>
        ) : (
          comments.map((comment) => {
            const author = usersById.get(comment.user_id)
            const canDelete =
              role === 'admin' || (user && user.id === comment.user_id)
            return (
              <Stack key={comment.id} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                <UserAvatar user={author} size={32} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="subtitle2">{author?.name ?? 'Unknown'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(comment.created_at)}
                    </Typography>
                    {canDelete ? (
                      <IconButton
                        size="small"
                        sx={{ ml: 'auto' }}
                        onClick={() => deleteMutation.mutate(comment.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <DeleteOutlinedIcon fontSize="small" />
                      </IconButton>
                    ) : null}
                  </Stack>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {comment.content}
                  </Typography>
                </Box>
              </Stack>
            )
          })
        )}
      </Stack>

      <Divider sx={{ mb: 2 }} />

      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
        <UserAvatar user={user} size={32} />
        <Box sx={{ flex: 1 }}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            placeholder="Add a comment…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            error={Boolean(error)}
            helperText={error}
          />
          <Button
            variant="contained"
            sx={{ mt: 1.5 }}
            disabled={!content.trim() || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            Comment
          </Button>
        </Box>
      </Stack>
    </Box>
  )
}
