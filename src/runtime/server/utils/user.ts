import { useDb } from './db'
import { affectedRows } from './affected-rows'
import { tableExists } from './schema'
import { sameEmail } from './same-email'
import bcrypt from 'bcrypt'
import { deletePasskeysForUser } from './passkey'
import { revokeEmailTokens } from './email-token'
import { hashSessionToken } from './session-token-hash'
import { validatePassword, getPasswordValidationOptions, assertValidRole } from 'nuxt-users/utils'
import type { ModuleOptions, User, UserWithoutPassword } from 'nuxt-users/utils'

interface CreateUserParams {
  email: string
  name: string
  password: string
  role?: string
  active?: boolean
}

export const USER_EMAIL_ALREADY_EXISTS_MESSAGE = 'A user with this email already exists'

/**
 * Creates a new user in the database.
 * Hashes the password before storing.
 */
export const createUser = async (userData: CreateUserParams, options: ModuleOptions): Promise<Omit<User, 'password'>> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  const existingUser = await findUserByEmail(userData.email, options)
  if (existingUser) {
    throw new Error(USER_EMAIL_ALREADY_EXISTS_MESSAGE)
  }

  // Validate password strength
  const passwordOptions = getPasswordValidationOptions(options)
  const passwordValidation = validatePassword(userData.password, passwordOptions)
  if (!passwordValidation.isValid) {
    throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`)
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(userData.password, 10)

  // Set default role if not provided, then validate against permissions
  const role = assertValidRole(userData.role || 'user', {
    permissions: options.auth.permissions,
    allowCustomRoles: options.auth.allowCustomRoles
  })

  // Insert the new user
  await db.sql`
    INSERT INTO {${usersTable}} (email, name, password, role, email_verified_at, created_at, updated_at)
    VALUES (${userData.email}, ${userData.name}, ${hashedPassword}, ${role}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `
  // Fetch the created user to return it (especially to get the ID and ensure it was created)
  // Exclude password in the return type
  const result = await db.sql`SELECT id, email, name, role, created_at, updated_at, active FROM {${usersTable}} WHERE email = ${userData.email}` as { rows: Array<{ id: number, email: string, name: string, role: string, created_at: Date | string, updated_at: Date | string, active: boolean }> }

  if (result.rows.length === 0) {
    throw new Error('Failed to retrieve created user.')
  }

  const user = result.rows[0]
  if (!user) {
    throw new Error('Failed to retrieve created user.')
  }

  // Convert Date objects to ISO strings if needed
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    created_at: user.created_at instanceof Date ? user.created_at.toISOString() : user.created_at,
    updated_at: user.updated_at instanceof Date ? user.updated_at.toISOString() : user.updated_at,
    active: user.active
  }
}

/**
 * Finds a user by their email address.
 */
export const findUserByEmail = async (email: string, options: ModuleOptions): Promise<User | null> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  const result = await db.sql`SELECT * FROM {${usersTable}} WHERE email = ${email}` as { rows: Array<User> }

  const user = result.rows.find(row => sameEmail(row.email, email))
  if (!user) {
    return null
  }

  // Convert Date objects to ISO strings if needed
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    password: user.password,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
    active: user.active
  }
}

/**
 * Finds a user by their ID.
 */
export const findUserById = async <T extends boolean = false>(
  id: number,
  options: ModuleOptions,
  withPass: T = false as T
): Promise<T extends true ? User | null : UserWithoutPassword | null> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  const result = await db.sql`SELECT * FROM {${usersTable}} WHERE id = ${id}` as { rows: Array<User> }

  if (result.rows.length === 0) {
    return null
  }

  const user = result.rows[0]
  if (!user) {
    return null
  }

  const normalizedUser = {
    ...user,
    created_at: typeof user.created_at === 'object' ? (user.created_at as Date).toISOString() : user.created_at,
    updated_at: typeof user.updated_at === 'object' ? (user.updated_at as Date).toISOString() : user.updated_at
  }

  if (withPass === true) {
    return normalizedUser as (T extends true ? (User | null) : (UserWithoutPassword | null))
  }

  // The passkey user handle is an internal of the passkey store, not part of the user
  const { password, passkey_user_handle: _handle, ...userWithoutPassword } = normalizedUser as typeof normalizedUser & { passkey_user_handle?: string | null }
  return userWithoutPassword as (T extends true ? (User | null) : (UserWithoutPassword | null))
}

/**
 * Updates a user's details.
 */
export const updateUser = async (id: number, userData: Partial<User>, options: ModuleOptions): Promise<UserWithoutPassword> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  const allowedFields: (keyof User)[] = ['name', 'email', 'role', 'active']
  const fieldsToUpdate = allowedFields.filter(field => userData[field] !== undefined)

  // If no valid fields are provided, there's nothing to update.
  if (fieldsToUpdate.length === 0) {
    const currentUser = await findUserById(id, options)
    if (!currentUser) {
      throw new Error('User not found.')
    }
    return currentUser
  }

  // Bind only scalar values of the expected type: an object or array must never reach the SQL driver,
  // which may format it as something else than one value
  for (const field of ['name', 'email', 'role'] as const) {
    if (userData[field] !== undefined && typeof userData[field] !== 'string') {
      throw new Error(`Invalid value for ${field}: expected a string.`)
    }
  }
  if (userData.active !== undefined) {
    const active: unknown = userData.active
    if (active !== true && active !== false && active !== 0 && active !== 1) {
      throw new Error('Invalid value for active: expected a boolean.')
    }
  }

  if (userData.role !== undefined) {
    userData.role = assertValidRole(userData.role, {
      permissions: options.auth.permissions,
      allowCustomRoles: options.auth.allowCustomRoles
    })
  }

  // A new address is not verified until its owner proves it (confirmation or a password reset link)
  const previousEmail = userData.email !== undefined ? (await findUserById(id, options))?.email : undefined

  if (userData.email !== undefined && userData.email !== previousEmail) {
    const owner = await findUserByEmail(userData.email, options)
    if (owner && owner.id !== id) {
      throw new Error(USER_EMAIL_ALREADY_EXISTS_MESSAGE)
    }
  }

  for (const field of fieldsToUpdate) {
    await db.sql`UPDATE {${usersTable}} SET {${field}} = ${userData[field]} WHERE id = ${id}`
  }
  if (previousEmail !== undefined && previousEmail !== userData.email) {
    await db.sql`UPDATE {${usersTable}} SET email_verified_at = NULL WHERE id = ${id}`
  }

  // If the user is being deactivated, revoke their sessions and email tokens: an old confirmation link
  // must not reactivate them. This runs after the update, so a login that stores its token in between
  // is either revoked here or sees the inactive row (startSession)
  if (userData.active === false || (userData.active as unknown) === 0) {
    await revokeUserTokens(id, options)
    const current = await findUserById(id, options)
    if (current) {
      await revokeEmailTokens(current.email, options)
    }
  }
  await db.sql`UPDATE {${usersTable}} SET updated_at = CURRENT_TIMESTAMP WHERE id = ${id}`

  const updatedUser = await findUserById(id, options)

  if (!updatedUser) {
    throw new Error('Failed to retrieve updated user.')
  }

  return updatedUser
}

/**
 * Deletes a user by their ID.
 * By default deactivates the user (sets active to false).
 * If hardDelete option is true, deletes them permanently.
 * In both cases, their sessions and email tokens are revoked.
 */
export const deleteUser = async (id: number, options: ModuleOptions): Promise<void> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  // Check if user exists first
  const userExists = await db.sql`SELECT id, email FROM {${usersTable}} WHERE id = ${id}` as { rows: Array<{ id: number, email: string }> }

  const existing = userExists.rows[0]
  if (!existing) {
    throw new Error('User not found.')
  }

  // Change the user row first, then revoke the sessions and email tokens: a login that stores its token
  // in between is either revoked here or sees the changed row (startSession)
  if (options.hardDelete) {
    // Hard delete - permanently remove from database
    await db.sql`DELETE FROM {${usersTable}} WHERE id = ${id}`
    await revokeUserTokens(id, options)
    await revokeEmailTokens(existing.email, options)
    // A failure here must not block the delete, but is logged: it would leave orphaned passkeys behind
    await deletePasskeysForUser(options, id).catch((error) => {
      console.warn(`[Nuxt Users] Could not delete the passkeys of user ${id}:`, error)
    })
    return
  }

  // Soft delete - set active to false
  await db.sql`UPDATE {${usersTable}} SET active = false, updated_at = CURRENT_TIMESTAMP WHERE id = ${id}`
  await revokeUserTokens(id, options)
  await revokeEmailTokens(existing.email, options)
}

/**
 * Updates a user's password.
 * Hashes the new password before storing.
 */
export const updateUserPassword = async (email: string, newPassword: string, options: ModuleOptions): Promise<void> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  // Validate password strength
  const passwordOptions = getPasswordValidationOptions(options)
  const passwordValidation = validatePassword(newPassword, passwordOptions)
  if (!passwordValidation.isValid) {
    throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`)
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await db.sql`
    UPDATE {${usersTable}}
    SET password = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP
    WHERE email = ${email}
  `
}

interface CountResult {
  rows: Array<{ count: number }>
}

/**
 * Whether the users table holds any user. A missing table means no users; a database error is thrown,
 * not read as "no users", because callers may gate a first-run setup on this answer.
 */
export const hasAnyUsers = async (options: ModuleOptions) => {
  if (!await tableExists(options, options.tables.users)) {
    return false
  }

  const db = await useDb(options)
  const users = await db.sql`SELECT COUNT(*) as count FROM {${options.tables.users}}` as CountResult
  const firstRow = users.rows?.[0]
  return firstRow ? Number(firstRow.count) > 0 : false
}

/**
 * Deletes expired personal access tokens from the database, except the newest one of each user:
 * `getLastLoginTimes` reads the last login from it. Expired tokens are never accepted, so keeping it is safe.
 */
export const deleteExpiredPersonalAccessTokens = async (options: ModuleOptions): Promise<number> => {
  const db = await useDb(options)
  const personalAccessTokensTable = options.tables.personalAccessTokens

  // MySQL cannot select from the table it deletes from, except through a derived table
  const result = await db.sql`
    DELETE FROM {${personalAccessTokensTable}}
    WHERE expires_at IS NOT NULL AND expires_at <= CURRENT_TIMESTAMP
    AND id NOT IN (
      SELECT id FROM (
        SELECT MAX(id) AS id FROM {${personalAccessTokensTable}}
        WHERE expires_at IS NOT NULL
        GROUP BY tokenable_type, tokenable_id
      ) AS newest
    )
  `

  const deletedCount = affectedRows(result)
  console.log(`[Nuxt Users] ${deletedCount} expired personal access tokens deleted.`)
  return deletedCount
}

/**
 * Deletes tokens without expiration dates (legacy tokens or security cleanup).
 */
export const deleteTokensWithoutExpiration = async (options: ModuleOptions): Promise<number> => {
  const db = await useDb(options)
  const personalAccessTokensTable = options.tables.personalAccessTokens

  const result = await db.sql`
    DELETE FROM {${personalAccessTokensTable}}
    WHERE expires_at IS NULL
  `

  const deletedCount = affectedRows(result)
  console.log(`[Nuxt Users] ${deletedCount} tokens without expiration deleted.`)
  return deletedCount
}

/**
 * Comprehensive token cleanup: removes expired tokens and optionally tokens without expiration.
 */
export const cleanupPersonalAccessTokens = async (
  options: ModuleOptions,
  includeNoExpiration: boolean = true
): Promise<{ expiredCount: number, noExpirationCount: number, totalCount: number }> => {
  const expiredCount = await deleteExpiredPersonalAccessTokens(options)
  const noExpirationCount = includeNoExpiration ? await deleteTokensWithoutExpiration(options) : 0
  const totalCount = expiredCount + noExpirationCount

  console.log(`[Nuxt Users] Token cleanup completed: ${expiredCount} expired + ${noExpirationCount} without expiration = ${totalCount} total tokens removed.`)

  return { expiredCount, noExpirationCount, totalCount }
}

/**
 * Revokes all tokens for a specific user.
 * Pass `exceptToken` to keep one session (e.g. the one that just changed the password).
 */
export const revokeUserTokens = async (userId: number, options: ModuleOptions, exceptToken?: string): Promise<void> => {
  const db = await useDb(options)
  const personalAccessTokensTable = options.tables.personalAccessTokens

  if (exceptToken) {
    await db.sql`
      DELETE FROM {${personalAccessTokensTable}}
      WHERE tokenable_type = 'user' AND tokenable_id = ${userId} AND token <> ${hashSessionToken(exceptToken)}
    `
    console.log(`[Nuxt Users] Other tokens revoked for user ID: ${userId}`)
    return
  }

  await db.sql`
    DELETE FROM {${personalAccessTokensTable}}
    WHERE tokenable_type = 'user' AND tokenable_id = ${userId}
  `

  console.log(`[Nuxt Users] All tokens revoked for user ID: ${userId}`)
}
