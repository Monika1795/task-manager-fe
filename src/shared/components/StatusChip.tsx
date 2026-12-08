import { Chip } from '@mui/material'
import type { TaskStatus } from '@/shared/types/models'
import { titleCase } from '@/shared/utils/format'

const colorMap: Record<TaskStatus, 'default' | 'info' | 'success'> = {
  todo: 'default',
  in_progress: 'info',
  done: 'success',
}

export function StatusChip({ status }: { status: TaskStatus }) {
  return <Chip size="small" label={titleCase(status)} color={colorMap[status]} />
}
