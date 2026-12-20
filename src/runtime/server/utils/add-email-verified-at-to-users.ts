import { useDb } from './db'
import type { ModuleOptions } from 'nuxt-users/utils'
import { columnExists } from './schema'

/**
 * Records when the user's current email address was proven to be theirs (email confirmation, a password reset
 * through a link sent to it, a Google login with a verified address, or creation by an admin). Google login only
 * links to an account whose address is verified; changing the address clears it.
 * Existing active users are taken to be verified.
 */
export const addEmailVerifiedAtToUsers = async (options: ModuleOptions) => {
  const connectorName = options.connector!.name
  const db = await useDb(options)
  const usersTable = options.tables.users

  console.log(`[Nuxt Users] DB:Add email_verified_at to ${connectorName} Users Table in ${usersTable}...`)

  if (await columnExists(options, usersTable, 'email_verified_at')) {
    console.log('[Nuxt Users] email_verified_at column already exists')
  }
  else if (connectorName === 'sqlite') {
    await db.sql`ALTER TABLE {${usersTable}} ADD COLUMN email_verified_at DATETIME`
  }
  else if (connectorName === 'mysql') {
    await db.sql`ALTER TABLE {${usersTable}} ADD COLUMN email_verified_at DATETIME NULL`
  }
  else {
    await db.sql`ALTER TABLE {${usersTable}} ADD COLUMN email_verified_at TIMESTAMPTZ NULL`
  }

  await db.sql`UPDATE {${usersTable}} SET email_verified_at = CURRENT_TIMESTAMP WHERE email_verified_at IS NULL AND active = TRUE`

  console.log(`[Nuxt Users] DB:Add email_verified_at to ${connectorName} Users Table ✅`)
}
