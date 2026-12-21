import { createError, defineEventHandler, readBody } from 'h3'
import { validatePassword, getPasswordValidationOptions } from 'nuxt-users/utils'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { updateUser, findUserById } from '../../utils'
import { notifyEmailChanged } from '../../services/email-change'
import { setPasswordByAdmin } from '../../services/password'
import { assertMayManageUser } from '../../utils/role-managers'

export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions

  const userId = Number(event.context.params?.id)

  if (!userId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid user ID'
    })
  }

  // Authentication and authorization are handled by middleware
  // The current user is available via the middleware

  // Get the request body
  // The password is handled here and not in updateUser, which `PATCH /me` also calls with its request body
  const { password, ...body } = await readBody(event)
  // The edit form's empty password field means "keep the current password"
  const changesPassword = password !== undefined && password !== null && password !== ''

  // Prevent users from changing their own active status
  // The authorization middleware stores the authenticated user in event.context.nuxtUsers.user
  const currentUser = event.context.nuxtUsers?.user as UserWithoutPassword | undefined
  if (currentUser && currentUser.id === userId && typeof body.active !== 'undefined') {
    throw createError({
      statusCode: 403,
      statusMessage: 'You cannot change your own active status.'
    })
  }

  const target = await findUserById(userId, options)
  if (!target) {
    throw createError({ statusCode: 404, statusMessage: 'Error updating user: User not found.' })
  }
  assertMayManageUser(currentUser, options, { target, newRole: body.role })

  // Everything about the password is checked before the first write, so a refused password changes nothing
  if (changesPassword) {
    if (!currentUser) {
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    }
    // A stolen session must not be enough to take the account over
    if (currentUser.id === userId) {
      throw createError({
        statusCode: 403,
        statusMessage: 'You cannot change your own password here. Use the password endpoint with your current password.'
      })
    }
    if (typeof password !== 'string') {
      throw createError({ statusCode: 400, statusMessage: 'Invalid value for password: expected a string.' })
    }
    const validation = validatePassword(password, getPasswordValidationOptions(options))
    if (!validation.isValid) {
      throw createError({
        statusCode: 400,
        statusMessage: `Password validation failed: ${validation.errors.join(', ')}`
      })
    }
  }

  try {
    // Update the user, and tell the previous address when the email changed
    const previousEmail = body.email !== undefined ? target.email : undefined
    const updatedUser = await updateUser(userId, body, options)
    if (previousEmail && updatedUser.email !== previousEmail) {
      await notifyEmailChanged(previousEmail, updatedUser.email, options)
    }
    if (changesPassword) {
      await setPasswordByAdmin(updatedUser, password, options)
    }

    return { user: updatedUser }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  catch (error: any) {
    const message = error?.message || 'Unknown error'
    const isClientError = typeof message === 'string' && (
      message.startsWith('Invalid role')
      || message.startsWith('Invalid value')
      || message.startsWith('Role ')
      || message === 'User not found.'
    )

    throw createError({
      statusCode: isClientError ? (message === 'User not found.' ? 404 : 400) : 500,
      statusMessage: `Error updating user: ${message}`
    })
  }
})
