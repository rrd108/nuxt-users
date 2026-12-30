import { createTransport } from 'nodemailer'
import type { ModuleOptions } from 'nuxt-users/utils'

/** The one place that builds the SMTP transport, so every mail follows the same connection options */
export const createMailTransport = ({ host, port, secure, requireTLS, auth }: NonNullable<ModuleOptions['mailer']>) =>
  createTransport({ host, port, secure, requireTLS, auth: { user: auth.user, pass: auth.pass } })
