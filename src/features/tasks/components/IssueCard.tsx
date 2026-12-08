import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Box, Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material'
import { IssueKey } from '@/features/tasks/components/IssueKey'
import { PriorityChip } from '@/shared/components/PriorityChip'
import { UserAvatar } from '@/shared/components/UserAvatar'
import type { Task, User } from '@/shared/types/models'

interface IssueCardProps {
  task: Task
  projectName: string
  assignee?: User | null
  onClick: () => void
  draggable?: boolean
}

export function IssueCard({
  task,
  projectName,
  assignee,
  onClick,
  draggable = false,
}: IssueCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
    disabled: !draggable,
  })

  return (
    <Card
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
      }}
      sx={{
        mb: 1,
        bgcolor: 'background.paper',
        boxShadow: isDragging ? 4 : 'none',
        cursor: draggable ? 'grab' : 'pointer',
      }}
      {...(draggable ? { ...attributes, ...listeners } : {})}
    >
      <CardActionArea onClick={onClick}>
        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
          <IssueKey projectName={projectName} taskId={task.id} />
          <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600, lineHeight: 1.35 }}>
            {task.title}
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ mt: 1.25, alignItems: 'center', justifyContent: 'space-between' }}
          >
            <PriorityChip priority={task.priority} />
            <Box>
              <UserAvatar user={assignee} size={24} />
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
