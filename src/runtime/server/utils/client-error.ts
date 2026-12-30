import { createError, type H3Error } from 'h3'
import { USER_EMAIL_ALREADY_EXISTS_MESSAGE } from './user'
import { logErrorMessage } from './log-value'

/**
 * The errors of user management that are meant for the user. They are recognized by message: role and password
 * errors come from `nuxt-users/utils`, a separate bundle, so an error class would not match reliably.
 */
const ERRORS_FOR_THE_USER: Array<{ message: RegExp, statusCode: number }> = [
  { message: new RegExp(`^${USER_EMAIL_ALREADY_EXISTS_MESSAGE}$`), statusCode: 409 },
  { message: /^User not found\.$/, statusCode: 404 },
  { message: /^Password validation failed: /, statusCode: 400 },
  { message: /^Invalid role "/, statusCode: 400 },
  { message: /^Role (?:is required|must be at most )/, statusCode: 400 },
  { message: /^Invalid value for \w+: expected /, statusCode: 400 }
]

/** The status code of an error whose message the user may see, or undefined for an internal error */
export const clientErrorStatus = (error: unknown): number | undefined =>
  error instanceof Error
    ? ERRORS_FOR_THE_USER.find(({ message }) => message.test(error.message))?.statusCode
    : undefined

/**
 * Turns a caught error into the HTTP error to answer with, `<action>: <message>`. Only messages written for the user are passed on;
 * anything else (database errors, configuration problems) is logged and answered with a bare 500.
 */
export const toClientError = (error: unknown, action: string, { prefix = true } = {}): H3Error => {
  const statusCode = clientErrorStatus(error)
  if (statusCode) {
    const { message } = error as Error
    return createError({ statusCode, statusMessage: prefix && statusCode !== 409 ? `${action}: ${message}` : message })
  }
  console.error(`[Nuxt Users] ${action}:`, logErrorMessage(error))
  return createError({ statusCode: 500, statusMessage: action })
}
