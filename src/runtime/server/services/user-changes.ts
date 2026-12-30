import { createError, type H3Event } from 'h3'
import bcrypt from 'bcrypt'
import { validatePassword, getPasswordValidationOptions } from 'nuxt-users/utils'
import type { ModuleOptions, User, UserWithoutPassword } from 'nuxt-users/utils'
import { deletePasskeysForUser, deleteUser, endOtherSessions, findUserByEmail, findUserById, revokeUserTokens, updateUser, updateUserPassword, useDb } from '../utils'
import { toClientError } from '../utils/client-error'
import { consumeEmailToken } from '../utils/email-token'
import { logEmail, logErrorMessage } from '../utils/log-value'
import { assertMayManageUser } from '../utils/role-managers'
import { notifyEmailChanged } from './email-change'

/**
 * The changes to an existing user that an admin or the user asks for (registration and Google login keep their own).
 * Each operation checks who may make the change, makes it in a safe order, and then ends the access and sends the
 * notice that the change calls for:
 *
 * | change                        | sessions     | passkeys | notice to the previous address |
 * | ----------------------------- | ------------ | -------- | ------------------------------ |
 * | password, by an admin         | all ended    | removed  |                                |
 * | password, by an emailed link  | all ended    | removed  |                                |
 * | password, by the user         | others ended | kept     |                                |
 * | email                         | kept         | kept     | sent                           |
 * | deactivated                   | all ended    | kept     |                                |
 * | deleted (`hardDelete`)        | all ended    | removed  |                                |
 *
 * A refused change is thrown as an HTTP error that can be sent to the client as it is.
 */

type Caller = UserWithoutPassword | undefined

/** A request body: the values are not trusted, each operation and `updateUser` check their types */
type RequestedChanges = Record<string, unknown>

const assertStrongPassword = (password: string, options: ModuleOptions): void => {
  const validation = validatePassword(password, getPasswordValidationOptions(options))
  if (!validation.isValid) {
    throw createError({
      statusCode: 400,
      statusMessage: `Password validation failed: ${validation.errors.join(', ')}`
    })
  }
}

const assertCurrentPassword = async (userId: number, currentPassword: string, options: ModuleOptions): Promise<void> => {
  // The password hash is never kept in the session, so it is read here
  const stored = await findUserById(userId, options, true)
  if (!stored || !await bcrypt.compare(currentPassword, stored.password)) {
    throw createError({ statusCode: 400, statusMessage: 'Current password is incorrect' })
  }
}

/** Ends every session and removes every passkey of a user whose password was replaced without the old one */
const revokeAllAccess = async (userId: number, options: ModuleOptions): Promise<void> => {
  await revokeUserTokens(userId, options)
  await deletePasskeysForUser(options, userId).catch((error) => {
    console.warn(`[Nuxt Users] Could not delete the passkeys of user ${userId} after a password change:`, logErrorMessage(error))
  })
}

/** Stores the changed details, and tells the previous address when the email changed */
const applyDetails = async (user: UserWithoutPassword, changes: RequestedChanges, options: ModuleOptions): Promise<UserWithoutPassword> => {
  const updatedUser = await updateUser(user.id, changes as Partial<User>, options)
  if (changes.email !== undefined && updatedUser.email !== user.email) {
    await notifyEmailChanged(user.email, updatedUser.email, options)
  }
  return updatedUser
}

/**
 * Updates another user's details, role, active status or password. An empty password keeps the current one.
 * Callers may edit their own details here too, but not their own active status or password.
 */
export const updateUserByAdmin = async (
  caller: Caller,
  userId: number,
  requested: RequestedChanges,
  options: ModuleOptions
): Promise<UserWithoutPassword> => {
  const { password, ...changes } = requested
  // The edit form's empty password field means "keep the current password"
  const changesPassword = password !== undefined && password !== null && password !== ''

  if (caller?.id === userId && changes.active !== undefined) {
    throw createError({ statusCode: 403, statusMessage: 'You cannot change your own active status.' })
  }

  const target = await findUserById(userId, options)
  if (!target) {
    throw createError({ statusCode: 404, statusMessage: 'Error updating user: User not found.' })
  }
  assertMayManageUser(caller, options, { target, newRole: changes.role })

  // Everything about the password is checked before the first write, so a refused password changes nothing
  if (changesPassword) {
    if (!caller) {
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    }
    // A stolen session must not be enough to take the account over
    if (caller.id === userId) {
      throw createError({
        statusCode: 403,
        statusMessage: 'You cannot change your own password here. Use the password endpoint with your current password.'
      })
    }
    if (typeof password !== 'string') {
      throw createError({ statusCode: 400, statusMessage: 'Invalid value for password: expected a string.' })
    }
    assertStrongPassword(password, options)
  }

  try {
    const updatedUser = await applyDetails(target, changes, options)
    if (changesPassword) {
      // Stored by email, so it needs the address as it is after the update
      await updateUserPassword(updatedUser.email, password as string, options)
      await revokeAllAccess(userId, options)
    }
    return updatedUser
  }
  catch (error) {
    throw toClientError(error, 'Error updating user')
  }
}

/** Deactivates a user, or deletes them with `hardDelete`. Only a role manager may delete a role manager. */
export const deleteUserByAdmin = async (caller: Caller, userId: number, options: ModuleOptions): Promise<void> => {
  const target = await findUserById(userId, options)
  if (target) {
    assertMayManageUser(caller, options, { target })
  }

  try {
    await deleteUser(userId, options)
  }
  catch (error) {
    throw toClientError(error, 'Error deleting user')
  }
}

/**
 * Updates the user's own name or email. The role, the active status and a password are ignored.
 * A new email address takes over the account (password reset, Google login), so it needs `currentPassword`.
 */
export const updateOwnProfile = async (
  user: UserWithoutPassword,
  requested: RequestedChanges,
  options: ModuleOptions
): Promise<UserWithoutPassword> => {
  const { currentPassword, role: _role, active: _active, ...changes } = requested

  if (changes.email !== undefined && changes.email !== user.email) {
    if (!currentPassword || typeof currentPassword !== 'string') {
      throw createError({ statusCode: 400, statusMessage: 'Current password is required to change the email address' })
    }
    await assertCurrentPassword(user.id, currentPassword, options)
  }

  try {
    return await applyDetails(user, changes, options)
  }
  catch (error) {
    throw toClientError(error, 'Error updating user', { prefix: false })
  }
}

/** Changes the password of `user`, the request's session user, who stays logged in only in this session */
export const changeOwnPassword = async (
  event: H3Event,
  user: UserWithoutPassword,
  { currentPassword, newPassword, newPasswordConfirmation }: RequestedChanges,
  options: ModuleOptions
): Promise<void> => {
  if (!currentPassword || typeof currentPassword !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Current password is required' })
  }
  if (!newPassword || typeof newPassword !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'New password is required' })
  }
  if (newPassword !== newPasswordConfirmation) {
    throw createError({ statusCode: 400, statusMessage: 'New password confirmation does not match' })
  }
  assertStrongPassword(newPassword, options)
  await assertCurrentPassword(user.id, currentPassword, options)

  await updateUserPassword(user.email, newPassword, options)
  await endOtherSessions(event, user.id, options)
}

/**
 * Sets a new password with the token of an emailed password reset link.
 * Returns false when the token is not valid for this email. A refused password does not use up the token.
 */
export const resetPassword = async (
  token: string,
  email: string,
  newPassword: string,
  options: ModuleOptions
): Promise<boolean> => {
  assertStrongPassword(newPassword, options)

  if (!await consumeEmailToken(email, token, 'password_reset', options)) {
    return false
  }

  await updateUserPassword(email, newPassword, options)

  // The reset link was sent to this address, so its owner has just proven it
  const db = await useDb(options)
  await db.sql`UPDATE {${options.tables.users}} SET email_verified_at = CURRENT_TIMESTAMP WHERE email = ${email}`

  // Whoever had access before the reset (a stolen session, or a passkey an intruder added) must not keep it.
  // The user registers passkeys again.
  const user = await findUserByEmail(email, options)
  if (user) {
    await revokeAllAccess(user.id, options)
  }

  console.log(`[Nuxt Users] Password reset successful for email: ${logEmail(email)}`)
  return true
}
