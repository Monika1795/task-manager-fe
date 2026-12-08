import { Box, Button, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actionLabel?: string
  onAction?: () => void
  actionIcon?: ReactNode
  extra?: ReactNode
}

export function PageHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  actionIcon,
  extra,
}: PageHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        mb: 3,
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', sm: 'center' },
      }}
    >
      <Box>
        <Typography variant="h5">{title}</Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        {extra}
        {actionLabel && onAction ? (
          <Button variant="contained" onClick={onAction} startIcon={actionIcon}>
            {actionLabel}
          </Button>
        ) : null}
      </Stack>
    </Stack>
  )
}
