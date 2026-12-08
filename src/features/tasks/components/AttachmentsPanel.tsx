import { useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import {
  deleteAttachment,
  listAttachments,
  uploadAttachment,
} from '@/features/tasks/api/attachments.api'
import { getErrorMessage } from '@/shared/api/http'
import { LoadingState } from '@/shared/components/LoadingState'
import type { User } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'

interface AttachmentsPanelProps {
  taskId: string
  usersById: Map<string, User>
}

function formatBytes(size: number | null) {
  if (size == null) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export function AttachmentsPanel({ taskId, usersById }: AttachmentsPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  const attachmentsQuery = useQuery({
    queryKey: ['tasks', taskId, 'attachments'],
    queryFn: () => listAttachments(taskId),
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadAttachment(taskId, file),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'attachments'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (attachmentId: string) => deleteAttachment(taskId, attachmentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'attachments'] })
    },
  })

  if (attachmentsQuery.isLoading) return <LoadingState label="Loading files…" />

  const attachments = attachmentsQuery.data ?? []

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" color="text.secondary">
          Attachments
        </Typography>
        <Button
          size="small"
          startIcon={<AttachFileIcon />}
          onClick={() => inputRef.current?.click()}
          disabled={uploadMutation.isPending}
        >
          {uploadMutation.isPending ? 'Uploading…' : 'Attach'}
        </Button>
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) uploadMutation.mutate(file)
            e.target.value = ''
          }}
        />
      </Stack>

      {uploadMutation.isError ? (
        <Typography variant="caption" color="error" sx={{ display: 'block', mb: 1 }}>
          {getErrorMessage(uploadMutation.error)}
        </Typography>
      ) : null}

      {attachments.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No files attached
        </Typography>
      ) : (
        <List dense disablePadding>
          {attachments.map((file) => {
            const uploader = usersById.get(file.uploaded_by)
            const isMock = file.file_url.startsWith('mock://')
            return (
              <ListItem
                key={file.id}
                disableGutters
                secondaryAction={
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => deleteMutation.mutate(file.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <InsertDriveFileOutlinedIcon fontSize="small" color="action" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    isMock ? (
                      file.file_name
                    ) : (
                      <Box
                        component="a"
                        href={file.file_url}
                        target="_blank"
                        rel="noreferrer"
                        sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 600 }}
                      >
                        {file.file_name}
                      </Box>
                    )
                  }
                  secondary={`${formatBytes(file.file_size)}${
                    file.file_size ? ' · ' : ''
                  }${uploader?.name ?? 'Unknown'} · ${formatDate(file.created_at)}`}
                  slotProps={{
                    primary: { sx: { fontSize: 13 } },
                    secondary: { sx: { fontSize: 11 } },
                  }}
                />
              </ListItem>
            )
          })}
        </List>
      )}
    </Box>
  )
}
