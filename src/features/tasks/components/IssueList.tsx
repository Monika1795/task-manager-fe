import { Link as RouterLink } from 'react-router-dom'
import {
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { IssueKey } from '@/features/tasks/components/IssueKey'
import { EmptyState } from '@/shared/components/EmptyState'
import { PriorityChip } from '@/shared/components/PriorityChip'
import { StatusChip } from '@/shared/components/StatusChip'
import { UserAvatar } from '@/shared/components/UserAvatar'
import type { Project, Task, User } from '@/shared/types/models'
import { formatDate } from '@/shared/utils/format'

interface IssueListProps {
  tasks: Task[]
  projectsById: Map<string, Project>
  usersById: Map<string, User>
  onOpenTask: (task: Task) => void
  showProject?: boolean
  emptyActionLabel?: string
  onEmptyAction?: () => void
}

export function IssueList({
  tasks,
  projectsById,
  usersById,
  onOpenTask,
  showProject = false,
  emptyActionLabel,
  onEmptyAction,
}: IssueListProps) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No issues found"
        description="Try adjusting filters or create a new issue."
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    )
  }

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell width={110}>Key</TableCell>
          <TableCell>Summary</TableCell>
          {showProject ? <TableCell>Project</TableCell> : null}
          <TableCell>Status</TableCell>
          <TableCell>Priority</TableCell>
          <TableCell>Assignee</TableCell>
          <TableCell>Due</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {tasks.map((task) => {
          const project = projectsById.get(task.project_id)
          const projectName = project?.name ?? 'PROJ'
          const assignee = task.assignee_id ? usersById.get(task.assignee_id) : null
          return (
            <TableRow
              key={task.id}
              hover
              sx={{ cursor: 'pointer' }}
              onClick={() => onOpenTask(task)}
            >
              <TableCell>
                <IssueKey projectName={projectName} taskId={task.id} />
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {task.title}
                </Typography>
              </TableCell>
              {showProject ? (
                <TableCell onClick={(e) => e.stopPropagation()}>
                  {project ? (
                    <Link
                      component={RouterLink}
                      to={`/projects/${project.id}`}
                      underline="hover"
                    >
                      {project.name}
                    </Link>
                  ) : (
                    task.project_id
                  )}
                </TableCell>
              ) : null}
              <TableCell>
                <StatusChip status={task.status} />
              </TableCell>
              <TableCell>
                <PriorityChip priority={task.priority} />
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <UserAvatar user={assignee} size={24} />
                  <Typography variant="body2">{assignee?.name ?? 'Unassigned'}</Typography>
                </Stack>
              </TableCell>
              <TableCell>{formatDate(task.due_date)}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
