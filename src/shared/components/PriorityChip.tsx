import { Chip } from '@mui/material'
import type { TaskPriority } from '@/shared/types/models'
import { titleCase } from '@/shared/utils/format'

const colorMap: Record<
  TaskPriority,
  'default' | 'success' | 'warning' | 'error'
> = {
  low: 'default',
  medium: 'success',
  high: 'warning',
  urgent: 'error',
}

export function PriorityChip({ priority }: { priority: TaskPriority }) {
  return (
    <Chip size="small" variant="outlined" label={titleCase(priority)} color={colorMap[priority]} />
  )
}
