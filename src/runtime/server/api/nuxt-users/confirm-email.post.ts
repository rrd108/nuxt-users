import { createError, defineEventHandler, readBody } from 'h3'
import { useRuntimeConfig } from '#imports'
import type { ModuleOptions } from 'nuxt-users/utils'
import { confirmRegistration } from '../../services/registration'

/** Confirms a registration: the token from the email, and the password chosen at registration */
export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions
  const body = await readBody(event)
  const { token, email, password } = body || {}

  if (typeof token !== 'string' || typeof email !== 'string' || typeof password !== 'string' || !token || !email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Token, email and password are required' })
  }

  const result = await confirmRegistration(token, email, password, options)
  if (result === 'wrong_password') {
    throw createError({ statusCode: 400, statusMessage: 'Incorrect password', data: { reason: 'wrong_password' } })
  }
  if (result === 'invalid') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid or expired confirmation token', data: { reason: 'invalid' } })
  }
  return { message: 'Email confirmed successfully' }
})
