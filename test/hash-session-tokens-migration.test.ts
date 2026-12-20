import crypto from 'node:crypto'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import type { Database } from 'db0'
import type { DatabaseConfig, DatabaseType, ModuleOptions } from '../src/types'
import { cleanupTestSetup, createTestSetup } from './test-setup'
import { createUsersTable, createPersonalAccessTokensTable, createUser } from '../src/runtime/server/utils'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { hashSessionTokens } from '../src/runtime/server/utils/hash-session-tokens'
import { getCurrentUserFromToken } from '../src/runtime/server/utils/auth-session'

describe('hashSessionTokens migration', () => {
  let db: Database
  let testOptions: ModuleOptions
  let dbType: DatabaseType

  beforeEach(async () => {
    dbType = process.env.DB_CONNECTOR as DatabaseType || 'sqlite'
    const dbConfig: DatabaseConfig = dbType === 'sqlite'
      ? { path: './_hash_session_tokens_migration' }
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
    await addActiveToUsers(testOptions)
    await createPersonalAccessTokensTable(testOptions)
  })

  afterEach(async () => {
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.users)
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.personalAccessTokens)
  })

  it('keeps a session issued before the migration working and stores no raw token', async () => {
    const user = await createUser({ email: 'legacy-session@example.com', name: 'Legacy', password: 'password123' }, testOptions)
    const rawToken = crypto.randomBytes(64).toString('hex')
    await db.sql`
      INSERT INTO {${testOptions.tables.personalAccessTokens}} (tokenable_type, tokenable_id, name, token, created_at, updated_at)
      VALUES ('user', ${user.id}, 'auth_token', ${rawToken}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `
    // Before the migration the new lookup does not find the raw row
    expect(await getCurrentUserFromToken(rawToken, testOptions)).toBeNull()

    await hashSessionTokens(testOptions)

    expect((await getCurrentUserFromToken(rawToken, testOptions))?.id).toBe(user.id)
    const rows = (await db.sql`SELECT token FROM {${testOptions.tables.personalAccessTokens}}`).rows as Array<{ token: string }>
    expect(rows.map(row => row.token)).not.toContain(rawToken)
  })
})
