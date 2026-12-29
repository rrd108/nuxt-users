import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createError } from 'h3'
import type { H3Event } from 'h3'
import bcrypt from 'bcrypt'
import { defaultOptions } from '../../src/module'

const mockReadBody = vi.fn()
const mockSql = vi.fn()
const mockStartSession = vi.fn()
let options = defaultOptions

vi.mock('h3', async importOriginal => ({
  ...await importOriginal<typeof import('h3')>(),
  defineEventHandler: vi.fn(handler => handler),
  readBody: () => mockReadBody()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: () => ({ nuxtUsers: options })
}))

vi.mock('../../src/runtime/server/utils', () => ({
  useDb: async () => ({ sql: mockSql }),
  startSession: (...args: unknown[]) => mockStartSession(...args)
}))

const { default: login } = await import('../../src/runtime/server/api/nuxt-users/session/index.post')

const STORED_HASH = bcrypt.hashSync('Right-Password-1', 10)

describe('Login endpoint', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    options = defaultOptions
    mockReadBody.mockResolvedValue({ email: 'someone@example.com', password: 'Wrong-Password-1' })
  })

  it('answers an unknown email like a wrong password, at the cost of a password comparison', async () => {
    const compare = vi.spyOn(bcrypt, 'compare')

    mockSql.mockResolvedValue({ rows: [{ id: 1, email: 'someone@example.com', password: STORED_HASH }] })
    const wrongPassword = await login({} as H3Event).catch((error: unknown) => error)

    mockSql.mockResolvedValue({ rows: [] })
    const unknownEmail = await login({} as H3Event).catch((error: unknown) => error)

    expect(wrongPassword).toMatchObject({ statusCode: 401, statusMessage: 'Invalid email or password' })
    expect(unknownEmail).toEqual(wrongPassword)

    // One real comparison each, at the cost factor of stored passwords (a malformed hash would return at once)
    expect(compare).toHaveBeenCalledTimes(2)
    expect(bcrypt.getRounds(String(compare.mock.calls[1]![1]))).toBe(10)
  })

  describe('for an unconfirmed user with the right password', () => {
    beforeEach(() => {
      mockReadBody.mockResolvedValue({ email: 'someone@example.com', password: 'Right-Password-1' })
      mockSql.mockResolvedValue({ rows: [{ id: 1, email: 'someone@example.com', password: STORED_HASH, active: false }] })
      mockStartSession.mockReset().mockRejectedValue(createError({ statusCode: 403, statusMessage: 'User account is inactive' }))
    })

    it('answers like a wrong password with hideExistingEmails, or registering and logging in would reveal existing emails', async () => {
      options = { ...defaultOptions, auth: { ...defaultOptions.auth, hideExistingEmails: true } }

      await expect(login({} as H3Event)).rejects.toMatchObject({ statusCode: 401, statusMessage: 'Invalid email or password' })
      expect(mockStartSession).not.toHaveBeenCalled()
    })

    it('says that the user is inactive without the option', async () => {
      await expect(login({} as H3Event)).rejects.toMatchObject({ statusCode: 403, statusMessage: 'User account is inactive' })
    })
  })
})
