import { useEffect, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import { taskSchema, type TaskFormValues } from '@/features/tasks/validation/task.schema'
import type { Project, Task, User } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'

interface IssueFormProps {
  task?: Task | null
  project: Project
  projects?: Project[]
  assignees: User[]
  allowProjectChange?: boolean
  loading?: boolean
  onSubmit: (values: TaskFormValues) => Promise<void> | void
  onCancel: () => void
  onDelete?: () => void
  activity?: ReactNode
  attachments?: ReactNode
}

export function IssueForm({
  task,
  project,
  projects = [],
  assignees,
  allowProjectChange = false,
  loading,
  onSubmit,
  onCancel,
  onDelete,
  activity,
  attachments,
}: IssueFormProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      project_id: project.id,
      assignee_id: '',
      status: 'todo',
      priority: 'medium',
      due_date: '',
    },
  })

  useEffect(() => {
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      project_id: task?.project_id ?? project.id,
      assignee_id: task?.assignee_id ?? '',
      status: task?.status ?? 'todo',
      priority: task?.priority ?? 'medium',
      due_date: task?.due_date ?? '',
    })
  }, [task, project.id, reset])

  return (
    <Box component="form" onSubmit={handleSubmit(async (values) => onSubmit(values))}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack spacing={2.5}>
                <TextField
                  label="Summary"
                  error={Boolean(errors.title)}
                  helperText={errors.title?.message}
                  {...register('title')}
                />
                <TextField
                  label="Description"
                  multiline
                  minRows={6}
                  placeholder="Add a description…"
                  {...register('description')}
                />
              </Stack>
            </CardContent>
          </Card>

          {activity ? (
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>{activity}</CardContent>
            </Card>
          ) : null}
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                Details
              </Typography>
              <Stack spacing={2}>
                {allowProjectChange ? (
                  <Controller
                    name="project_id"
                    control={control}
                    render={({ field }) => (
                      <FormControl size="small" error={Boolean(errors.project_id)}>
                        <InputLabel id="issue-project">Project</InputLabel>
                        <Select labelId="issue-project" label="Project" {...field}>
                          {(projects.length ? projects : [project]).map((p) => (
                            <MenuItem key={p.id} value={p.id}>
                              {p.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                ) : (
                  <input type="hidden" {...register('project_id')} />
                )}

                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth>
                      <InputLabel id="issue-status">Status</InputLabel>
                      <Select labelId="issue-status" label="Status" {...field}>
                        <MenuItem value="todo">To Do</MenuItem>
                        <MenuItem value="in_progress">In Progress</MenuItem>
                        <MenuItem value="done">Done</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />

                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth>
                      <InputLabel id="issue-priority">Priority</InputLabel>
                      <Select labelId="issue-priority" label="Priority" {...field}>
                        <MenuItem value="low">Low</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="high">High</MenuItem>
                        <MenuItem value="urgent">Urgent</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />

                <Controller
                  name="assignee_id"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small" fullWidth>
                      <InputLabel id="issue-assignee">Assignee</InputLabel>
                      <Select labelId="issue-assignee" label="Assignee" {...field}>
                        <MenuItem value="">Unassigned</MenuItem>
                        {assignees.map((u) => (
                          <MenuItem key={u.id} value={u.id}>
                            {u.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />

                <TextField
                  size="small"
                  label="Due date"
                  type="date"
                  slotProps={{ inputLabel: { shrink: true } }}
                  {...register('due_date')}
                />

                {task ? (
                  <>
                    <Divider />
                    <Typography variant="caption" color="text.secondary">
                      Created {formatDate(task.created_at)}
                      <br />
                      Updated {formatDate(task.updated_at)}
                    </Typography>
                  </>
                ) : null}
              </Stack>
            </CardContent>
          </Card>

          {attachments ? (
            <Card sx={{ mb: 2.5 }}>
              <CardContent sx={{ p: 2 }}>{attachments}</CardContent>
            </Card>
          ) : null}

          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {task && onDelete ? (
              <Button
                color="error"
                startIcon={<DeleteOutlinedIcon />}
                onClick={onDelete}
                disabled={loading}
              >
                Delete
              </Button>
            ) : null}
            <Box sx={{ flex: 1 }} />
            <Button onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading || (Boolean(task) && !isDirty)}
            >
              {task ? 'Save' : 'Create'}
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  )
}
