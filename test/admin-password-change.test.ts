import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import bcrypt from 'bcrypt'
import { createEvent } from 'h3'
import type { Database } from 'db0'
import type { DatabaseType, DatabaseConfig, ModuleOptions, UserWithoutPassword } from '../src/types'
import { cleanupTestSetup, createTestSetup } from './test-setup'
import { createUsersTable, createPersonalAccessTokensTable, createUser, findUserById } from '../src/runtime/server/utils'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { startSession, getSessionUser } from '../src/runtime/server/utils/auth-session'

let testOptions: ModuleOptions

vi.mock('#imports', () => ({
  useRuntimeConfig: () => ({ nuxtUsers: testOptions })
}))

const { default: patchUser } = await import('../src/runtime/server/api/nuxt-users/[id].patch')
const { default: patchMe } = await import('../src/runtime/server/api/nuxt-users/me.patch')

const OLD_PASSWORD = 'password123'
const NEW_PASSWORD = 'Different456!'

/** A real h3 event with a parsed body, as the authorization middleware hands it to the endpoint */
const makeEvent = (body?: Record<string, unknown>, caller?: unknown, id?: number, token?: string) => {
  const req = new IncomingMessage(new Socket())
  req.method = 'PATCH'
  if (token) {
    req.headers.cookie = `auth_token=${token}`
  }
  Object.assign(req, { body })
  const event = createEvent(req, new ServerResponse(req))
  event.context.params = { id: String(id) }
  if (caller) {
    event.context.nuxtUsers = { user: caller as UserWithoutPassword }
  }
  return event
}

describe('Password change by an admin (PATCH /api/nuxt-users/:id)', () => {
  let db: Database
  let dbType: DatabaseType
  let admin: Awaited<ReturnType<typeof createUser>>
  let user: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    dbType = (process.env.DB_CONNECTOR || 'sqlite') as DatabaseType
    let dbConfig: DatabaseConfig = { path: './_admin_password' }
    if (dbType === 'mysql' || dbType === 'postgresql') {
      dbConfig = {
        host: process.env.DB_HOST,
        port: Number.parseInt(process.env.DB_PORT || (dbType === 'mysql' ? '3306' : '5432')),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      }
    }
    const settings = await createTestSetup({ dbType, dbConfig })
    db = settings.db
    // The shared test options switch every password rule off
    testOptions = { ...settings.testOptions, passwordValidation: { ...settings.testOptions.passwordValidation, minLength: 8 } }
    await createUsersTable(testOptions)
    await addActiveToUsers(testOptions)
    await createPersonalAccessTokensTable(testOptions)
    admin = await createUser({ email: 'admin@example.com', name: 'Admin', password: OLD_PASSWORD, role: 'admin' }, testOptions)
    user = await createUser({ email: 'user@example.com', name: 'Original', password: OLD_PASSWORD }, testOptions)
  })

  afterEach(async () => {
    const path = testOptions.connector!.options.path!
    await cleanupTestSetup(dbType, db, [path], testOptions.tables.personalAccessTokens)
    await cleanupTestSetup(dbType, db, [path], testOptions.tables.users)
  })

  const passwordMatches = async (id: number, password: string) => {
    const stored = await findUserById(id, testOptions, true)
    return bcrypt.compare(password, stored!.password)
  }

  it('stores the new password, also when the email changes in the same request', async () => {
    const response = await patchUser(makeEvent({ email: 'renamed@example.com', password: NEW_PASSWORD }, admin, user.id))

    expect(response.user.email).toBe('renamed@example.com')
    expect(response.user).not.toHaveProperty('password')
    expect(await passwordMatches(user.id, NEW_PASSWORD)).toBe(true)
    expect(await passwordMatches(user.id, OLD_PASSWORD)).toBe(false)
    expect(await passwordMatches(admin.id, OLD_PASSWORD)).toBe(true)
  })

  it('ends the sessions of the user, and only theirs', async () => {
    const userToken = await startSession(makeEvent(), { ...user, active: true }, 'password', testOptions)
    const adminToken = await startSession(makeEvent(), { ...admin, active: true }, 'password', testOptions)

    await patchUser(makeEvent({ password: NEW_PASSWORD }, admin, user.id))

    expect(await getSessionUser(makeEvent(undefined, undefined, undefined, userToken), testOptions)).toBeNull()
    expect(await getSessionUser(makeEvent(undefined, undefined, undefined, adminToken), testOptions)).toMatchObject({ id: admin.id })
  })

  it.each([{ password: '' }, {}])('keeps the password and the sessions with %j', async (passwordField) => {
    const token = await startSession(makeEvent(), { ...user, active: true }, 'password', testOptions)

    const response = await patchUser(makeEvent({ name: 'Renamed', ...passwordField }, admin, user.id))

    expect(response.user.name).toBe('Renamed')
    expect(await passwordMatches(user.id, OLD_PASSWORD)).toBe(true)
    expect(await getSessionUser(makeEvent(undefined, undefined, undefined, token), testOptions)).toMatchObject({ id: user.id })
  })

  it.each(['a', { a: 1 }, 12345678])('refuses the password %j without changing anything', async (password) => {
    await expect(patchUser(makeEvent({ name: 'Renamed', password }, admin, user.id))).rejects.toMatchObject({ statusCode: 400 })

    expect(await passwordMatches(user.id, OLD_PASSWORD)).toBe(true)
    expect((await findUserById(user.id, testOptions))?.name).toBe('Original')
  })

  it('refuses to change the own password, which needs the current one', async () => {
    await expect(patchUser(makeEvent({ password: NEW_PASSWORD }, admin, admin.id))).rejects.toMatchObject({ statusCode: 403 })
    expect(await passwordMatches(admin.id, OLD_PASSWORD)).toBe(true)
  })

  it('refuses an anonymous caller and a caller who may not manage the user', async () => {
    await expect(patchUser(makeEvent({ password: NEW_PASSWORD }, undefined, user.id))).rejects.toMatchObject({ statusCode: 401 })
    await expect(patchUser(makeEvent({ password: NEW_PASSWORD }, user, admin.id))).rejects.toMatchObject({ statusCode: 403 })
    expect(await passwordMatches(user.id, OLD_PASSWORD)).toBe(true)
    expect(await passwordMatches(admin.id, OLD_PASSWORD)).toBe(true)
  })

  it('PATCH /me still ignores a password', async () => {
    await patchMe(makeEvent({ name: 'Renamed', password: NEW_PASSWORD }, user))
    expect(await passwordMatches(user.id, OLD_PASSWORD)).toBe(true)
  })
})
