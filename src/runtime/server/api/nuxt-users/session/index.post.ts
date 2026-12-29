import { createError, defineEventHandler, readBody } from 'h3'
import bcrypt from 'bcrypt'
import type { ModuleOptions, User } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { useDb, startSession } from '../../../utils'
import { sameEmail } from '../../../utils/same-email'

// Hash of a discarded random value, with the same cost factor as stored passwords
const UNKNOWN_USER_HASH = '$2b$10$Y1b.QzzH1hZedp.Whcrcl.wb7OTiIGdF1LI/VmInhFHMBik5oTihm'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password, rememberMe } = body

  // Only strings: a number, array or object compares differently in SQL (MySQL coerces text to numbers)
  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email and password are required',
    })
  }

  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions
  const db = await useDb(options)
  const usersTable = options.tables.users

  const userResult = await db.sql`SELECT * FROM {${usersTable}} WHERE email = ${email}` as { rows: User[] }

  const user = userResult.rows.find(row => sameEmail(row.email, email))

  // Compare even when the email is unknown: skipping it would answer faster and reveal which emails have accounts
  const passwordMatch = await bcrypt.compare(password, user?.password ?? UNKNOWN_USER_HASH)

  // An unconfirmed user must not get another answer: whoever registers an email and logs in with the same
  // password would learn that the email was new, which hideExistingEmails hides
  const hideInactive = options.auth.hideExistingEmails && !user?.active

  if (!user || !passwordMatch || hideInactive) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password',
    })
  }

  await startSession(event, user, 'password', options, Boolean(rememberMe))

  // Return user without password for security
  const { password: _, passkey_user_handle: _handle, ...userWithoutPassword } = user as typeof user & { passkey_user_handle?: string | null }
  return { user: userWithoutPassword }
})
