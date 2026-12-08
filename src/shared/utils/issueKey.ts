/** FE-only Jira-like issue key. Not persisted on the backend. */
export function projectKeyPrefix(name: string): string {
  const letters = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  return (letters.slice(0, 4) || 'PROJ').padEnd(2, 'X')
}

export function issueKey(projectName: string, taskId: string): string {
  return `${projectKeyPrefix(projectName)}-${taskId}`
}
