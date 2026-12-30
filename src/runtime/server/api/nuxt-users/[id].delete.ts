import { createError, defineEventHandler } from 'h3'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { deleteUserByAdmin } from '../../services/user-changes'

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

  // The authorization middleware checked the access to this route and stored the caller in the context
  const caller = event.context.nuxtUsers?.user as UserWithoutPassword | undefined
  await deleteUserByAdmin(caller, userId, options)

  return { success: true }
})
