import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material'
import type { Project, TaskPriority, TaskStatus, User } from '@/shared/types/models'

export interface TaskFilterState {
  search: string
  status: TaskStatus | ''
  priority: TaskPriority | ''
  projectId: string
  assigneeId: string
}

interface TaskFiltersProps {
  value: TaskFilterState
  onChange: (next: TaskFilterState) => void
  projects?: Project[]
  users?: User[]
  showProject?: boolean
  showAssignee?: boolean
}

export function TaskFilters({
  value,
  onChange,
  projects = [],
  users = [],
  showProject = true,
  showAssignee = false,
}: TaskFiltersProps) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      useFlexGap
      sx={{ mb: 2, flexWrap: 'wrap' }}
    >
      <TextField
        size="small"
        placeholder="Search issues…"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        sx={{ minWidth: 220 }}
      />
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="tf-status">Status</InputLabel>
        <Select
          labelId="tf-status"
          label="Status"
          value={value.status}
          onChange={(e) =>
            onChange({ ...value, status: e.target.value as TaskStatus | '' })
          }
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="todo">To Do</MenuItem>
          <MenuItem value="in_progress">In Progress</MenuItem>
          <MenuItem value="done">Done</MenuItem>
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="tf-priority">Priority</InputLabel>
        <Select
          labelId="tf-priority"
          label="Priority"
          value={value.priority}
          onChange={(e) =>
            onChange({ ...value, priority: e.target.value as TaskPriority | '' })
          }
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="low">Low</MenuItem>
          <MenuItem value="medium">Medium</MenuItem>
          <MenuItem value="high">High</MenuItem>
          <MenuItem value="urgent">Urgent</MenuItem>
        </Select>
      </FormControl>
      {showProject ? (
        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel id="tf-project">Project</InputLabel>
          <Select
            labelId="tf-project"
            label="Project"
            value={value.projectId}
            onChange={(e) => onChange({ ...value, projectId: e.target.value })}
          >
            <MenuItem value="">All</MenuItem>
            {projects.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : null}
      {showAssignee ? (
        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel id="tf-assignee">Assignee</InputLabel>
          <Select
            labelId="tf-assignee"
            label="Assignee"
            value={value.assigneeId}
            onChange={(e) => onChange({ ...value, assigneeId: e.target.value })}
          >
            <MenuItem value="">All</MenuItem>
            {users.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : null}
    </Stack>
  )
}
