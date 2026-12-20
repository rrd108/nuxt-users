import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import type { Database } from 'db0'
import type { DatabaseConfig, DatabaseType, ModuleOptions } from '../src/types'
import { cleanupTestSetup, createTestSetup } from './test-setup'
import { createUsersTable, createPasswordResetTokensTable } from '../src/runtime/server/utils'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { addEmailVerifiedAtToUsers } from '../src/runtime/server/utils/add-email-verified-at-to-users'

describe('addEmailVerifiedAtToUsers migration', () => {
  let db: Database
  let testOptions: ModuleOptions
  let dbType: DatabaseType

  beforeEach(async () => {
    dbType = process.env.DB_CONNECTOR as DatabaseType || 'sqlite'
    const dbConfig: DatabaseConfig = dbType === 'sqlite'
      ? { path: './_add_email_verified_migration' }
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

  it('adds the column when missing and marks existing active users verified', async () => {
    const users = testOptions.tables.users
    await db.sql`ALTER TABLE {${users}} DROP COLUMN email_verified_at`
    await db.sql`INSERT INTO {${users}} (email, name, password, role, active) VALUES ('on@example.com', 'On', 'x', 'user', TRUE)`
    await db.sql`INSERT INTO {${users}} (email, name, password, role, active) VALUES ('off@example.com', 'Off', 'x', 'user', FALSE)`

    await addEmailVerifiedAtToUsers(testOptions)

    const rows = (await db.sql`SELECT email, email_verified_at FROM {${users}} ORDER BY email`).rows as Array<{ email: string, email_verified_at: unknown }>
    expect(rows.find(r => r.email === 'on@example.com')?.email_verified_at).not.toBeNull()
    expect(rows.find(r => r.email === 'off@example.com')?.email_verified_at).toBeNull()
  })
})
