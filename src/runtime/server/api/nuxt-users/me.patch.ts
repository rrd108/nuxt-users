import { createError, defineEventHandler, readBody } from 'h3'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { updateOwnProfile } from '../../services/user-changes'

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

  return { user: await updateOwnProfile(user, await readBody(event), options) }
})
