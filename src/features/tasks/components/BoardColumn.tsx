import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Box, Typography } from '@mui/material'
import { IssueCard } from '@/features/tasks/components/IssueCard'
import type { Task, TaskStatus, User } from '@/shared/types/models'
import { titleCase } from '@/shared/utils/format'

const LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

interface BoardColumnProps {
  status: TaskStatus
  tasks: Task[]
  projectName: string
  usersById: Map<string, User>
  onOpenTask: (task: Task) => void
}

export function BoardColumn({
  status,
  tasks,
  projectName,
  usersById,
  onOpenTask,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minWidth: 280,
        flex: 1,
        bgcolor: isOver ? 'rgba(79,70,229,0.08)' : '#F1F5F9',
        borderRadius: 2,
        p: 1.5,
        border: '1px solid',
        borderColor: isOver ? 'primary.main' : 'transparent',
        transition: 'background-color 0.15s, border-color 0.15s',
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{ mb: 1.5, px: 0.5, color: 'text.secondary', fontWeight: 700 }}
      >
        {LABELS[status] ?? titleCase(status)} · {tasks.length}
      </Typography>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        {tasks.map((task) => (
          <IssueCard
            key={task.id}
            task={task}
            projectName={projectName}
            assignee={task.assignee_id ? usersById.get(task.assignee_id) : null}
            onClick={() => onOpenTask(task)}
            draggable
          />
        ))}
      </SortableContext>

      {tasks.length === 0 ? (
        <Box
          sx={{
            py: 4,
            textAlign: 'center',
            color: 'text.secondary',
            fontSize: 13,
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 1.5,
          }}
        >
          Drop issues here
        </Box>
      ) : null}
    </Box>
  )
}
