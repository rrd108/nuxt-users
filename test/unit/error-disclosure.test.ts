import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { H3Error, H3Event } from 'h3'
import { defaultOptions } from '../../src/module'

vi.mock('#imports', () => ({ useRuntimeConfig: vi.fn(() => ({ nuxtUsers: defaultOptions })) }))

vi.mock('h3', async importOriginal => ({
  ...await importOriginal<typeof import('h3')>(),
  defineEventHandler: vi.fn(handler => handler),
  readBody: vi.fn(),
  getQuery: vi.fn(() => ({}))
}))

vi.mock('../../src/runtime/server/utils', async importOriginal => ({
  ...await importOriginal<typeof import('../../src/runtime/server/utils')>(),
  useDb: vi.fn(),
  createUser: vi.fn(),
  findUserById: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('../../src/runtime/server/services/registration', () => ({ registerUser: vi.fn() }))

const h3 = await import('h3')
const utils = await import('../../src/runtime/server/utils')
const { registerUser } = await import('../../src/runtime/server/services/registration')

const admin = { id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin', active: true, created_at: '', updated_at: '' }
const target = { ...admin, id: 2, email: 'user@example.com', role: 'user' }
const event = { context: { params: { id: '2' }, nuxtUsers: { user: admin } }, node: { req: { headers: {} } }, waitUntil: () => {} } as unknown as H3Event

const load = async (name: string) =>
  (await import(`../../src/runtime/server/api/nuxt-users/${name}.ts`)).default as (event: H3Event) => Promise<unknown>

const handlers = ['register.post', 'index.post', 'index.get', 'inactive.get', 'me.patch', '[id].get', '[id].patch', '[id].delete']

const failWith = (error: Error) => {
  vi.mocked(utils.useDb).mockResolvedValue({ sql: vi.fn().mockRejectedValue(error) } as never)
  vi.mocked(utils.createUser).mockRejectedValue(error)
  vi.mocked(utils.updateUser).mockRejectedValue(error)
  vi.mocked(utils.deleteUser).mockRejectedValue(error)
  vi.mocked(registerUser).mockRejectedValue(error)
}

describe('Internal errors', () => {
  let logged: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(h3.readBody).mockResolvedValue({ email: 'new@example.com', name: 'New', password: 'Secret-123' })
    vi.mocked(utils.findUserById).mockResolvedValue(target as never)
  })

  afterEach(() => {
    logged.mockRestore()
  })

  it.each(handlers)('%s answers 500 without the details, and logs them', async (name) => {
    const handler = await load(name)
    const error = new Error('connect ECONNREFUSED 10.0.0.5:3306')
    failWith(error)
    if (name === '[id].get') {
      vi.mocked(utils.findUserById).mockRejectedValue(error)
    }
    if (name === 'me.patch') {
      vi.mocked(h3.readBody).mockResolvedValue({ name: 'New' })
    }

    const answer = await handler(event).catch(error => error) as H3Error

    expect(answer.statusCode).toBe(500)
    expect(JSON.stringify([answer.message, answer.statusMessage, answer.data])).not.toContain('ECONNREFUSED')
    expect(logged.mock.calls.flat().join(' ')).toContain('ECONNREFUSED')
  })

  it('register does not reveal that siteUrl is not configured', async () => {
    const handler = await load('register.post')
    vi.stubEnv('NODE_ENV', 'production')

    const answer = await handler(event).catch(error => error) as H3Error
    vi.unstubAllEnvs()

    expect(answer).toMatchObject({ statusCode: 500, statusMessage: 'Registration failed' })
  })

  it('register answers 400 to an empty body', async () => {
    vi.mocked(h3.readBody).mockResolvedValue(undefined)

    await expect((await load('register.post'))(event)).rejects.toMatchObject({ statusCode: 400, statusMessage: 'Email, name, and password are required' })
  })
})

describe('Errors the user can act on', () => {
  beforeEach(() => {
    vi.mocked(h3.readBody).mockResolvedValue({ name: 'New' })
    vi.mocked(utils.findUserById).mockResolvedValue(target as never)
  })

  it.each([
    ['me.patch', 'A user with this email already exists', 409, 'A user with this email already exists'],
    ['[id].patch', 'A user with this email already exists', 409, 'A user with this email already exists'],
    ['[id].patch', 'Invalid role "x". Allowed roles: admin', 400, 'Error updating user: Invalid role "x". Allowed roles: admin'],
    ['me.patch', 'Invalid value for name: expected a string.', 400, 'Invalid value for name: expected a string.'],
    ['[id].delete', 'User not found.', 404, 'Error deleting user: User not found.']
  ])('%s still says: %s', async (name, message, statusCode, statusMessage) => {
    const handler = await load(name)
    failWith(new Error(message))

    await expect(handler(event)).rejects.toMatchObject({ statusCode, statusMessage })
  })

  it('register says which password rule failed', async () => {
    vi.mocked(h3.readBody).mockResolvedValue({ email: 'new@example.com', name: 'New', password: 'x' })
    const message = 'Password validation failed: passwordStrength.errors.minLength|8'
    failWith(new Error(message))

    await expect((await load('register.post'))(event)).rejects.toMatchObject({ statusCode: 400, statusMessage: message })
  })
})
