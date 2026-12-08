import { useMemo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Card,
  CardContent,
  Grid,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { getDashboardSummary } from '@/features/home/api/dashboard.api'
import { IssueKey } from '@/features/tasks/components/IssueKey'
import { getErrorMessage } from '@/shared/api/http'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import { PriorityChip } from '@/shared/components/PriorityChip'
import { StatusChip } from '@/shared/components/StatusChip'
import { formatDate } from '@/shared/utils/format'
import { projectKeyPrefix } from '@/shared/utils/issueKey'

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" sx={{ mt: 1 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}

export function HomePage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: getDashboardSummary,
  })

  const projectsById = useMemo(
    () => new Map((data?.recentProjects ?? []).map((p) => [p.id, p])),
    [data?.recentProjects],
  )

  if (isLoading) return <LoadingState />
  if (isError || !data) {
    return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
  }

  return (
    <>
      <PageHeader title="Home" subtitle="Overview of projects and issues" />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Total projects" value={data.totalProjects} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Total issues" value={data.totalTasks} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Completed issues" value={data.completedTasks} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Pending issues" value={data.pendingTasks} />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Recent projects
              </Typography>
              {data.recentProjects.length === 0 ? (
                <EmptyState title="No projects yet" />
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Key</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Created</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recentProjects.map((project) => (
                      <TableRow key={project.id} hover>
                        <TableCell>
                          <Typography variant="caption" color="primary" sx={{ fontWeight: 700 }}>
                            {projectKeyPrefix(project.name)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Link
                            component={RouterLink}
                            to={`/projects/${project.id}`}
                            underline="hover"
                          >
                            {project.name}
                          </Link>
                        </TableCell>
                        <TableCell>{formatDate(project.created_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Recent issues
              </Typography>
              {data.recentTasks.length === 0 ? (
                <EmptyState title="No issues yet" />
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Key</TableCell>
                      <TableCell>Summary</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Priority</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recentTasks.map((task) => {
                      const projectName =
                        projectsById.get(task.project_id)?.name ?? 'PROJ'
                      return (
                        <TableRow key={task.id} hover>
                          <TableCell>
                            <Link
                              component={RouterLink}
                              to={`/projects/${task.project_id}/issues/${task.id}?returnTo=${encodeURIComponent('/')}`}
                              underline="hover"
                            >
                              <IssueKey projectName={projectName} taskId={task.id} />
                            </Link>
                          </TableCell>
                          <TableCell>{task.title}</TableCell>
                          <TableCell>
                            <StatusChip status={task.status} />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row">
                              <PriorityChip priority={task.priority} />
                            </Stack>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}
