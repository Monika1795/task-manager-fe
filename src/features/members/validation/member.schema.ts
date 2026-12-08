import { z } from 'zod'

export const createMemberSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .max(72, 'At most 72 characters'),
})

export const updateMemberSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.email('Enter a valid email'),
})

export type CreateMemberFormValues = z.infer<typeof createMemberSchema>
export type UpdateMemberFormValues = z.infer<typeof updateMemberSchema>
