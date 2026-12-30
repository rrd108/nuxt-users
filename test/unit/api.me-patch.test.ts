import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { H3Event } from 'h3'
import type { UserWithoutPassword } from '../../src/types'
import { defaultOptions } from '../../src/module'

// The rules of the change are tested against a real database in test/user-changes.test.ts
vi.mock('h3', async importOriginal => ({
  ...await importOriginal<typeof import('h3')>(),
  readBody: vi.fn()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: vi.fn(() => ({ nuxtUsers: defaultOptions }))
}))

vi.mock('../../src/runtime/server/services/user-changes', () => ({
  updateOwnProfile: vi.fn()
}))

const { default: updateMe } = await import('../../src/runtime/server/api/nuxt-users/me.patch')
const { updateOwnProfile } = await import('../../src/runtime/server/services/user-changes')
const { readBody } = await import('h3')

describe('PATCH /api/nuxt-users/me', () => {
  const user: UserWithoutPassword = { id: 7, email: 'me@example.com', name: 'Me', role: 'user', created_at: '', updated_at: '', active: true }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(readBody).mockResolvedValue({ name: 'New Name' })
  })

  it('updates the user stored in context by the authorization middleware', async () => {
    vi.mocked(updateOwnProfile).mockResolvedValue({ ...user, name: 'New Name' })

    const response = await updateMe({ context: { nuxtUsers: { user } } } as unknown as H3Event)

    expect(updateOwnProfile).toHaveBeenCalledWith(user, { name: 'New Name' }, defaultOptions)
    expect(response.user.name).toBe('New Name')
  })

  it('answers 401 without an authenticated user', async () => {
    await expect(updateMe({ context: {} } as H3Event)).rejects.toMatchObject({ statusCode: 401 })
    expect(updateOwnProfile).not.toHaveBeenCalled()
  })
})
