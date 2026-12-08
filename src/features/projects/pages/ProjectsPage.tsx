import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import { Alert, Grid, TextField } from '@mui/material'
import {
  createProject,
  deleteProject,
  listProjectMembers,
  listProjects,
  updateProject,
} from '@/features/projects/api/projects.api'
import { ProjectCard } from '@/features/projects/components/ProjectCard'
import { ProjectFormDialog } from '@/features/projects/components/ProjectFormDialog'
import type { ProjectFormValues } from '@/features/projects/validation/project.schema'
import { listUsers } from '@/features/members/api/members.api'
import { listTasks } from '@/features/tasks/api/tasks.api'
import { getErrorMessage } from '@/shared/api/http'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import type { Project } from '@/shared/types/models'

export function ProjectsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => listProjects(),
  })

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'all-for-counts'],
    queryFn: () => listTasks(),
  })

  const usersQuery = useQuery({
    queryKey: ['users', 'all-active'],
    queryFn: () => listUsers({ page: 1, limit: 100, is_active: true }),
  })

  const membersQueries = useQuery({
    queryKey: ['projects', 'members-map', projectsQuery.data?.map((p) => p.id) ?? []],
    queryFn: async () => {
      const projects = projectsQuery.data ?? []
      const entries = await Promise.all(
        projects.map(async (project) => {
          const members = await listProjectMembers(project.id)
          return [project.id, members.map((m) => m.user_id)] as const
        }),
      )
      return Object.fromEntries(entries) as Record<string, string[]>
    },
    enabled: Boolean(projectsQuery.data?.length),
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const data = projectsQuery.data ?? []
    if (!q) return data
    return data.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q),
    )
  }, [projectsQuery.data, search])

  const taskCountByProject = useMemo(() => {
    const map = new Map<string, number>()
    for (const task of tasksQuery.data ?? []) {
      map.set(task.project_id, (map.get(task.project_id) ?? 0) + 1)
    }
    return map
  }, [tasksQuery.data])

  const usersById = useMemo(
    () => new Map((usersQuery.data?.users ?? []).map((u) => [u.id, u])),
    [usersQuery.data],
  )

  const saveMutation = useMutation({
    mutationFn: async (values: ProjectFormValues) => {
      const payload = {
        name: values.name,
        description: values.description || null,
      }
      if (editing) return updateProject(editing.id, payload)
      return createProject(payload)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setDialogOpen(false)
      setEditing(null)
      setFormError(null)
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      await queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setDeleting(null)
    },
  })

  if (projectsQuery.isLoading) return <LoadingState />
  if (projectsQuery.isError) {
    return (
      <ErrorState
        message={getErrorMessage(projectsQuery.error)}
        onRetry={() => void projectsQuery.refetch()}
      />
    )
  }

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Open a project board to manage issues"
        actionLabel="New project"
        actionIcon={<AddIcon />}
        onAction={() => {
          setEditing(null)
          setFormError(null)
          setDialogOpen(true)
        }}
      />

      <TextField
        size="small"
        placeholder="Search projects…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2, maxWidth: 360 }}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create your first project to open a board."
          actionLabel="New project"
          onAction={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
        />
      ) : (
        <Grid container spacing={2}>
          {filtered.map((project) => {
            const memberIds = membersQueries.data?.[project.id] ?? [project.owner_id]
            const members = memberIds
              .map((id) => usersById.get(id))
              .filter((u): u is NonNullable<typeof u> => Boolean(u))
            return (
              <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProjectCard
                  project={project}
                  taskCount={taskCountByProject.get(project.id) ?? 0}
                  members={members}
                  onEdit={() => {
                    setEditing(project)
                    setFormError(null)
                    setDialogOpen(true)
                  }}
                  onDelete={() => setDeleting(project)}
                />
              </Grid>
            )
          })}
        </Grid>
      )}

      <ProjectFormDialog
        open={dialogOpen}
        project={editing}
        loading={saveMutation.isPending}
        onClose={() => setDialogOpen(false)}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values)
        }}
      />
      {formError ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {formError}
        </Alert>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete project"
        description={`Delete "${deleting?.name}"? Issues and members in this project will also be removed.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  )
}
