import { createTransport } from 'nodemailer'
import type { ModuleOptions } from 'nuxt-users/utils'
import { escapeHtml } from '../utils/escape-html'
import { isMailerConfigured } from '../utils/mailer-configured'

/**
 * Tells the previous address that the account's email was changed, so its owner notices a change
 * they did not make. Never throws: a failed notice must not undo or fail the change itself.
 */
export const notifyEmailChanged = async (previousEmail: string, newEmail: string, options: ModuleOptions): Promise<void> => {
  if (!isMailerConfigured(options)) {
    console.warn(`[Nuxt Users] No mailer configured: the email change notice for ${previousEmail} was not sent`)
    return
  }

  const safeNewEmail = escapeHtml(newEmail)
  try {
    const transporter = createTransport({
      host: options.mailer!.host,
      port: options.mailer!.port,
      secure: options.mailer!.secure,
      auth: {
        user: options.mailer!.auth.user,
        pass: options.mailer!.auth.pass,
      },
    })
    await transporter.sendMail({
      from: options.mailer!.defaults?.from || '"Nuxt Users" <noreply@example.com>',
      to: previousEmail,
      subject: 'Your account email address was changed',
      text: `The email address of your account was changed from ${previousEmail} to ${newEmail}.

If you made this change, you can ignore this email. If you did not, contact the site's support right away.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Your account email address was changed</h2>
          <p>The email address of your account was changed to <strong>${safeNewEmail}</strong>.</p>
          <p style="color: #6c757d; font-size: 14px;">
            If you made this change, you can ignore this email. If you did not, contact the site's support right away.
          </p>
        </div>
      `,
    })
    console.log(`[Nuxt Users] Email change notice sent to ${previousEmail}`)
  }
  catch (error) {
    console.error(`[Nuxt Users] Failed to send the email change notice to ${previousEmail}:`, error)
  }
}
