import bcrypt from 'bcrypt'
import { findUserByEmail, useDb, USER_EMAIL_ALREADY_EXISTS_MESSAGE } from '../utils'
import { escapeHtml } from '../utils/escape-html'
import { logErrorMessage, logValue } from '../utils/log-value'
import { withoutAutoLinks } from '../../utils/registration-input'
import { createMailTransport } from '../utils/mail-transport'
import { isMailerConfigured, reportUndeliveredLink } from '../utils/mailer-configured'
import { affectedRows } from '../utils/affected-rows'
import { issueEmailToken, consumeEmailToken, checkEmailToken, isTokenExpired, EMAIL_TOKEN_TTL_HOURS } from '../utils/email-token'
import { validatePassword, getPasswordValidationOptions } from 'nuxt-users/utils'
import type { ModuleOptions, User, UserWithoutPassword } from 'nuxt-users/utils'

const TOKEN_EXPIRATION_HOURS = EMAIL_TOKEN_TTL_HOURS.email_confirmation

interface RegistrationData {
  email: string
  name: string
  password: string
}

type RegisteredUser = Omit<UserWithoutPassword, 'active'>

interface RegistrationResult {
  /** Not set with `auth.hideExistingEmails`: it would tell a new email from an existing one */
  user?: RegisteredUser
  message: string
}

/** Keeps work going after the response is sent, e.g. `event.waitUntil` */
type RunInBackground = (work: Promise<void>) => void

const REGISTRATION_MESSAGE = 'Registration successful! Please check your email to confirm your account.'

/**
 * Creates a new user with email confirmation required.
 * An earlier registration of the email that was never confirmed in time is replaced.
 *
 * With `auth.hideExistingEmails` a new and an existing email get the same result after the same work,
 * and the mail to either is sent in the background.
 */
export const registerUser = async (
  userData: RegistrationData,
  options: ModuleOptions,
  baseUrl?: string,
  runInBackground: RunInBackground = () => {}
): Promise<RegistrationResult> => {
  const hideExistingEmails = options.auth.hideExistingEmails === true

  // Check if user already exists
  const existingUser = await findUserByEmail(userData.email, options)
  const replaceable = existingUser !== null && await isExpiredRegistration(existingUser, options)
  if (existingUser && !replaceable && !hideExistingEmails) {
    throw new Error(USER_EMAIL_ALREADY_EXISTS_MESSAGE)
  }

  // Validate password strength
  const passwordOptions = getPasswordValidationOptions(options)
  const passwordValidation = validatePassword(userData.password, passwordOptions)
  if (!passwordValidation.isValid) {
    throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`)
  }

  // Hash the password. Also done for an existing email, which would otherwise answer faster
  const hashedPassword = await bcrypt.hash(userData.password, 10)

  const replaced = replaceable && await replaceExpiredRegistration(existingUser, userData, hashedPassword, options)

  if (!hideExistingEmails) {
    if (existingUser && !replaced) {
      // Another request replaced it first
      throw new Error(USER_EMAIL_ALREADY_EXISTS_MESSAGE)
    }
    const user = replaced
      ? await getRegisteredUser(userData.email, options)
      : await createUnconfirmedUser(userData, hashedPassword, options)
    await startEmailConfirmation(userData, options, baseUrl)
    return { user, message: REGISTRATION_MESSAGE }
  }

  const owner = replaced ? null : existingUser ?? await createUnlessTaken(userData, hashedPassword, options)
  runInBackground((owner
    ? sendExistingUserEmail(owner, options, baseUrl)
    : startEmailConfirmation(userData, options, baseUrl)
  ).catch((error: unknown) => {
    console.error('[Nuxt Users] Could not finish the registration in the background:', logErrorMessage(error))
  }))
  return { message: REGISTRATION_MESSAGE }
}

/**
 * Whether the user is an unconfirmed user whose confirmation link has expired.
 *
 * A deactivated user must not match, as only an admin can reverse that. They can lack `email_verified_at` too
 * (deactivated before confirming, or after an email change), so the row must also be untouched since the registration:
 * everything that changes a user, deactivation included, sets `updated_at`.
 */
const isExpiredRegistration = async (user: User, options: ModuleOptions): Promise<boolean> => {
  if (user.active) {
    return false
  }
  const db = await useDb(options)
  const { rows } = await db.sql`
    SELECT created_at, CURRENT_TIMESTAMP AS db_now FROM {${options.tables.users}}
    WHERE id = ${user.id} AND active = false AND email_verified_at IS NULL AND updated_at = created_at
  ` as { rows: Array<{ created_at: Date | string, db_now: Date | string }> }
  const row = rows[0]
  return row !== undefined && isTokenExpired(row.created_at, row.db_now, TOKEN_EXPIRATION_HOURS)
}

/**
 * Hands an expired registration over to the new one. Returns false if the row changed since it was read:
 * the salted password hash differs after every registration, so of two concurrent requests only one replaces it.
 */
const replaceExpiredRegistration = async (
  expired: User,
  userData: RegistrationData,
  hashedPassword: string,
  options: ModuleOptions
): Promise<boolean> => {
  const db = await useDb(options)
  const result = await db.sql`
    UPDATE {${options.tables.users}}
    SET name = ${userData.name}, password = ${hashedPassword}, role = 'user',
      created_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
    WHERE id = ${expired.id} AND password = ${expired.password}
      AND active = false AND email_verified_at IS NULL AND updated_at = created_at
  `
  return affectedRows(result) === 1
}

/**
 * Creates the user, or returns the one whose email made the database refuse it, as its error would reveal that user.
 * Happens when another request registered the email in the meantime, or when the database takes a look-alike
 * for the same address (MySQL collations ignore accents), which findUserByEmail does not.
 */
const createUnlessTaken = async (
  userData: RegistrationData,
  hashedPassword: string,
  options: ModuleOptions
): Promise<User | null> => {
  try {
    await createUnconfirmedUser(userData, hashedPassword, options)
    return null
  }
  catch (error) {
    const db = await useDb(options)
    const { rows } = await db.sql`SELECT * FROM {${options.tables.users}} WHERE email = ${userData.email}` as { rows: User[] }
    if (!rows[0]) {
      throw error
    }
    return rows[0]
  }
}

const createUnconfirmedUser = async (
  userData: RegistrationData,
  hashedPassword: string,
  options: ModuleOptions
): Promise<RegisteredUser> => {
  const db = await useDb(options)
  const usersTable = options.tables.users

  // Create user as inactive
  await db.sql`
    INSERT INTO {${usersTable}} (email, name, password, role, active, created_at, updated_at)
    VALUES (${userData.email}, ${userData.name}, ${hashedPassword}, 'user', false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `

  return getRegisteredUser(userData.email, options)
}

const getRegisteredUser = async (email: string, options: ModuleOptions): Promise<RegisteredUser> => {
  const db = await useDb(options)
  const result = await db.sql`
    SELECT id, email, name, role, created_at, updated_at 
    FROM {${options.tables.users}} 
    WHERE email = ${email}
  ` as { rows: Array<{ id: number, email: string, name: string, role: string, created_at: Date | string, updated_at: Date | string }> }

  if (result.rows.length === 0) {
    throw new Error('Failed to create user.')
  }

  const user = result.rows[0]
  if (!user) {
    throw new Error('Failed to retrieve created user.')
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    created_at: user.created_at instanceof Date ? user.created_at.toISOString() : user.created_at,
    updated_at: user.updated_at instanceof Date ? user.updated_at.toISOString() : user.updated_at
  }
}

const startEmailConfirmation = async (
  userData: RegistrationData,
  options: ModuleOptions,
  baseUrl?: string
): Promise<void> => {
  const confirmationToken = await issueEmailToken(userData.email, 'email_confirmation', options)

  // Send confirmation email
  try {
    await sendConfirmationEmail(userData.email, userData.name, confirmationToken, options, baseUrl)
  }
  catch (emailError) {
    // Log email error but don't fail the registration
    console.error('[Nuxt Users] Failed to send confirmation email, but user was created successfully:', logErrorMessage(emailError))
    // In test environments or when email is misconfigured, we still want to return success
    // The user was created successfully, just the email sending failed
  }
}

/**
 * Tells the owner of an email that someone tried to register it again.
 * Contains nothing from the registration request, so it cannot carry a stranger's text.
 */
const sendExistingUserEmail = async (
  user: User,
  options: ModuleOptions,
  baseUrl?: string
): Promise<void> => {
  if (!isMailerConfigured(options)) {
    console.warn(`[Nuxt Users] No mailer configured (nuxtUsers.mailer.host): the existing user email to ${logValue(user.email)} was not sent.`)
    return
  }

  const site = baseUrl || 'http://localhost:3000'
  const intro = `Someone tried to register at ${site} with this email address, but it already has a user.`
  const advice = user.active
    ? 'If it was you, log in with your existing password, or use the "forgot password" option to set a new one.'
    : 'If it was you, you cannot log in at the moment. If you have not confirmed your email address yet, use the link in the confirmation email you received earlier. Otherwise, contact the site.'
  const ignore = 'If it was not you, you can ignore this email. Nothing has changed.'

  const transporter = createMailTransport(options.mailer)

  await transporter.sendMail({
    from: options.mailer.defaults?.from || '"Nuxt Users" <noreply@example.com>',
    to: user.email,
    subject: 'You are already registered',
    text: [intro, advice, ignore].join('\n\n'),
    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>You are already registered</h2>
          ${[intro, advice, ignore].map(line => `<p>${escapeHtml(line)}</p>`).join('\n          ')}
        </div>
      `,
  })
  console.log(`[Nuxt Users] Existing user email sent to ${logValue(user.email)}`)
}

/**
 * Sends a confirmation email to the newly registered user
 */
export const sendConfirmationEmail = async (
  email: string,
  name: string,
  token: string,
  options: ModuleOptions,
  baseUrl?: string
): Promise<void> => {
  // Construct the confirmation URL
  const appBaseUrl = baseUrl || 'http://localhost:3000'
  const confirmationUrl = new URL(`${options.apiBasePath}/confirm-email`, appBaseUrl)
  confirmationUrl.searchParams.set('token', token)
  confirmationUrl.searchParams.set('email', email)

  const confirmationLink = confirmationUrl.toString()
  // name is user-supplied: escape everything interpolated into the HTML body
  const shownName = withoutAutoLinks(name)
  const safeName = escapeHtml(shownName)
  const safeLink = escapeHtml(confirmationLink)

  if (!isMailerConfigured(options)) {
    reportUndeliveredLink('confirmation', email, confirmationLink)
    return
  }

  const transporter = createMailTransport(options.mailer)

  try {
    await transporter.sendMail({
      from: options.mailer.defaults?.from || '"Nuxt Users" <noreply@example.com>',
      to: email,
      subject: 'Confirm your email address',
      text: `Hi ${shownName},

Welcome! Please click the following link to confirm your email address and activate your account:

${confirmationLink}

This link will expire in ${TOKEN_EXPIRATION_HOURS} hours.

If you did not create an account, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome, ${safeName}!</h2>
          <p>Thank you for registering! Please click the button below to confirm your email address and activate your account:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${safeLink}" 
               style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Confirm Email Address
            </a>
          </div>
          
          <p>Or copy and paste the following link into your browser:</p>
          <p style="word-break: break-all; background-color: #f8f9fa; padding: 10px; border-radius: 3px;">
            <a href="${safeLink}">${safeLink}</a>
          </p>
          
          <p style="color: #6c757d; font-size: 14px;">
            This link will expire in ${TOKEN_EXPIRATION_HOURS} hours.
          </p>
          
          <p style="color: #6c757d; font-size: 14px;">
            If you did not create an account, please ignore this email. Your account will remain inactive.
          </p>
        </div>
      `,
    })
    console.log(`[Nuxt Users] Confirmation email sent to ${logValue(email)}`)
  }
  catch (error) {
    console.error(`[Nuxt Users] Failed to send confirmation email to ${logValue(email)}:`, logErrorMessage(error))
    throw error
  }
}

export type RegistrationConfirmation = 'confirmed' | 'invalid' | 'wrong_password'

/**
 * Confirms a registration with the link's token and the password chosen at registration.
 * Asking for the password proves that whoever opens the mailbox is the person who registered,
 * so someone who registered another person's address cannot have it confirmed by its owner
 * (or by a mail scanner that opens links). A wrong password leaves the token usable.
 */
export const confirmRegistration = async (
  token: string,
  email: string,
  password: string,
  options: ModuleOptions
): Promise<RegistrationConfirmation> => {
  if (!await checkEmailToken(email, token, 'email_confirmation', options)) {
    return 'invalid'
  }

  const db = await useDb(options)
  const rows = (await db.sql`SELECT password FROM {${options.tables.users}} WHERE email = ${email}`).rows as Array<{ password: string }>
  const stored = rows[0]
  if (!stored) {
    return 'invalid'
  }
  if (!await bcrypt.compare(password, stored.password)) {
    console.log(`[Nuxt Users] Wrong password on email confirmation for: ${logValue(email)}`)
    return 'wrong_password'
  }

  return await confirmUserEmail(token, email, options) ? 'confirmed' : 'invalid'
}

/**
 * Confirms a user's email address and activates their account, from the token alone.
 * The endpoints use confirmRegistration, which also asks for the password.
 */
export const confirmUserEmail = async (
  token: string,
  email: string,
  options: ModuleOptions
): Promise<boolean> => {
  if (!await consumeEmailToken(email, token, 'email_confirmation', options)) {
    return false
  }

  const db = await useDb(options)
  const usersTable = options.tables.users

  // Activate the user
  await db.sql`
    UPDATE {${usersTable}}
    SET active = true, email_verified_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
    WHERE email = ${email}
  `

  console.log(`[Nuxt Users] Email confirmed and user activated for: ${logValue(email)}`)
  return true
}
