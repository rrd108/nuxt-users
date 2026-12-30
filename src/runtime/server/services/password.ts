import { findUserByEmail, updateUserPassword, revokeUserTokens, useDb } from '../utils'
import { escapeHtml } from '../utils/escape-html'
import { logEmail, logErrorMessage } from '../utils/log-value'
import { deletePasskeysForUser } from '../utils/passkey'
import { createMailTransport } from '../utils/mail-transport'
import { isMailerConfigured, reportUndeliveredLink } from '../utils/mailer-configured'
import { issueEmailToken, consumeEmailToken, EMAIL_TOKEN_TTL_HOURS } from '../utils/email-token'
import type { ModuleOptions } from 'nuxt-users/utils'

const TOKEN_EXPIRATION_HOURS = EMAIL_TOKEN_TTL_HOURS.password_reset

/**
 * Generates a password reset link and sends it to the user's email.
 */
export const sendPasswordResetLink = async (
  email: string,
  options: ModuleOptions,
  baseUrl?: string): Promise<void> => {
  const user = await findUserByEmail(email, options)

  if (!user) {
    // To prevent email enumeration, we don't throw an error here.
    // Log this event server-side if desired.
    console.log(`[Nuxt Users] Password reset requested for non-existent email: ${logEmail(email)}`)
    return
  }

  // A deactivated or unconfirmed user cannot log in, so a reset would only reopen their account.
  // They get the same silent response as an unknown email.
  if (!user.active) {
    console.log(`[Nuxt Users] Password reset requested for inactive user ${user.id}: ${logEmail(email)}`)
    return
  }

  // From here on use the stored address: the typed one can differ (case, or a collation-equal look-alike)
  // and must never receive the link
  const storedEmail = user.email
  const token = await issueEmailToken(storedEmail, 'password_reset', options)

  // Construct the complete password reset URL with token and email
  // Use the provided baseUrl, or fall back to a sensible default for development
  const appBaseUrl = baseUrl || 'http://localhost:3000'
  const resetUrl = new URL(options.passwordResetUrl, appBaseUrl)
  resetUrl.searchParams.set('token', token)
  resetUrl.searchParams.set('email', storedEmail)

  const resetLink = resetUrl.toString()
  const safeLink = escapeHtml(resetLink)

  if (!isMailerConfigured(options)) {
    reportUndeliveredLink('password reset', storedEmail, resetLink)
    return
  }

  const transporter = createMailTransport(options.mailer)

  try {
    await transporter.sendMail({
      from: options.mailer.defaults?.from || '"Nuxt Users" <noreply@example.com>',
      to: storedEmail,
      subject: 'Password Reset Request',
      text: `Please click the following link to reset your password: ${resetLink}

This link will expire in ${TOKEN_EXPIRATION_HOURS} hour(s).

If you did not request this password reset, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You have requested to reset your password. Please click the button below to set a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${safeLink}" 
               style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p>Or copy and paste the following link into your browser:</p>
          <p style="word-break: break-all; background-color: #f8f9fa; padding: 10px; border-radius: 3px;">
            <a href="${safeLink}">${safeLink}</a>
          </p>
          
          <p style="color: #6c757d; font-size: 14px;">
            This link will expire in ${TOKEN_EXPIRATION_HOURS} hour(s).
          </p>
          
          <p style="color: #6c757d; font-size: 14px;">
            If you did not request this password reset, please ignore this email. Your password will remain unchanged.
          </p>
        </div>
      `,
    })
    console.log(`[Nuxt Users] Password reset email sent to user ${user.id}: ${logEmail(storedEmail)}`)
  }
  catch (error) {
    console.error(`[Nuxt Users] Failed to send password reset email to user ${user.id} (${logEmail(storedEmail)}):`, logErrorMessage(error))
    // Handle email sending failure (e.g., log, notify admin)
  }
}

/** Ends every session and removes every passkey of a user whose password was replaced without the old one */
const revokeAllAccess = async (userId: number, options: ModuleOptions): Promise<void> => {
  await revokeUserTokens(userId, options)
  await deletePasskeysForUser(options, userId).catch((error) => {
    console.warn(`[Nuxt Users] Could not delete the passkeys of user ${userId} after a password reset:`, logErrorMessage(error))
  })
}

/**
 * Sets another user's password on behalf of an administrator. As with a password reset, whoever had
 * access before must not keep it: every session and passkey of the user is removed.
 */
export const setPasswordByAdmin = async (
  user: { id: number, email: string },
  newPassword: string,
  options: ModuleOptions
): Promise<void> => {
  await updateUserPassword(user.email, newPassword, options)
  await revokeAllAccess(user.id, options)
}

/**
 * Resets the user's password using a valid token.
 */
export const resetPassword = async (
  token: string,
  email: string, // Added email to quickly find the token
  newPassword: string,
  options: ModuleOptions): Promise<boolean> => {
  if (!await consumeEmailToken(email, token, 'password_reset', options)) {
    return false
  }

  // Update user's password
  await updateUserPassword(email, newPassword, options)

  // The reset link was sent to this address, so its owner has just proven it
  const db = await useDb(options)
  await db.sql`UPDATE {${options.tables.users}} SET email_verified_at = CURRENT_TIMESTAMP WHERE email = ${email}`

  // Log out every existing session and remove every passkey: whoever had access before the reset
  // (a stolen session, or a passkey an intruder added) must not keep it. The user registers passkeys again.
  const user = await findUserByEmail(email, options)
  if (user) {
    await revokeAllAccess(user.id, options)
  }

  console.log(`[Nuxt Users] Password reset successful for email: ${logEmail(email)}`)
  return true
}
