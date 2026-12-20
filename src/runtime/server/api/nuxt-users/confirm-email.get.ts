import { defineEventHandler, getQuery, sendRedirect } from 'h3'
import { useRuntimeConfig } from '#imports'
import type { ModuleOptions } from 'nuxt-users/utils'

/**
 * The link in the confirmation email. Opening it confirms nothing: it leads to the confirmation page,
 * which asks for the password chosen at registration and posts it with the token (confirm-email.post.ts).
 */
export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions
  const query = getQuery(event)

  const redirectUrl = new URL(options.emailConfirmationUrl, 'http://localhost')
  if (!query.token || !query.email) {
    redirectUrl.searchParams.set('status', 'error')
    redirectUrl.searchParams.set('message', 'Token and email are required')
  }
  else {
    redirectUrl.searchParams.set('token', String(query.token))
    redirectUrl.searchParams.set('email', String(query.email))
  }
  return sendRedirect(event, redirectUrl.pathname + redirectUrl.search, 302)
})
