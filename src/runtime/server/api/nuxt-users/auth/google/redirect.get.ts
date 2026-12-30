import crypto from 'node:crypto'
import { defineEventHandler, sendRedirect, createError, setCookie, type H3Event } from 'h3'
import type { ModuleOptions } from 'nuxt-users/utils'
import { useRuntimeConfig } from '#imports'
import { createGoogleOAuth2Client, getGoogleAuthUrl } from '../../../../utils'
import { OAUTH_STATE_COOKIE } from '../../../../../constants'
import { logErrorMessage } from '../../../../utils/log-value'

export default defineEventHandler(async (event) => {
  const { nuxtUsers } = useRuntimeConfig()
  const options = nuxtUsers as ModuleOptions

  // Check if Google OAuth is configured
  if (!options.auth.google) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Google OAuth is not configured'
    })
  }

  if (!options.auth.google.clientId || !options.auth.google.clientSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Google OAuth client ID and secret are required'
    })
  }

  try {
    // Construct the callback URL
    const baseUrl = getRequestURL(event).origin
    const callbackPath = options.auth.google.callbackUrl || `${options.apiBasePath}/auth/google/callback`
    const callbackUrl = `${baseUrl}${callbackPath}`

    // Create OAuth2 client and generate auth URL
    const oauth2Client = createGoogleOAuth2Client(options.auth.google, callbackUrl)
    // Bind the flow to this browser: the callback only accepts a code that comes back with this state
    const state = crypto.randomBytes(32).toString('hex')
    setCookie(event, OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 10 * 60
    })
    const authUrl = getGoogleAuthUrl(oauth2Client, options.auth.google, state)

    // Redirect to Google OAuth
    return sendRedirect(event, authUrl)
  }
  catch (error) {
    console.error('[Nuxt Users] Google OAuth redirect error:', logErrorMessage(error))
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to initiate Google OAuth'
    })
  }
})

const getRequestURL = (event: H3Event) => {
  const headers = event.node.req.headers
  const host = headers.host || headers[':authority']
  const protocol = headers['x-forwarded-proto']
  return new URL(`${protocol}://${host}`)
}
