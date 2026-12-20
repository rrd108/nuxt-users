import { useDb } from './db'
import type { ModuleOptions } from 'nuxt-users/utils'
import { hashSessionToken } from './session-token-hash'

/**
 * Replaces every stored session token with its SHA-256 hash, the form the module now stores and looks up.
 * Runs once (tracked by name), so existing sessions keep working: their cookies hash to the new values.
 */
export const hashSessionTokens = async (options: ModuleOptions) => {
  const db = await useDb(options)
  const table = options.tables.personalAccessTokens

  console.log(`[Nuxt Users] DB:Hash session tokens in ${table}...`)
  const rows = (await db.sql`SELECT id, token FROM {${table}}`).rows as Array<{ id: number, token: string }>
  for (const row of rows) {
    await db.sql`UPDATE {${table}} SET token = ${hashSessionToken(row.token)} WHERE id = ${row.id}`
  }
  console.log(`[Nuxt Users] DB:Hash session tokens: ${rows.length} hashed ✅`)
}
