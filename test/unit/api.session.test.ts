import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { H3Event } from 'h3'
import bcrypt from 'bcrypt'
import { defaultOptions } from '../../src/module'

const mockReadBody = vi.fn()
const mockSql = vi.fn()

vi.mock('h3', async importOriginal => ({
  ...await importOriginal<typeof import('h3')>(),
  defineEventHandler: vi.fn(handler => handler),
  readBody: () => mockReadBody()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: () => ({ nuxtUsers: defaultOptions })
}))

vi.mock('../../src/runtime/server/utils', () => ({
  useDb: async () => ({ sql: mockSql }),
  startSession: vi.fn()
}))

const { default: login } = await import('../../src/runtime/server/api/nuxt-users/session/index.post')

const STORED_HASH = bcrypt.hashSync('Right-Password-1', 10)

describe('Login endpoint', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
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
})
