import { describe, expect, it } from 'vitest'
import { projectSchema } from './project.schema'

describe('projectSchema', () => {
  it('accepts valid project payload', () => {
    const result = projectSchema.safeParse({
      name: 'Demo Project',
      description: 'Hello',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = projectSchema.safeParse({ name: '   ', description: '' })
    expect(result.success).toBe(false)
  })
})
