import { defineEventHandler, readBody } from 'h3'
import type { ModuleOptions } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { requireSessionUser } from '../../../utils'
import { changeOwnPassword } from '../../../services/user-changes'

export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions

  const user = await requireSessionUser(event, options)
  await changeOwnPassword(event, user, await readBody(event), options)

  return { message: 'Password updated successfully' }
})
