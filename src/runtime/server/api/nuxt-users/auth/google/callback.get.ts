import crypto from 'node:crypto'
import { defineEventHandler, sendRedirect, getQuery, getCookie, deleteCookie, isError } from 'h3'
import type { ModuleOptions } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import type { H3Event } from 'h3'
import {
  createGoogleOAuth2Client,
  getGoogleUserFromCode,
  findOrCreateGoogleUser,
  startSession
} from '../../../../utils'
import { GoogleLinkRefusedError } from '../../../../utils/google-oauth'
import { logEmail, logErrorMessage, logValue } from '../../../../utils/log-value'
import { OAUTH_STATE_COOKIE } from '../../../../../constants'

export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions
  const query = getQuery(event)

  // Check if Google OAuth is configured
  if (!options.auth.google) {
    return sendRedirect(event, '/login?error=oauth_not_configured')
  }

  // Verify the state against the cookie set by the redirect endpoint (prevents login CSRF)
  const expectedState = getCookie(event, OAUTH_STATE_COOKIE)
  deleteCookie(event, OAUTH_STATE_COOKIE, { path: '/' })
  if (!isValidState(expectedState, query.state)) {
    console.error('[Nuxt Users] Invalid or missing OAuth state in callback')
    const errorRedirect = options.auth.google.errorRedirect || '/login?error=oauth_failed'
    return sendRedirect(event, errorRedirect)
  }

  // Handle OAuth errors
  if (query.error) {
    console.error('[Nuxt Users] Google OAuth error:', logValue(query.error))
    const errorRedirect = options.auth.google.errorRedirect || '/login?error=oauth_failed'
    return sendRedirect(event, errorRedirect)
  }

  // Check for authorization code
  if (!query.code || typeof query.code !== 'string') {
    console.error('[Nuxt Users] Missing authorization code in OAuth callback')
    const errorRedirect = options.auth.google.errorRedirect || '/login?error=oauth_failed'
    return sendRedirect(event, errorRedirect)
  }

  try {
    // Construct the callback URL
    const baseUrl = getRequestURL(event).origin
    const callbackPath = options.auth.google.callbackUrl || `${options.apiBasePath}/auth/google/callback`
    const callbackUrl = `${baseUrl}${callbackPath}`

    // Create OAuth2 client
    const oauth2Client = createGoogleOAuth2Client(options.auth.google, callbackUrl)

    // Exchange code for user info
    const googleUser = await getGoogleUserFromCode(oauth2Client, query.code)

    // Find or create user in database
    const user = await findOrCreateGoogleUser(googleUser, options)

    // Check if user was not found and auto-registration is disabled
    if (!user) {
      console.warn(`[Nuxt Users] User not registered attempted Google OAuth login: ${logEmail(googleUser.email)}`)
      const errorRedirect = options.auth.google.errorRedirect || '/login?error=user_not_registered'
      return sendRedirect(event, errorRedirect)
    }

    // Google logins are always remembered
    try {
      await startSession(event, user, 'google', options, true)
    }
    catch (error) {
      if (isError(error) && error.statusCode === 403) {
        console.warn(`[Nuxt Users] Inactive user attempted Google OAuth login: ${user.id} (${logEmail(user.email)})`)
        const errorRedirect = options.auth.google.errorRedirect || '/login?error=account_inactive'
        return sendRedirect(event, errorRedirect)
      }
      throw error
    }

    console.log(`[Nuxt Users] Google OAuth login successful for user: ${user.id} (${logEmail(user.email)})`)

    // Redirect to success page with oauth_success flag
    const successRedirect = options.auth.google.successRedirect || '/'
    const redirectUrl = successRedirect.includes('?')
      ? `${successRedirect}&oauth_success=true`
      : `${successRedirect}?oauth_success=true`
    return sendRedirect(event, redirectUrl)
  }
  catch (error) {
    if (error instanceof GoogleLinkRefusedError) {
      console.warn('[Nuxt Users] Google OAuth login refused: the matching local account has no verified email')
      const errorRedirect = options.auth.google?.errorRedirect || '/login?error=link_not_verified'
      return sendRedirect(event, errorRedirect)
    }
    console.error('[Nuxt Users] Google OAuth callback error:', logErrorMessage(error))
    const errorRedirect = options.auth.google?.errorRedirect || '/login?error=oauth_failed'
    return sendRedirect(event, errorRedirect)
  }
})

const isValidState = (expected: string | undefined, received: unknown): boolean => {
  if (!expected || typeof received !== 'string') {
    return false
  }
  const expectedBuffer = Buffer.from(expected)
  const receivedBuffer = Buffer.from(received)
  return expectedBuffer.length === receivedBuffer.length && crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
}

// Helper function to get request URL
const getRequestURL = (event: H3Event) => {
  const headers = event.node.req.headers
  const host = headers.host || headers[':authority']
  const protocol = headers['x-forwarded-proto'] || 'https'
  return new URL(`${protocol}://${host}`)
}
