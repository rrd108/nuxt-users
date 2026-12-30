import { createServer, type AddressInfo, type Server } from 'node:net'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ModuleOptions, User } from '../../src/types'
import { defaultOptions } from '../../src/module'

// nodemailer is deliberately not mocked here: these tests send through a real SMTP connection,
// so an incompatible nodemailer major fails them
vi.mock('../../src/runtime/server/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/runtime/server/utils')>()
  return { ...actual, findUserByEmail: vi.fn() }
})

vi.mock('../../src/runtime/server/utils/email-token', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/runtime/server/utils/email-token')>()
  return { ...actual, issueEmailToken: vi.fn() }
})

const { sendPasswordResetLink } = await import('../../src/runtime/server/services/password')
const { sendConfirmationEmail } = await import('../../src/runtime/server/services/registration')
const { notifyEmailChanged } = await import('../../src/runtime/server/services/email-change')
const { findUserByEmail } = await import('../../src/runtime/server/utils')
const { issueEmailToken } = await import('../../src/runtime/server/utils/email-token')

const SMTP_USER = 'mailer'
const SMTP_PASS = 'secret'
const BASE_URL = 'https://app.example.com'

type ReceivedMail = { from: string, to: string, credentials: string, data: string }

/** A minimal SMTP server that accepts AUTH PLAIN and stores every message */
const startSmtpServer = async (received: ReceivedMail[], commands: string[]): Promise<Server> => {
  const server = createServer((socket) => {
    let mail: ReceivedMail = { from: '', to: '', credentials: '', data: '' }
    let buffer = ''
    let readingData = false
    const reply = (line: string) => socket.write(`${line}\r\n`)

    const handleCommand = (line: string) => {
      const command = line.toUpperCase()
      commands.push(command)
      if (command.startsWith('EHLO')) return reply('250-localhost\r\n250 AUTH PLAIN')
      if (command.startsWith('AUTH PLAIN ')) {
        mail.credentials = Buffer.from(line.slice('AUTH PLAIN '.length), 'base64').toString()
        return reply('235 Authenticated')
      }
      if (command.startsWith('MAIL FROM:')) {
        mail.from = line.match(/<(.*?)>/)?.[1] ?? ''
        return reply('250 OK')
      }
      if (command.startsWith('RCPT TO:')) {
        mail.to = line.match(/<(.*?)>/)?.[1] ?? ''
        return reply('250 OK')
      }
      if (command === 'DATA') {
        readingData = true
        return reply('354 Go ahead')
      }
      if (command === 'QUIT') {
        reply('221 Bye')
        return socket.end()
      }
      return reply('502 Not implemented')
    }

    socket.on('error', () => socket.destroy())
    socket.on('data', (chunk) => {
      buffer += chunk.toString()
      while (true) {
        const separator = readingData ? '\r\n.\r\n' : '\r\n'
        const end = buffer.indexOf(separator)
        if (end === -1) return
        const content = buffer.slice(0, end)
        buffer = buffer.slice(end + separator.length)
        if (!readingData) {
          handleCommand(content)
          continue
        }
        readingData = false
        // SMTP clients double a leading dot on every line of the message (RFC 5321 4.5.2)
        received.push({ ...mail, data: content.replace(/^\.\./gm, '.') })
        mail = { from: '', to: '', credentials: mail.credentials, data: '' }
        reply('250 Queued')
      }
    })
    reply('220 localhost ESMTP')
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  return server
}

/** Undoes quoted-printable, so links that were wrapped or escaped can be compared */
const decodeQuotedPrintable = (data: string) => data
  .replace(/=\r\n/g, '')
  .replace(/=([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))

describe('Mail delivery over SMTP', () => {
  let server: Server
  let received: ReceivedMail[]
  let commands: string[]
  let options: ModuleOptions

  beforeEach(async () => {
    received = []
    commands = []
    server = await startSmtpServer(received, commands)
    options = {
      ...defaultOptions,
      mailer: {
        host: '127.0.0.1',
        port: (server.address() as AddressInfo).port,
        secure: false,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
        defaults: { from: '"Test App" <noreply@example.com>' },
      },
    }
    vi.mocked(findUserByEmail).mockResolvedValue({ id: 1, email: 'user@example.com', active: true } as User)
    vi.mocked(issueEmailToken).mockResolvedValue('plain-token')
  })

  afterEach(async () => {
    await new Promise(resolve => server.close(resolve))
  })

  it('delivers the password reset email', async () => {
    await sendPasswordResetLink('user@example.com', options, BASE_URL)

    expect(received).toHaveLength(1)
    expect(received[0]).toMatchObject({
      from: 'noreply@example.com',
      to: 'user@example.com',
      credentials: `\0${SMTP_USER}\0${SMTP_PASS}`,
    })
    const data = decodeQuotedPrintable(received[0]!.data)
    expect(data).toContain('Subject: Password Reset Request')
    expect(data).toMatch(/From: "?Test App"? <noreply@example\.com>/)
    expect(data).toContain('Content-Type: text/plain')
    expect(data).toContain('Content-Type: text/html')
    expect(data).toContain(`${BASE_URL}/reset-password?token=plain-token&email=user%40example.com`)
  })

  it('delivers the confirmation email', async () => {
    await sendConfirmationEmail('new@example.com', 'New User evil.com', 'plain-token', options, BASE_URL)

    expect(received).toHaveLength(1)
    expect(received[0]).toMatchObject({ from: 'noreply@example.com', to: 'new@example.com' })
    const data = decodeQuotedPrintable(received[0]!.data)
    expect(data).toContain('Subject: Confirm your email address')
    expect(data).toContain('Hi New User evil. com,')
    expect(data).toContain(`${BASE_URL}/api/nuxt-users/confirm-email?token=plain-token&email=new%40example.com`)
  })

  // The test server does not support STARTTLS, like a connection whose STARTTLS offer was stripped
  it.each([
    ['password reset', (config: ModuleOptions) => sendPasswordResetLink('user@example.com', config, BASE_URL)],
    ['confirmation', (config: ModuleOptions) => sendConfirmationEmail('new@example.com', 'New User', 'plain-token', config, BASE_URL)],
    ['email change', (config: ModuleOptions) => notifyEmailChanged('old@example.com', 'new@example.com', config)]
  ])('with requireTLS sends neither the credentials nor the %s email without TLS', async (_kind, send) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await send({ ...options, mailer: { ...options.mailer!, requireTLS: true } }).catch(() => {})

      expect(error).toHaveBeenCalled()
      expect(received).toHaveLength(0)
      expect(commands).toContain('STARTTLS')
      expect(commands.filter(command => /^(?:AUTH|MAIL|RCPT|DATA)/.test(command))).toEqual([])
    }
    finally {
      error.mockRestore()
    }
  })

  it('ships no SMTP server by default', () => {
    expect(defaultOptions.mailer?.host).toBe('')
    expect(JSON.stringify(defaultOptions.mailer)).not.toMatch(/ethereal/i)
  })

  it('sends nothing without a mailer host, and logs the link only outside production', async () => {
    const noMailer = { ...options, mailer: { ...options.mailer!, host: '' } }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const previousEnv = process.env.NODE_ENV
    try {
      await sendPasswordResetLink('user@example.com', noMailer, BASE_URL)
      expect(warn.mock.calls.flat().join(' ')).toContain('token=plain-token')

      process.env.NODE_ENV = 'production'
      await sendConfirmationEmail('new@example.com', 'New User', 'plain-token', noMailer, BASE_URL)
      expect(error.mock.calls.flat().join(' ')).not.toContain('plain-token')
      expect(received).toHaveLength(0)
    }
    finally {
      process.env.NODE_ENV = previousEnv
      warn.mockRestore()
      error.mockRestore()
    }
  })
})
