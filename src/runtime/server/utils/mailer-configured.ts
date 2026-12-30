import type { ModuleOptions } from 'nuxt-users/utils'
import { logEmail } from './log-value'

/** The module ships no SMTP server: mail is sent only when the app configures a mailer host */
export const isMailerConfigured = (options: ModuleOptions): options is ModuleOptions & { mailer: NonNullable<ModuleOptions['mailer']> } =>
  Boolean(options.mailer?.host)

/**
 * Called instead of sending when no mailer is configured. Outside production the link is logged,
 * so registration and password reset can be tried locally; in production it is never logged.
 */
export const reportUndeliveredLink = (kind: string, email: string, link: string): void => {
  if (process.env.NODE_ENV === 'production') {
    console.error(`[Nuxt Users] No mailer configured (nuxtUsers.mailer.host): the ${kind} email to ${logEmail(email)} was not sent.`)
    return
  }
  console.warn(`[Nuxt Users] No mailer configured: the ${kind} email to ${logEmail(email)} was not sent. Its link, for development only: ${link}`)
}
