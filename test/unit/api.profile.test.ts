import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { UserWithoutPassword } from '../../src/types'
import type { H3Event } from 'h3'
import { defaultOptions } from '../../src/module'

// Reading the session itself is covered against a real database in test/auth-session.test.ts
vi.mock('h3', () => ({
  defineEventHandler: vi.fn(handler => handler),
  createError: vi.fn((error) => {
    throw error
  }),
  readBody: vi.fn()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: vi.fn(() => ({ nuxtUsers: defaultOptions }))
}))

vi.mock('../../src/runtime/server/utils', () => ({
  requireSessionUser: vi.fn()
}))

vi.mock('../../src/runtime/server/services/user-changes', () => ({
  changeOwnPassword: vi.fn()
}))

const profileApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/me.get')
const passwordChangeApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/password/index.patch')
const utils = await import('../../src/runtime/server/utils')
const h3 = await import('h3')
const { changeOwnPassword } = await import('../../src/runtime/server/services/user-changes')

const testUser: UserWithoutPassword = {
  id: 1,
  email: 'profile@example.com',
  name: 'Profile Test User',
  role: 'user',
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
  active: true
}
const unauthorized = { statusCode: 401, statusMessage: 'Unauthorized - No authentication token found' }
const event = {} as H3Event

describe('Profile API Route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the session user, without a password', async () => {
    vi.mocked(utils.requireSessionUser).mockResolvedValue(testUser)

    const response = await profileApiEndpoint.default(event)

    expect(utils.requireSessionUser).toHaveBeenCalledWith(event, defaultOptions)
    expect(response.user).toEqual(testUser)
    expect('password' in response.user).toBe(false)
  })

  it('answers 401 without a valid session', async () => {
    vi.mocked(utils.requireSessionUser).mockRejectedValue(unauthorized)

    await expect(profileApiEndpoint.default(event)).rejects.toMatchObject({ statusCode: 401 })
  })
})

// The rules of the change are tested against a real database in test/user-changes.test.ts
describe('Password Change API Route', () => {
  it('passes the request on and confirms the change', async () => {
    const body = { currentPassword: 'OldPassword123', newPassword: 'NewPassword123', newPasswordConfirmation: 'NewPassword123' }
    vi.mocked(utils.requireSessionUser).mockResolvedValue(testUser)
    vi.mocked(h3.readBody).mockResolvedValue(body)

    const response = await passwordChangeApiEndpoint.default(event)

    expect(changeOwnPassword).toHaveBeenCalledWith(event, testUser, body, defaultOptions)
    expect(response.message).toBe('Password updated successfully')
  })

  it('answers 401 without a valid session, before it reads the body', async () => {
    vi.clearAllMocks()
    vi.mocked(utils.requireSessionUser).mockRejectedValue(unauthorized)

    await expect(passwordChangeApiEndpoint.default(event)).rejects.toMatchObject({ statusCode: 401 })
    expect(h3.readBody).not.toHaveBeenCalled()
    expect(changeOwnPassword).not.toHaveBeenCalled()
  })
})
