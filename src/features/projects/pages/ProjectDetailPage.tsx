import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Box, Button, Chip, Stack, Tab, Tabs, Typography } from '@mui/material'
import { listUsers } from '@/features/members/api/members.api'
import { getProject, listProjectMembers } from '@/features/projects/api/projects.api'
import { PeopleTab } from '@/features/projects/components/PeopleTab'
import { listTasks, updateTask } from '@/features/tasks/api/tasks.api'
import { BoardView } from '@/features/tasks/components/BoardView'
import { IssueList } from '@/features/tasks/components/IssueList'
import { TaskFilters, type TaskFilterState } from '@/features/tasks/components/TaskFilters'
import { getErrorMessage } from '@/shared/api/http'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import type { Task, TaskStatus } from '@/shared/types/models'
import { projectKeyPrefix } from '@/shared/utils/issueKey'

type HubTab = 'board' | 'list' | 'people'

export function ProjectDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = (searchParams.get('tab') as HubTab | null) ?? 'board'
  const queryClient = useQueryClient()

  const [filters, setFilters] = useState<TaskFilterState>({
    search: '',
    status: '',
    priority: '',
    projectId: id,
    assigneeId: '',
  })

  const projectQuery = useQuery({
    queryKey: ['projects', id],
    queryFn: () => getProject(id),
    enabled: Boolean(id),
  })

  const tasksQuery = useQuery({
    queryKey: [
      'tasks',
      {
        projectId: id,
        search: filters.search,
        status: filters.status,
        priority: filters.priority,
        assigneeId: filters.assigneeId,
      },
    ],
    queryFn: () =>
      listTasks({
        project_id: id,
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        assignee_id: filters.assigneeId || undefined,
      }),
    enabled: Boolean(id),
  })

  const membersQuery = useQuery({
    queryKey: ['projects', id, 'members'],
    queryFn: () => listProjectMembers(id),
    enabled: Boolean(id),
  })

  const usersQuery = useQuery({
    queryKey: ['users', 'all-active'],
    queryFn: () => listUsers({ page: 1, limit: 100, is_active: true }),
  })

  const usersById = useMemo(
    () => new Map((usersQuery.data?.users ?? []).map((u) => [u.id, u])),
    [usersQuery.data],
  )

  const memberUsers = useMemo(() => {
    return (membersQuery.data ?? [])
      .map((m) => usersById.get(m.user_id))
      .filter((u): u is NonNullable<typeof u> => Boolean(u))
  }, [membersQuery.data, usersById])

  const projectsById = useMemo(() => {
    const map = new Map<string, NonNullable<typeof projectQuery.data>>()
    if (projectQuery.data) map.set(projectQuery.data.id, projectQuery.data)
    return map
  }, [projectQuery.data])

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTask(taskId, { status }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  function setTab(next: HubTab) {
    setSearchParams(next === 'board' ? {} : { tab: next })
  }

  function openCreate() {
    const from = tab === 'list' ? 'list' : 'board'
    navigate(`/projects/${id}/issues/new?from=${from}`)
  }

  function openTask(task: Task) {
    const from = tab === 'list' ? 'list' : 'board'
    navigate(`/projects/${id}/issues/${task.id}?from=${from}`)
  }

  if (projectQuery.isLoading) return <LoadingState />
  if (projectQuery.isError || !projectQuery.data) {
    return (
      <ErrorState
        message={getErrorMessage(projectQuery.error, 'Project not found')}
        onRetry={() => void projectQuery.refetch()}
      />
    )
  }

  const project = projectQuery.data
  const tasks = tasksQuery.data ?? []

  return (
    <>
      <Button
        component={RouterLink}
        to="/projects"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to projects
      </Button>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 1, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Chip
            size="small"
            label={projectKeyPrefix(project.name)}
            color="primary"
            variant="outlined"
            sx={{ mb: 1, fontWeight: 700 }}
          />
          <Typography variant="h5">{project.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {project.description || 'No description'}
          </Typography>
        </Box>
        {tab !== 'people' ? (
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Create issue
          </Button>
        ) : null}
      </Stack>

      <Tabs
        value={tab}
        onChange={(_, value: HubTab) => setTab(value)}
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab value="board" label="Board" />
        <Tab value="list" label="List" />
        <Tab value="people" label="People" />
      </Tabs>

      {tab === 'board' || tab === 'list' ? (
        <TaskFilters
          value={{ ...filters, projectId: id }}
          onChange={(next) => setFilters({ ...next, projectId: id })}
          users={memberUsers}
          showProject={false}
          showAssignee
        />
      ) : null}

      {tab === 'board' ? (
        tasksQuery.isLoading ? (
          <LoadingState />
        ) : (
          <BoardView
            tasks={tasks}
            projectName={project.name}
            usersById={usersById}
            onOpenTask={openTask}
            onStatusChange={(taskId, status) => statusMutation.mutate({ taskId, status })}
          />
        )
      ) : null}

      {tab === 'list' ? (
        tasksQuery.isLoading ? (
          <LoadingState />
        ) : (
          <IssueList
            tasks={tasks}
            projectsById={projectsById}
            usersById={usersById}
            onOpenTask={openTask}
            emptyActionLabel="Create issue"
            onEmptyAction={openCreate}
          />
        )
      ) : null}

      {tab === 'people' ? <PeopleTab project={project} /> : null}
    </>
  )
}
