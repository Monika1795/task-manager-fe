import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useMemo, useState } from 'react'
import { Box, Card, CardContent, Stack, Typography } from '@mui/material'
import { BoardColumn } from '@/features/tasks/components/BoardColumn'
import { IssueKey } from '@/features/tasks/components/IssueKey'
import type { Task, TaskStatus, User } from '@/shared/types/models'

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'done']

interface BoardViewProps {
  tasks: Task[]
  projectName: string
  usersById: Map<string, User>
  onOpenTask: (task: Task) => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
}

export function BoardView({
  tasks,
  projectName,
  usersById,
  onOpenTask,
  onStatusChange,
}: BoardViewProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      done: [],
    }
    for (const task of tasks) {
      map[task.status]?.push(task)
    }
    return map
  }, [tasks])

  const activeTask = tasks.find((t) => t.id === activeId) ?? null

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null)
    const { active, over } = event
    if (!over) return

    const taskId = String(active.id)
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return

    const overId = String(over.id)
    const nextStatus: TaskStatus = COLUMNS.includes(overId as TaskStatus)
      ? (overId as TaskStatus)
      : (tasks.find((t) => t.id === overId)?.status ?? task.status)

    if (nextStatus !== task.status) {
      onStatusChange(taskId, nextStatus)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <Stack
        direction="row"
        spacing={2}
        sx={{
          overflowX: 'auto',
          pb: 1,
          alignItems: 'flex-start',
          minHeight: 420,
        }}
      >
        {COLUMNS.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            tasks={grouped[status]}
            projectName={projectName}
            usersById={usersById}
            onOpenTask={onOpenTask}
          />
        ))}
      </Stack>

      <DragOverlay>
        {activeTask ? (
          <Card sx={{ width: 260, boxShadow: 6 }}>
            <CardContent sx={{ p: 1.5 }}>
              <IssueKey projectName={projectName} taskId={activeTask.id} />
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
                {activeTask.title}
              </Typography>
              <Box sx={{ height: 8 }} />
            </CardContent>
          </Card>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
