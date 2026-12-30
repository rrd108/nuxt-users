import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { Database } from 'db0'
import type { DatabaseType, DatabaseConfig, ModuleOptions } from '../src/types'
import { cleanupTestSetup, createTestSetup } from './test-setup'
import { createUsersTable, createPasswordResetTokensTable, createPersonalAccessTokensTable, createUser, deleteUser, findUserByEmail } from '../src/runtime/server/utils'
import { addActiveToUsers } from '../src/runtime/server/utils/add-active-to-users'
import { purgeExpiredEmailTokens } from '../src/runtime/server/utils/email-token'
import { createPasskeyTables } from '../src/runtime/server/utils/create-passkey-tables'
import { sendPasswordResetLink } from '../src/runtime/server/services/password'
import { resetPassword } from '../src/runtime/server/services/user-changes'
import { confirmUserEmail, confirmRegistration, registerUser } from '../src/runtime/server/services/registration'

// The mail adapter is replaced so the tests can read the links that would be emailed
const sentMails: Array<{ to: string, text: string }> = []
vi.mock('nodemailer', () => ({
  createTransport: () => ({
    sendMail: async (mail: { to: string, text: string }) => {
      sentMails.push(mail)
      return { messageId: 'test' }
    }
  })
}))

const EMAIL = 'email-flows@example.com'
const BASE_URL = 'https://app.example.com'

// Node time zones chosen to differ from the database's (CET locally, UTC in CI) in both directions
const NODE_AHEAD_OF_DB = 'Etc/GMT-3' // UTC+3
const NODE_BEHIND_DB = 'Etc/GMT+5' // UTC-5

/** The token in the link of the last email sent to `to` */
const tokenFromLastMail = (to: string): string => {
  const mail = sentMails.filter(m => m.to === to).at(-1)
  if (!mail) {
    throw new Error(`No email was sent to ${to}`)
  }
  const link = mail.text.match(/https?:\/\/\S+/)?.[0]
  const token = link ? new URL(link).searchParams.get('token') : null
  if (!token) {
    throw new Error('The email has no token link')
  }
  return token
}

describe('Email token flows', () => {
  let db: Database
  let testOptions: ModuleOptions
  let dbType: DatabaseType
  const originalTz = process.env.TZ

  beforeEach(async () => {
    sentMails.length = 0
    dbType = (process.env.DB_CONNECTOR || 'sqlite') as DatabaseType
    let dbConfig: DatabaseConfig = { path: './_email_flows' }
    if (dbType === 'mysql' || dbType === 'postgresql') {
      dbConfig = {
        host: process.env.DB_HOST,
        port: Number.parseInt(process.env.DB_PORT || (dbType === 'mysql' ? '3306' : '5432')),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      }
    }
    const settings = await createTestSetup({ dbType, dbConfig })
    db = settings.db
    testOptions = settings.testOptions

    await createUsersTable(testOptions)
    await addActiveToUsers(testOptions)
    await createPasswordResetTokensTable(testOptions)
    await createPersonalAccessTokensTable(testOptions)
  })

  afterEach(async () => {
    process.env.TZ = originalTz
    const paths = [testOptions.connector!.options.path!]
    await cleanupTestSetup(dbType, db, paths, testOptions.tables.users)
    await cleanupTestSetup(dbType, db, paths, testOptions.tables.passwordResetTokens)
    await cleanupTestSetup(dbType, db, paths, testOptions.tables.personalAccessTokens)
  })

  // Moves every token's creation time back with the database's own clock
  const backdate = async (minutesAgo: number) => {
    const table = testOptions.tables.passwordResetTokens
    if (dbType === 'mysql') {
      await db.sql`UPDATE {${table}} SET created_at = CURRENT_TIMESTAMP - INTERVAL ${minutesAgo} MINUTE`
      return
    }
    if (dbType === 'postgresql') {
      await db.sql`UPDATE {${table}} SET created_at = CURRENT_TIMESTAMP - make_interval(mins => CAST(${minutesAgo} AS INTEGER))`
      return
    }
    await db.sql`UPDATE {${table}} SET created_at = datetime('now', ${`-${minutesAgo} minutes`})`
  }

  // The same for a registration: its confirmation token and its user row
  const backdateRegistration = async (minutesAgo: number) => {
    await backdate(minutesAgo)
    const table = testOptions.tables.users
    if (dbType === 'mysql') {
      await db.sql`UPDATE {${table}} SET created_at = created_at - INTERVAL ${minutesAgo} MINUTE, updated_at = updated_at - INTERVAL ${minutesAgo} MINUTE`
      return
    }
    if (dbType === 'postgresql') {
      await db.sql`UPDATE {${table}} SET created_at = created_at - make_interval(mins => CAST(${minutesAgo} AS INTEGER)), updated_at = updated_at - make_interval(mins => CAST(${minutesAgo} AS INTEGER))`
      return
    }
    await db.sql`UPDATE {${table}} SET created_at = datetime(created_at, ${`-${minutesAgo} minutes`}), updated_at = datetime(updated_at, ${`-${minutesAgo} minutes`})`
  }

  const requestReset = async () => {
    await sendPasswordResetLink(EMAIL, testOptions, BASE_URL)
    return tokenFromLastMail(EMAIL)
  }

  const register = async () => {
    await registerUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions, BASE_URL)
    return tokenFromLastMail(EMAIL)
  }

  it('confirms a registration only with the password chosen at registration, and a wrong one keeps the link usable', async () => {
    const isActive = async () => Boolean(((await db.sql`SELECT active FROM {${testOptions.tables.users}} WHERE email = ${EMAIL}`).rows![0] as { active: unknown }).active)
    const token = await register()

    expect(await confirmRegistration(token, EMAIL, 'not-the-password', testOptions)).toBe('wrong_password')
    expect(await isActive()).toBe(false)

    expect(await confirmRegistration(token, EMAIL, 'Password123!', testOptions)).toBe('confirmed')
    expect(await isActive()).toBe(true)

    // single use
    expect(await confirmRegistration(token, EMAIL, 'Password123!', testOptions)).toBe('invalid')
  })

  it('answers an invalid token the same whatever the password', async () => {
    await register()
    expect(await confirmRegistration('0'.repeat(64), EMAIL, 'Password123!', testOptions)).toBe('invalid')
    expect(await confirmRegistration('0'.repeat(64), EMAIL, 'wrong', testOptions)).toBe('invalid')
  })

  it('records the address as verified on email confirmation and on a password reset', async () => {
    const verifiedAt = async () => ((await db.sql`SELECT email_verified_at FROM {${testOptions.tables.users}} WHERE email = ${EMAIL}`).rows![0] as { email_verified_at: unknown }).email_verified_at

    const confirmToken = await register()
    expect(await verifiedAt()).toBeNull()
    expect(await confirmUserEmail(confirmToken, EMAIL, testOptions)).toBe(true)
    expect(await verifiedAt()).not.toBeNull()

    await db.sql`UPDATE {${testOptions.tables.users}} SET email_verified_at = NULL WHERE email = ${EMAIL}`
    expect(await resetPassword(await requestReset(), EMAIL, 'NewPassword123!', testOptions)).toBe(true)
    expect(await verifiedAt()).not.toBeNull()
  })

  it('removes every passkey of the user on a password reset', async () => {
    await createPasskeyTables(testOptions)
    const user = await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
    await db.sql`INSERT INTO {${testOptions.tables.passkeys}} (user_id, credential_id, public_key, device_type, name, user_handle) VALUES (${user.id}, 'cred-1', 'pk', 'singleDevice', 'Laptop', 'handle')`

    expect(await resetPassword(await requestReset(), EMAIL, 'NewPassword123!', testOptions)).toBe(true)

    const rows = (await db.sql`SELECT id FROM {${testOptions.tables.passkeys}} WHERE user_id = ${user.id}`).rows!
    expect(rows).toHaveLength(0)
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.passkeys)
    await cleanupTestSetup(dbType, db, [testOptions.connector!.options.path!], testOptions.tables.passkeyChallenges)
  })

  it('sends the reset link only to the stored address, not to the address as typed in the request', async () => {
    await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
    const typed = EMAIL.toUpperCase()

    await sendPasswordResetLink(typed, testOptions, BASE_URL)

    // Databases whose collation finds the user anyway (MySQL) must still mail the stored address
    expect(sentMails.filter(m => m.to !== EMAIL)).toEqual([])
    for (const mail of sentMails) {
      const link = new URL(mail.text.match(/https?:\/\/\S+/)![0])
      expect(link.searchParams.get('email')).toBe(EMAIL)
    }
  })

  it('gives the same result for an address that only the database takes for an existing one (auth.hideExistingEmails)', async () => {
    const options = { ...testOptions, auth: { ...testOptions.auth, hideExistingEmails: true } }
    const background: Array<Promise<void>> = []
    const tryRegister = (email: string) => registerUser(
      { email, name: 'Email Flows', password: 'Password123!' }, options, BASE_URL, work => background.push(work)
    )

    const forNew = await tryRegister(EMAIL)
    // MySQL collations ignore accents: its unique index refuses this address, the other databases accept it
    const forLookAlike = await tryRegister(EMAIL.replace('i', 'ì'))
    await Promise.all(background)

    expect(forLookAlike).toEqual(forNew)
  })

  describe('expiry uses the database clock (issue #220)', () => {
    it('accepts a fresh password reset token when Node is ahead of the database time zone', async () => {
      process.env.TZ = NODE_AHEAD_OF_DB
      await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
      const token = await requestReset()

      expect(await resetPassword(token, EMAIL, 'NewPassword123!', testOptions)).toBe(true)
    })

    it('rejects a 90-minute-old password reset token when Node is behind the database time zone', async () => {
      process.env.TZ = NODE_BEHIND_DB
      await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
      const token = await requestReset()
      await backdate(90)

      expect(await resetPassword(token, EMAIL, 'NewPassword123!', testOptions)).toBe(false)
    })

    it('accepts a fresh confirmation token when Node is ahead of the database time zone', async () => {
      process.env.TZ = NODE_AHEAD_OF_DB
      const token = await register()

      expect(await confirmUserEmail(token, EMAIL, testOptions)).toBe(true)
    })

    it('rejects a 25-hour-old confirmation token when Node is behind the database time zone', async () => {
      process.env.TZ = NODE_BEHIND_DB
      const token = await register()
      await backdate(25 * 60)

      expect(await confirmUserEmail(token, EMAIL, testOptions)).toBe(false)
    })
  })

  it('confirms a registered user with the emailed link', async () => {
    const token = await register()

    expect(await confirmUserEmail(token, EMAIL, testOptions)).toBe(true)
    expect(Boolean((await findUserByEmail(EMAIL, testOptions))?.active)).toBe(true)
  })

  describe('registering an email again (issue #241)', () => {
    const EXPIRED = 25 * 60
    const registerAgain = () => registerUser({ email: EMAIL, name: 'Real Owner', password: 'OwnerPass456!' }, testOptions, BASE_URL)

    it('replaces an unconfirmed registration whose link has expired', async () => {
      const oldToken = await register()
      await db.sql`UPDATE {${testOptions.tables.users}} SET role = 'editor' WHERE email = ${EMAIL}`
      await backdateRegistration(EXPIRED)

      const { user } = await registerAgain()

      expect(user).toMatchObject({ email: EMAIL, name: 'Real Owner', role: 'user' })
      const token = tokenFromLastMail(EMAIL)
      expect(await confirmRegistration(oldToken, EMAIL, 'Password123!', testOptions)).toBe('invalid')
      expect(await confirmRegistration(token, EMAIL, 'Password123!', testOptions)).toBe('wrong_password')
      expect(await confirmRegistration(token, EMAIL, 'OwnerPass456!', testOptions)).toBe('confirmed')
    })

    it('replaces it also after the expired confirmation token was cleaned up', async () => {
      await register()
      await backdateRegistration(EXPIRED)
      await purgeExpiredEmailTokens(testOptions)

      await registerAgain()

      expect(await confirmRegistration(tokenFromLastMail(EMAIL), EMAIL, 'OwnerPass456!', testOptions)).toBe('confirmed')
    })

    it('does not replace a registration that can still be confirmed', async () => {
      const token = await register()
      await backdateRegistration(23 * 60)

      await expect(registerAgain()).rejects.toThrow('already exists')

      expect(await confirmRegistration(token, EMAIL, 'Password123!', testOptions)).toBe('confirmed')
    })

    it('does not replace a confirmed user', async () => {
      await confirmUserEmail(await register(), EMAIL, testOptions)
      await backdateRegistration(EXPIRED)

      await expect(registerAgain()).rejects.toThrow('already exists')

      expect(await findUserByEmail(EMAIL, testOptions)).toMatchObject({ name: 'Email Flows' })
    })

    it('does not replace a deactivated user, confirmed or not', async () => {
      await register()
      const user = await findUserByEmail(EMAIL, testOptions)
      await backdateRegistration(EXPIRED)
      await deleteUser(user!.id, testOptions)
      // Long after the deactivation too
      await backdateRegistration(EXPIRED)
      await expect(registerAgain()).rejects.toThrow('already exists')

      await db.sql`UPDATE {${testOptions.tables.users}} SET email_verified_at = CURRENT_TIMESTAMP, updated_at = created_at WHERE email = ${EMAIL}`
      await expect(registerAgain()).rejects.toThrow('already exists')
    })

    it('lets only one of two concurrent registrations replace it', async () => {
      await register()
      await backdateRegistration(EXPIRED)

      const results = await Promise.allSettled([registerAgain(), registerAgain()])

      expect(results.map(r => r.status).sort()).toEqual(['fulfilled', 'rejected'])
      expect(await confirmRegistration(tokenFromLastMail(EMAIL), EMAIL, 'OwnerPass456!', testOptions)).toBe('confirmed')
    })

    it('replaces it with auth.hideExistingEmails, with the same result as for a new email', async () => {
      const options = { ...testOptions, auth: { ...testOptions.auth, hideExistingEmails: true } }
      const background: Array<Promise<void>> = []
      const registerHidden = (password: string) => registerUser(
        { email: EMAIL, name: 'Email Flows', password }, options, BASE_URL, work => background.push(work)
      )
      const forNew = await registerHidden('Password123!')
      await Promise.all(background)
      await backdateRegistration(EXPIRED)

      const forExpired = await registerHidden('OwnerPass456!')
      await Promise.all(background)

      expect(forExpired).toEqual(forNew)
      expect(await confirmRegistration(tokenFromLastMail(EMAIL), EMAIL, 'OwnerPass456!', testOptions)).toBe('confirmed')
    })
  })

  it('does not accept a password reset token as an email confirmation', async () => {
    await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
    const token = await requestReset()

    expect(await confirmUserEmail(token, EMAIL, testOptions)).toBe(false)
  })

  it('sends no password reset link to a deactivated user', async () => {
    const user = await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
    await deleteUser(user.id, testOptions)

    await sendPasswordResetLink(EMAIL, testOptions, BASE_URL)

    expect(sentMails).toHaveLength(0)
  })

  it('sends no password reset link to an unconfirmed user', async () => {
    await register()
    sentMails.length = 0

    await sendPasswordResetLink(EMAIL, testOptions, BASE_URL)

    expect(sentMails).toHaveLength(0)
  })

  it('voids the confirmation link of an unconfirmed user who is deactivated', async () => {
    const token = await register()
    const user = await findUserByEmail(EMAIL, testOptions)
    await deleteUser(user!.id, testOptions)

    expect(await confirmUserEmail(token, EMAIL, testOptions)).toBe(false)
  })

  it('voids a password reset link when the user is deactivated', async () => {
    const user = await createUser({ email: EMAIL, name: 'Email Flows', password: 'Password123!' }, testOptions)
    const token = await requestReset()
    await deleteUser(user.id, testOptions)

    expect(await resetPassword(token, EMAIL, 'NewPassword123!', testOptions)).toBe(false)
  })
})
