import { Typography } from '@mui/material'
import { issueKey } from '@/shared/utils/issueKey'

interface IssueKeyProps {
  projectName: string
  taskId: string
}

export function IssueKey({ projectName, taskId }: IssueKeyProps) {
  return (
    <Typography
      component="span"
      variant="caption"
      sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: 0.3 }}
    >
      {issueKey(projectName, taskId)}
    </Typography>
  )
}
