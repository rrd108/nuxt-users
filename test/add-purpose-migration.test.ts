import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import type { Database } from 'db0'
import type { DatabaseConfig, DatabaseType, ModuleOptions } from '../src/types'
import { cleanupTestSetup, createTestSetup } from './test-setup'
import { createUsersTable, createPasswordResetTokensTable, createUser } from '../src/runtime/server/utils'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { addPurposeToPasswordResetTokens } from '../src/runtime/server/utils/add-purpose-to-password-reset-tokens'

describe('addPurposeToPasswordResetTokens migration', () => {
  let db: Database
  let testOptions: ModuleOptions
  let dbType: DatabaseType

  beforeEach(async () => {
    dbType = process.env.DB_CONNECTOR as DatabaseType || 'sqlite'
    const dbConfig: DatabaseConfig = dbType === 'sqlite'
      ? { path: './_add_purpose_migration' }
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
    await createPasswordResetTokensTable(testOptions)
  })

  afterEach(async () => {
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.users)
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.passwordResetTokens)
  })

  it('removes legacy tokens of inactive users instead of turning them into confirmation tokens', async () => {
    const tokens = testOptions.tables.passwordResetTokens
    const active = await createUser({ email: 'active@example.com', name: 'Active', password: 'password123' }, testOptions)
    const inactive = await createUser({ email: 'inactive@example.com', name: 'Inactive', password: 'password123' }, testOptions)
    await db.sql`UPDATE {${testOptions.tables.users}} SET active = FALSE WHERE id = ${inactive.id}`

    await db.sql`INSERT INTO {${tokens}} (email, token) VALUES (${active.email}, 'legacy-active')`
    await db.sql`INSERT INTO {${tokens}} (email, token) VALUES (${inactive.email}, 'legacy-inactive')`

    await addPurposeToPasswordResetTokens(testOptions)

    const rows = (await db.sql`SELECT token, purpose FROM {${tokens}} ORDER BY token`).rows as Array<{ token: string, purpose: string }>
    expect(rows).toEqual([{ token: 'legacy-active', purpose: 'password_reset' }])
  })
})
