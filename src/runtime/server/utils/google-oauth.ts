import { OAuth2Client } from 'google-auth-library'
import crypto from 'node:crypto'
import bcrypt from 'bcrypt'
import type { ModuleOptions, User, GoogleOAuthOptions } from 'nuxt-users/utils'
import { useDb } from './db'
import { sameEmail } from './same-email'

export interface GoogleUserInfo {
  id: string
  email: string
  name: string
  picture?: string
  verified_email: boolean
}

/**
 * Create Google OAuth2 client
 */
export function createGoogleOAuth2Client(options: GoogleOAuthOptions, callbackUrl: string) {
  return new OAuth2Client(
    options.clientId,
    options.clientSecret,
    callbackUrl
  )
}

/**
 * Generate authorization URL for Google OAuth
 */
export function getGoogleAuthUrl(oauth2Client: OAuth2Client, options: GoogleOAuthOptions, state?: string): string {
  const scopes = options.scopes || ['openid', 'profile', 'email']

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    include_granted_scopes: true,
    ...(state && { state }),
  })
}

/**
 * Exchange authorization code for tokens and get user info
 */
export async function getGoogleUserFromCode(oauth2Client: OAuth2Client, code: string): Promise<GoogleUserInfo> {
  const { tokens } = await oauth2Client.getToken(code)
  oauth2Client.setCredentials(tokens)

  // Fetch user info directly from Google's userinfo endpoint
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      Authorization: `Bearer ${tokens.access_token}`
    }
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch user info: ${response.statusText}`)
  }

  const data = await response.json()

  if (!data.email || !data.verified_email) {
    throw new Error('Google account email not verified')
  }

  return {
    id: data.id,
    email: data.email,
    name: data.name || data.email.split('@')[0],
    picture: data.picture || undefined,
    verified_email: data.verified_email
  }
}

/**
 * Generate a secure random password for OAuth users
 */
export async function generateSecurePassword(): Promise<string> {
  // Generate a 32-byte random string and hash it
  const randomBytes = crypto.randomBytes(32).toString('hex')
  return await bcrypt.hash(`OAUTH_${randomBytes}`, 10)
}

/** Google login found a local account with the same address that it may not link to */
export class GoogleLinkRefusedError extends Error {
  constructor() {
    super('The local account with this email has no verified address; log in with the password first')
    this.name = 'GoogleLinkRefusedError'
  }
}

/**
 * Find or create user from Google OAuth data
 */
export async function findOrCreateGoogleUser(
  googleUser: GoogleUserInfo,
  moduleOptions: ModuleOptions
): Promise<User | null> {
  const db = await useDb(moduleOptions)
  const usersTable = moduleOptions.tables.users
  const allowAutoRegistration = moduleOptions.auth.google?.allowAutoRegistration ?? false

  // First, try to find existing user by google_id
  let userResult = await db.sql`
    SELECT * FROM {${usersTable}} 
    WHERE google_id = ${googleUser.id}
  ` as { rows: User[] }

  if (userResult.rows.length > 0) {
    const user = userResult.rows[0]
    if (!user) {
      return null
    }

    // Update profile picture if it has changed
    if (user.profile_picture !== googleUser.picture) {
      await db.sql`
        UPDATE {${usersTable}} 
        SET profile_picture = ${googleUser.picture}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${user.id}
      `
      user.profile_picture = googleUser.picture
    }

    return user
  }

  // Try to find existing user by email
  userResult = await db.sql`
    SELECT * FROM {${usersTable}} 
    WHERE email = ${googleUser.email}
  ` as { rows: User[] }

  // Only the very same address links: a collation-equal look-alike must not take over the account
  const sameAddressUser = userResult.rows.find(row => sameEmail(row.email, googleUser.email))
  if (sameAddressUser) {
    // Link only to an account whose owner has proven this address: an unconfirmed registration or an
    // address changed without proof may belong to someone else, who would keep access to the account
    const verifiedAt = (sameAddressUser as User & { email_verified_at?: string | Date | null }).email_verified_at
    if (!sameAddressUser.active || !verifiedAt) {
      throw new GoogleLinkRefusedError()
    }

    // User exists with same email, link Google account
    const user = sameAddressUser

    await db.sql`
      UPDATE {${usersTable}} 
      SET google_id = ${googleUser.id}, 
          profile_picture = ${googleUser.picture},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${user.id}
    `

    user.google_id = googleUser.id
    user.profile_picture = googleUser.picture
    return user
  }

  // Check if auto-registration is allowed
  if (!allowAutoRegistration) {
    return null
  }

  // Create new user
  const securePassword = await generateSecurePassword()

  await db.sql`
    INSERT INTO {${usersTable}} (
      email, name, password, role, google_id, profile_picture, 
      active, email_verified_at, created_at, updated_at
    ) VALUES (
      ${googleUser.email}, 
      ${googleUser.name}, 
      ${securePassword},
      'user',
      ${googleUser.id},
      ${googleUser.picture || null},
      true,
      CURRENT_TIMESTAMP,
      CURRENT_TIMESTAMP,
      CURRENT_TIMESTAMP
    )
  `

  // Get the created user
  const createdUserResult = await db.sql`
    SELECT * FROM {${usersTable}} 
    WHERE google_id = ${googleUser.id}
  ` as { rows: User[] }

  return createdUserResult.rows[0] ?? null
}
