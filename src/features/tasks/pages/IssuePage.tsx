import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Button, Chip, Stack, Typography } from '@mui/material'
import { listUsers } from '@/features/members/api/members.api'
import {
  getProject,
  listProjectMembers,
  listProjects,
} from '@/features/projects/api/projects.api'
import {
  createTask,
  deleteTask,
  getTask,
  updateTask,
} from '@/features/tasks/api/tasks.api'
import { AttachmentsPanel } from '@/features/tasks/components/AttachmentsPanel'
import { CommentsPanel } from '@/features/tasks/components/CommentsPanel'
import { IssueForm } from '@/features/tasks/components/IssueForm'
import { IssueKey } from '@/features/tasks/components/IssueKey'
import type { TaskFormValues } from '@/features/tasks/validation/task.schema'
import { getErrorMessage } from '@/shared/api/http'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { projectKeyPrefix } from '@/shared/utils/issueKey'

export function IssuePage() {
  const { projectId = '', taskId } = useParams()
  const isCreate = !taskId || taskId === 'new'
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const [deleting, setDeleting] = useState(false)

  const backTab = searchParams.get('from') === 'list' ? 'list' : 'board'
  const backTo =
    searchParams.get('returnTo') ||
    `/projects/${projectId}${backTab === 'list' ? '?tab=list' : ''}`

  const allowProjectChange = searchParams.get('changeProject') === '1'

  const projectQuery = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => getProject(projectId),
    enabled: Boolean(projectId),
  })

  const taskQuery = useQuery({
    queryKey: ['tasks', taskId],
    queryFn: () => getTask(taskId!),
    enabled: Boolean(taskId) && !isCreate,
  })

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => listProjects(),
    enabled: allowProjectChange,
  })

  const membersQuery = useQuery({
    queryKey: ['projects', projectId, 'members'],
    queryFn: () => listProjectMembers(projectId),
    enabled: Boolean(projectId),
  })

  const usersQuery = useQuery({
    queryKey: ['users', 'all-active'],
    queryFn: () => listUsers({ page: 1, limit: 100, is_active: true }),
  })

  const usersById = useMemo(
    () => new Map((usersQuery.data?.users ?? []).map((u) => [u.id, u])),
    [usersQuery.data],
  )

  const assignees = useMemo(() => {
    const memberIds = new Set((membersQuery.data ?? []).map((m) => m.user_id))
    if (memberIds.size === 0) return usersQuery.data?.users ?? []
    return (usersQuery.data?.users ?? []).filter((u) => memberIds.has(u.id))
  }, [membersQuery.data, usersQuery.data])

  const saveMutation = useMutation({
    mutationFn: async (values: TaskFormValues) => {
      const payload = {
        title: values.title,
        description: values.description || null,
        project_id: values.project_id,
        assignee_id: values.assignee_id || null,
        status: values.status,
        priority: values.priority,
        due_date: values.due_date || null,
      }
      if (isCreate) return createTask(payload)
      return updateTask(taskId!, payload)
    },
    onSuccess: async (task) => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      if (isCreate) {
        navigate(`/projects/${task.project_id}/issues/${task.id}`, { replace: true })
      } else if (task.project_id !== projectId) {
        navigate(`/projects/${task.project_id}/issues/${task.id}`, { replace: true })
      } else {
        await taskQuery.refetch()
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(taskId!),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      navigate(backTo)
    },
  })

  if (projectQuery.isLoading || (!isCreate && taskQuery.isLoading)) {
    return <LoadingState />
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <ErrorState
        message={getErrorMessage(projectQuery.error, 'Project not found')}
        onRetry={() => void projectQuery.refetch()}
      />
    )
  }

  if (!isCreate && (taskQuery.isError || !taskQuery.data)) {
    return (
      <ErrorState
        message={getErrorMessage(taskQuery.error, 'Issue not found')}
        onRetry={() => void taskQuery.refetch()}
      />
    )
  }

  const project = projectQuery.data
  const task = isCreate ? null : taskQuery.data!

  return (
    <>
      <Button
        component={RouterLink}
        to={backTo}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Stack spacing={0.5} sx={{ mb: 3 }}>
        {!isCreate && task ? (
          <IssueKey projectName={project.name} taskId={task.id} />
        ) : (
          <Chip
            size="small"
            label={projectKeyPrefix(project.name)}
            color="primary"
            variant="outlined"
            sx={{ width: 'fit-content', fontWeight: 700 }}
          />
        )}
        <Typography variant="h5">
          {isCreate ? 'Create issue' : task?.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {project.name}
        </Typography>
      </Stack>

      <IssueForm
        task={task}
        project={project}
        projects={projectsQuery.data ?? [project]}
        assignees={assignees}
        allowProjectChange={allowProjectChange}
        loading={saveMutation.isPending}
        onCancel={() => navigate(backTo)}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values)
        }}
        onDelete={!isCreate ? () => setDeleting(true) : undefined}
        activity={
          !isCreate && taskId ? (
            <CommentsPanel taskId={taskId} usersById={usersById} />
          ) : undefined
        }
        attachments={
          !isCreate && taskId ? (
            <AttachmentsPanel taskId={taskId} usersById={usersById} />
          ) : undefined
        }
      />

      <ConfirmDialog
        open={deleting}
        title="Delete issue"
        description={`Delete "${task?.title}"?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onClose={() => setDeleting(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </>
  )
}
