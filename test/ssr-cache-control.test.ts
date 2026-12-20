import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { setup, fetch } from '@nuxt/test-utils/e2e'
import type { Database } from 'db0'
import { fileURLToPath } from 'node:url'
import type { DatabaseConfig, DatabaseType, ModuleOptions } from '../src/types'
import { createUser } from '../src/runtime/server/utils/user'
import { createUsersTable } from '../src/runtime/server/utils/create-users-table'
import { createPersonalAccessTokensTable } from '../src/runtime/server/utils/create-personal-access-tokens-table'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { cleanupTestSetup, createTestSetup } from './test-setup'

describe('SSR pages of a signed-in user', async () => {
  let db: Database
  let testOptions: ModuleOptions
  let dbType: DatabaseType

  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/login_logout', import.meta.url)),
  })

  beforeEach(async () => {
    dbType = process.env.DB_CONNECTOR as DatabaseType || 'sqlite'
    const dbConfig: DatabaseConfig = dbType === 'sqlite'
      ? { path: './_login_logout-test' }
      : {
          host: process.env.DB_HOST,
          port: Number.parseInt(process.env.DB_PORT || (dbType === 'mysql' ? '3306' : '5432')),
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME
        }
    const settings = await createTestSetup({ dbType, dbConfig })
    db = settings.db
    testOptions = settings.testOptions

    await createUsersTable(testOptions)
    await createPersonalAccessTokensTable(testOptions)
    await addActiveToUsers(testOptions)
    await createUser({ email: 'cache@example.com', name: 'Cache User', password: 'Gauranga-108' }, testOptions)
  })

  afterEach(async () => {
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.users)
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.personalAccessTokens)
  })

  it('marks the page private when it carries the user, and not otherwise', async () => {
    const login = await fetch('/api/nuxt-users/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'cache@example.com', password: 'Gauranga-108' })
    })
    const cookie = login.headers.get('set-cookie')!.split(';')[0]!

    const signedIn = await fetch('/', { headers: { cookie } })
    expect(signedIn.status).toBe(200)
    expect(signedIn.headers.get('cache-control')).toBe('private, no-store')

    const anonymous = await fetch('/')
    expect(anonymous.headers.get('cache-control')).not.toBe('private, no-store')
  })
})
