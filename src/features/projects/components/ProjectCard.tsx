import { Link as RouterLink } from 'react-router-dom'
import {
  AvatarGroup,
  Box,
  Card,
  CardActionArea,
  CardContent,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { UserAvatar } from '@/shared/components/UserAvatar'
import type { Project, User } from '@/shared/types/models'
import { projectKeyPrefix } from '@/shared/utils/issueKey'
import { formatDate } from '@/shared/utils/format'

interface ProjectCardProps {
  project: Project
  taskCount: number
  members: User[]
  onEdit: () => void
  onDelete: () => void
}

export function ProjectCard({
  project,
  taskCount,
  members,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea component={RouterLink} to={`/projects/${project.id}`} sx={{ height: '100%' }}>
        <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="caption" color="primary" sx={{ fontWeight: 700 }}>
                {projectKeyPrefix(project.name)}
              </Typography>
              <Typography variant="h6" sx={{ mt: 0.25 }}>
                {project.name}
              </Typography>
            </Box>
            <Stack direction="row" onClick={(e) => e.preventDefault()}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onEdit()
                }}
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                color="error"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onDelete()
                }}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1,
              mb: 2,
              flex: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {project.description || 'No description'}
          </Typography>

          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              {taskCount} issue{taskCount === 1 ? '' : 's'} · {formatDate(project.created_at)}
            </Typography>
            <AvatarGroup
              max={4}
              sx={{
                '& .MuiAvatar-root': { width: 26, height: 26, fontSize: 11 },
              }}
            >
              {members.map((member) => (
                <UserAvatar key={member.id} user={member} size={26} bare />
              ))}
            </AvatarGroup>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
