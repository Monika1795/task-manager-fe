import { z } from 'zod'

export const projectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150, 'Max 150 characters'),
  description: z.string().max(2000).optional().or(z.literal('')),
})

export type ProjectFormValues = z.infer<typeof projectSchema>
