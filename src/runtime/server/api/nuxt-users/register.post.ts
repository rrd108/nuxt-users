import { createError, defineEventHandler, isError, readBody } from 'h3'
import { useRuntimeConfig } from '#imports'
import { registerUser } from '../../services/registration'
import { getSiteUrl } from '../../utils/site-url'
import { clientErrorStatus } from '../../utils/client-error'
import { logErrorMessage } from '../../utils/log-value'
import { findRegistrationInputProblem, MAX_NAME_LENGTH, type RegistrationInputProblem } from '../../../utils/registration-input'
import type { ModuleOptions } from 'nuxt-users/utils'

const PROBLEM_MESSAGES: Record<RegistrationInputProblem, string> = {
  name_empty: 'Name cannot be empty',
  name_too_long: `Name cannot be longer than ${MAX_NAME_LENGTH} characters`,
  name_invalid: 'Name cannot contain links or line breaks',
  email_invalid: 'Please provide a valid email address'
}

export default defineEventHandler(async (event) => {
  try {
    const { nuxtUsers } = useRuntimeConfig()
    const options = nuxtUsers as ModuleOptions
    const body = await readBody(event)

    // Validate required fields
    if (!body?.email || !body.name || !body.password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Email, name, and password are required'
      })
    }

    // Both end up in the confirmation mail
    const problem = findRegistrationInputProblem(body.name, body.email)
    if (problem) {
      throw createError({
        statusCode: 400,
        statusMessage: PROBLEM_MESSAGES[problem],
        data: { reason: problem }
      })
    }

    // Base URL for email links; never taken from the Host header in production
    const baseUrl = getSiteUrl(event, options)

    const result = await registerUser(
      {
        email: body.email.toLowerCase().trim(),
        name: body.name.trim(),
        password: body.password
      },
      options,
      baseUrl,
      work => event.waitUntil(work)
    )

    return result
  }
  catch (error) {
    console.error('[Nuxt Users] Registration error:', logErrorMessage(error))

    if (isError(error)) {
      throw error
    }

    // Anything else is internal: a database error, or `siteUrl` missing from the configuration
    if (clientErrorStatus(error)) {
      throw createError({ statusCode: 400, statusMessage: (error as Error).message })
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Registration failed'
    })
  }
})
