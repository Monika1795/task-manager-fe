import { describe, expect, it } from 'vitest'
import { issueKey, projectKeyPrefix } from './issueKey'

describe('issueKey helpers', () => {
  it('builds a short project prefix', () => {
    expect(projectKeyPrefix('Demo Project')).toBe('DEMO')
    expect(projectKeyPrefix('Website Redesign')).toBe('WEBS')
  })

  it('builds issue keys like Jira', () => {
    expect(issueKey('Demo Project', '2')).toBe('DEMO-2')
  })
})
