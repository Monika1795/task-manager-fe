import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import { FormControlLabel, Switch } from '@mui/material'
import { useAuth } from '@/features/auth/context/AuthContext'
import { listUsers } from '@/features/members/api/members.api'
import { listProjects } from '@/features/projects/api/projects.api'
import { listTasks } from '@/features/tasks/api/tasks.api'
import { IssueList } from '@/features/tasks/components/IssueList'
import { TaskFilters, type TaskFilterState } from '@/features/tasks/components/TaskFilters'
import { getErrorMessage } from '@/shared/api/http'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import type { Task } from '@/shared/types/models'

export function TasksPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [onlyMine, setOnlyMine] = useState(true)
  const [filters, setFilters] = useState<TaskFilterState>({
    search: '',
    status: '',
    priority: '',
    projectId: '',
    assigneeId: '',
  })

  const assigneeFilter = onlyMine ? user?.id : filters.assigneeId || undefined

  const tasksQuery = useQuery({
    queryKey: ['tasks', { ...filters, assigneeFilter, onlyMine }],
    queryFn: () =>
      listTasks({
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        project_id: filters.projectId || undefined,
        assignee_id: assigneeFilter,
      }),
  })

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => listProjects(),
  })

  const usersQuery = useQuery({
    queryKey: ['users', 'all-active'],
    queryFn: () => listUsers({ page: 1, limit: 100, is_active: true }),
  })

  const projectsById = useMemo(
    () => new Map((projectsQuery.data ?? []).map((p) => [p.id, p])),
    [projectsQuery.data],
  )

  const usersById = useMemo(
    () => new Map((usersQuery.data?.users ?? []).map((u) => [u.id, u])),
    [usersQuery.data],
  )

  function openTask(task: Task) {
    navigate(
      `/projects/${task.project_id}/issues/${task.id}?returnTo=${encodeURIComponent('/tasks')}`,
    )
  }

  function openCreate() {
    const projectId = filters.projectId || projectsQuery.data?.[0]?.id
    if (!projectId) return
    navigate(
      `/projects/${projectId}/issues/new?changeProject=1&returnTo=${encodeURIComponent('/tasks')}`,
    )
  }

  if (tasksQuery.isLoading) return <LoadingState />
  if (tasksQuery.isError) {
    return (
      <ErrorState
        message={getErrorMessage(tasksQuery.error)}
        onRetry={() => void tasksQuery.refetch()}
      />
    )
  }

  return (
    <>
      <PageHeader
        title="My Tasks"
        subtitle="Your issue queue across projects"
        actionLabel="Create issue"
        actionIcon={<AddIcon />}
        onAction={openCreate}
        extra={
          <FormControlLabel
            control={
              <Switch
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                size="small"
              />
            }
            label="Assigned to me"
          />
        }
      />

      <TaskFilters
        value={filters}
        onChange={setFilters}
        projects={projectsQuery.data ?? []}
        users={usersQuery.data?.users ?? []}
        showProject
        showAssignee={!onlyMine}
      />

      <IssueList
        tasks={tasksQuery.data ?? []}
        projectsById={projectsById}
        usersById={usersById}
        onOpenTask={openTask}
        showProject
        emptyActionLabel="Create issue"
        onEmptyAction={openCreate}
      />
    </>
  )
}
