import { createError, defineEventHandler, readBody } from 'h3'
import bcrypt from 'bcrypt'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { updateUser, findUserById } from '../../utils'
import { notifyEmailChanged } from '../../services/email-change'

export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions

  // The user is authenticated by the server middleware and available in the event context.
  const user = event.context.nuxtUsers?.user as UserWithoutPassword | undefined

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  const body = await readBody(event)

  // Users must not change their own role or active status via this endpoint (any value, including falsy ones)
  delete body.role
  delete body.active

  // A new email address takes over the account (password reset, Google login), so changing it
  // needs the current password, as changing the password does
  const { currentPassword } = body
  delete body.currentPassword
  const changesEmail = body.email !== undefined && body.email !== user.email
  if (changesEmail) {
    if (!currentPassword || typeof currentPassword !== 'string') {
      throw createError({ statusCode: 400, statusMessage: 'Current password is required to change the email address' })
    }
    const stored = await findUserById(user.id, options, true)
    if (!stored || !await bcrypt.compare(currentPassword, stored.password)) {
      throw createError({ statusCode: 400, statusMessage: 'Current password is incorrect' })
    }
  }

  try {
    const updatedUser = await updateUser(user.id, body, options)
    if (changesEmail && updatedUser.email !== user.email) {
      await notifyEmailChanged(user.email, updatedUser.email, options)
    }
    return { user: updatedUser }
  }
  catch (error: unknown) {
    if (error instanceof Error) {
      throw createError({
        statusCode: 400,
        statusMessage: error.message
      })
    }
    throw createError({
      statusCode: 400,
      statusMessage: 'An unknown error occurred'
    })
  }
})
