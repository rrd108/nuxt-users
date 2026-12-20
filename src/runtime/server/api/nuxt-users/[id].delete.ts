import { createError, defineEventHandler } from 'h3'
import type { ModuleOptions, UserWithoutPassword } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { deleteUser, findUserById } from '../../utils'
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

  // Authentication and authorization are handled by middleware; only a role manager may delete a role manager
  const currentUser = event.context.nuxtUsers?.user as UserWithoutPassword | undefined
  const target = await findUserById(userId, options)
  if (target) {
    assertMayManageUser(currentUser, options, { target })
  }

  try {
    // Delete the user
    await deleteUser(userId, options)

    return { success: true }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  catch (error: any) {
    throw createError({
      statusCode: 500,
      statusMessage: `Error deleting user: ${error.message}`
    })
  }
})
