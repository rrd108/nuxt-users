import { useDb } from './db'
import type { ModuleOptions } from 'nuxt-users/utils'
import { columnExists } from './schema'

/**
 * Gives every email token a purpose, so a password reset token can never confirm an email or the
 * other way round (docs/adr/0001-email-token-storage.md). Tokens issued before this migration become
 * password reset tokens; those of inactive users are deleted, because an unconfirmed user's
 * confirmation token cannot be told apart from a deactivated user's reset token.
 */
export const addPurposeToPasswordResetTokens = async (options: ModuleOptions) => {
  const connectorName = options.connector!.name
  const db = await useDb(options)
  const tableName = options.tables.passwordResetTokens
  const usersTable = options.tables.users

  console.log(`[Nuxt Users] DB:Add purpose to ${connectorName} Password Reset Tokens Table in ${tableName}...`)

  // Newer token tables are created with the column; only add it when missing
  if (await columnExists(options, tableName, 'purpose')) {
    console.log('[Nuxt Users] purpose column already exists')
  }
  else if (connectorName === 'sqlite') {
    await db.sql`ALTER TABLE {${tableName}} ADD COLUMN purpose TEXT`
  }
  else {
    await db.sql`ALTER TABLE {${tableName}} ADD COLUMN purpose VARCHAR(32) NULL`
  }

  // An inactive user's old token may be a confirmation or the reset token of a deactivated user:
  // the two cannot be told apart, so it is removed rather than given the power to activate
  await db.sql`
    DELETE FROM {${tableName}}
    WHERE purpose IS NULL AND email IN (SELECT email FROM {${usersTable}} WHERE active = FALSE)
  `
  await db.sql`UPDATE {${tableName}} SET purpose = 'password_reset' WHERE purpose IS NULL`

  console.log(`[Nuxt Users] DB:Add purpose to ${connectorName} Password Reset Tokens Table ✅`)
}
