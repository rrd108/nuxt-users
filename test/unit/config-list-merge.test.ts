import { describe, it, expect } from 'vitest'
import { describeMergedAuthLists } from '../../src/config-list-merge'

describe('describeMergedAuthLists', () => {
  it('names each security list that both sources set', () => {
    const messages = describeMergedAuthLists(
      { whitelist: ['/pricing'], permissions: { editor: ['/posts/*'], viewer: ['/a'] } },
      { whitelist: ['/about'], permissions: { editor: ['/drafts/*'] }, roleManagers: ['admin'] }
    )
    expect(messages).toHaveLength(2)
    expect(messages[0]).toContain('auth.whitelist')
    expect(messages[0]).toContain('["/pricing"]')
    expect(messages[0]).toContain('["/about"]')
    expect(messages[1]).toContain('auth.permissions.editor')
  })

  it('stays quiet when only one source sets a list, or a list is empty', () => {
    expect(describeMergedAuthLists({ whitelist: ['/a'] }, { roleManagers: ['admin'] })).toEqual([])
    expect(describeMergedAuthLists({ whitelist: [] }, { whitelist: ['/a'] })).toEqual([])
    expect(describeMergedAuthLists(undefined, { whitelist: ['/a'] })).toEqual([])
  })
})
