import { createError, defineEventHandler, readBody } from 'h3'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { updateUser, findUserById } from '../../utils'
import { notifyEmailChanged } from '../../services/email-change'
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
  const body = await readBody(event)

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

  try {
    // Update the user, and tell the previous address when the email changed
    const previousEmail = body.email !== undefined ? target.email : undefined
    const updatedUser = await updateUser(userId, body, options)
    if (previousEmail && updatedUser.email !== previousEmail) {
      await notifyEmailChanged(previousEmail, updatedUser.email, options)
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
