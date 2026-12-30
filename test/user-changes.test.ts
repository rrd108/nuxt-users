import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createEvent } from 'h3'
import bcrypt from 'bcrypt'
import type { Database } from 'db0'
import type { DatabaseType, ModuleOptions, UserWithoutPassword } from '../src/types'
import { cleanupTestSetup, createTestSetup, getDatabaseConfig } from './test-setup'
import { createUser, findUserById, runMigrations, addPasskey, listPasskeys, startSession, getCurrentUserFromToken } from '../src/runtime/server/utils'
import { issueEmailToken } from '../src/runtime/server/utils/email-token'
import { updateUserByAdmin, deleteUserByAdmin, updateOwnProfile, changeOwnPassword, resetPassword } from '../src/runtime/server/services/user-changes'

// The mail adapter is replaced so the tests can read the notices that would be emailed
const sentMails: Array<{ to: string, text: string }> = []
vi.mock('nodemailer', () => ({
  createTransport: () => ({
    sendMail: async (mail: { to: string, text: string }) => {
      sentMails.push(mail)
      return { messageId: 'test' }
    }
  })
}))

const OLD_PASSWORD = 'password123'
const NEW_PASSWORD = 'Different456!'

describe('User changes', () => {
  let db: Database
  let dbType: DatabaseType
  let options: ModuleOptions
  let admin: UserWithoutPassword
  let editor: UserWithoutPassword
  let user: UserWithoutPassword

  const makeEvent = (sessionToken?: string) => {
    const req = new IncomingMessage(new Socket())
    if (sessionToken) {
      req.headers.cookie = `auth_token=${sessionToken}`
    }
    return createEvent(req, new ServerResponse(req))
  }

  const login = (who: UserWithoutPassword) => startSession(makeEvent(), { ...who, active: true }, 'password', options)
  const isLoggedIn = async (token: string) => await getCurrentUserFromToken(token, options) !== null
  const passkeyCount = async (who: UserWithoutPassword) => (await listPasskeys(options, who.id)).length
  const passwordIs = async (who: UserWithoutPassword, password: string) =>
    bcrypt.compare(password, (await findUserById(who.id, options, true))!.password)

  const dropTables = async () => {
    for (const table of Object.values(options.tables)) {
      await cleanupTestSetup(dbType, db, [options.connector!.options.path!], table)
    }
  }

  beforeEach(async () => {
    sentMails.length = 0
    dbType = (process.env.DB_CONNECTOR || 'sqlite') as DatabaseType
    const dbConfig = dbType === 'sqlite' ? { path: './_user_changes' } : getDatabaseConfig(dbType)
    const settings = await createTestSetup({ dbType, dbConfig })
    db = settings.db
    options = {
      ...settings.testOptions,
      auth: { ...settings.testOptions.auth, permissions: { admin: ['*'], editor: ['*'], user: ['/profile'] } },
      // The shared test options switch every password rule off
      passwordValidation: { ...settings.testOptions.passwordValidation, minLength: 8 }
    }
    await dropTables()
    await runMigrations(options)
    admin = await createUser({ email: 'admin@example.com', name: 'Admin', password: OLD_PASSWORD, role: 'admin' }, options)
    editor = await createUser({ email: 'editor@example.com', name: 'Editor', password: OLD_PASSWORD, role: 'editor' }, options)
    user = await createUser({ email: 'user@example.com', name: 'Original', password: OLD_PASSWORD }, options)
    await addPasskey(options, {
      userId: user.id,
      credentialId: 'credential-1',
      publicKey: 'cHVibGljLWtleQ',
      counter: 0,
      transports: ['internal'],
      deviceType: 'multiDevice',
      backedUp: true,
      name: 'Phone',
      userHandle: 'handle-1'
    })
  })

  afterEach(async () => {
    await dropTables()
  })

  describe('an admin updates a user', () => {
    it('changes the details and tells the previous address about a new email', async () => {
      const updated = await updateUserByAdmin(admin, user.id, { name: 'Renamed', email: 'new@example.com' }, options)

      expect(updated).toMatchObject({ id: user.id, name: 'Renamed', email: 'new@example.com' })
      expect(updated).not.toHaveProperty('password')
      expect(sentMails.map(mail => mail.to)).toEqual(['user@example.com'])
      expect(sentMails[0]!.text).toContain('new@example.com')
    })

    it('sends no notice when the email stays the same', async () => {
      await updateUserByAdmin(admin, user.id, { name: 'Renamed', email: user.email }, options)
      expect(sentMails).toEqual([])
    })

    it('ends every session and removes every passkey with a new password, also together with a new email', async () => {
      const userSession = await login(user)
      const adminSession = await login(admin)

      await updateUserByAdmin(admin, user.id, { email: 'new@example.com', password: NEW_PASSWORD }, options)

      expect(await passwordIs(user, NEW_PASSWORD)).toBe(true)
      expect(await isLoggedIn(userSession)).toBe(false)
      expect(await passkeyCount(user)).toBe(0)
      expect(await isLoggedIn(adminSession)).toBe(true)
    })

    it.each(['', null, undefined])('keeps the password, the sessions and the passkeys with the password %j', async (password) => {
      const session = await login(user)

      await updateUserByAdmin(admin, user.id, { name: 'Renamed', password }, options)

      expect(await passwordIs(user, OLD_PASSWORD)).toBe(true)
      expect(await isLoggedIn(session)).toBe(true)
      expect(await passkeyCount(user)).toBe(1)
    })

    it.each(['short', 12345678, { a: 1 }])('changes nothing when the password %j is refused', async (password) => {
      await expect(updateUserByAdmin(admin, user.id, { name: 'Renamed', password }, options)).rejects.toMatchObject({ statusCode: 400 })

      expect((await findUserById(user.id, options))!.name).toBe('Original')
      expect(await passwordIs(user, OLD_PASSWORD)).toBe(true)
    })

    it('refuses the own active status and the own password', async () => {
      await expect(updateUserByAdmin(admin, admin.id, { active: false }, options))
        .rejects.toMatchObject({ statusCode: 403, statusMessage: 'You cannot change your own active status.' })
      await expect(updateUserByAdmin(admin, admin.id, { password: NEW_PASSWORD }, options)).rejects.toMatchObject({ statusCode: 403 })
      expect(await passwordIs(admin, OLD_PASSWORD)).toBe(true)
    })

    it('lets only a role manager change roles or edit a role manager', async () => {
      await expect(updateUserByAdmin(editor, user.id, { role: 'admin' }, options)).rejects.toMatchObject({ statusCode: 403 })
      await expect(updateUserByAdmin(editor, editor.id, { role: 'admin' }, options)).rejects.toMatchObject({ statusCode: 403 })
      await expect(updateUserByAdmin(editor, admin.id, { name: 'X' }, options)).rejects.toMatchObject({ statusCode: 403 })
      await expect(updateUserByAdmin(editor, user.id, { name: 'Edited', role: 'user' }, options)).resolves.toMatchObject({ name: 'Edited' })
      await expect(updateUserByAdmin(admin, user.id, { role: 'editor' }, options)).resolves.toMatchObject({ role: 'editor' })
    })

    it('follows a configured auth.roleManagers instead of the default', async () => {
      const configured = { ...options, auth: { ...options.auth, roleManagers: ['editor'] } }

      await expect(updateUserByAdmin(editor, user.id, { role: 'editor' }, configured)).resolves.toMatchObject({ role: 'editor' })
      await expect(updateUserByAdmin(admin, user.id, { role: 'user' }, configured)).rejects.toMatchObject({ statusCode: 403 })
    })

    it('refuses a password without a caller', async () => {
      await expect(updateUserByAdmin(undefined, user.id, { password: NEW_PASSWORD }, options)).rejects.toMatchObject({ statusCode: 401 })
    })

    it('answers 404 for an unknown user and 409 for a taken email', async () => {
      await expect(updateUserByAdmin(admin, 9999, { name: 'X' }, options)).rejects.toMatchObject({ statusCode: 404 })
      await expect(updateUserByAdmin(admin, user.id, { email: editor.email }, options)).rejects.toMatchObject({ statusCode: 409 })
    })
  })

  describe('an admin deletes a user', () => {
    it('deletes them for good with hardDelete, passkeys included', async () => {
      await deleteUserByAdmin(admin, user.id, { ...options, hardDelete: true })

      expect(await findUserById(user.id, options)).toBeNull()
      expect(await passkeyCount(user)).toBe(0)
    })

    it('deactivates them and ends their sessions', async () => {
      const session = await login(user)

      await deleteUserByAdmin(admin, user.id, options)

      expect((await findUserById(user.id, options))!.active).toBeFalsy()
      expect(await isLoggedIn(session)).toBe(false)
    })

    it('lets only a role manager delete a role manager', async () => {
      await expect(deleteUserByAdmin(editor, admin.id, options)).rejects.toMatchObject({ statusCode: 403 })
      expect((await findUserById(admin.id, options))!.active).toBeTruthy()
    })

    it('answers 404 for an unknown user', async () => {
      await expect(deleteUserByAdmin(admin, 9999, options)).rejects.toMatchObject({ statusCode: 404 })
    })
  })

  describe('a user updates their own profile', () => {
    it('changes the name without the current password', async () => {
      await expect(updateOwnProfile(user, { name: 'Renamed', email: user.email }, options)).resolves.toMatchObject({ name: 'Renamed' })
      expect(sentMails).toEqual([])
    })

    it('ignores the role, the active status and a password', async () => {
      const updated = await updateOwnProfile(user, { name: 'Renamed', role: 'admin', active: false, password: NEW_PASSWORD }, options)

      expect(updated).toMatchObject({ name: 'Renamed', role: 'user' })
      expect(updated.active).toBeTruthy()
      expect(await passwordIs(user, OLD_PASSWORD)).toBe(true)
    })

    it('changes the email with the current password and tells the previous address', async () => {
      const updated = await updateOwnProfile(user, { email: 'new@example.com', currentPassword: OLD_PASSWORD }, options)

      expect(updated.email).toBe('new@example.com')
      expect(sentMails.map(mail => mail.to)).toEqual(['user@example.com'])
    })

    it.each([
      [undefined, 'Current password is required to change the email address'],
      [{ a: 1 }, 'Current password is required to change the email address'],
      ['wrong', 'Current password is incorrect']
    ])('refuses a new email with the current password %j', async (currentPassword, statusMessage) => {
      await expect(updateOwnProfile(user, { email: 'new@example.com', currentPassword }, options))
        .rejects.toMatchObject({ statusCode: 400, statusMessage })

      expect((await findUserById(user.id, options))!.email).toBe('user@example.com')
      expect(sentMails).toEqual([])
    })

    it('answers 409 for a taken email', async () => {
      await expect(updateOwnProfile(user, { email: admin.email, currentPassword: OLD_PASSWORD }, options))
        .rejects.toMatchObject({ statusCode: 409 })
    })
  })

  describe('a user changes their own password', () => {
    const change = { currentPassword: OLD_PASSWORD, newPassword: NEW_PASSWORD, newPasswordConfirmation: NEW_PASSWORD }

    it('keeps this session, the passkeys and an unused reset link, and ends the other sessions', async () => {
      const thisSession = await login(user)
      const otherSession = await login(user)
      const resetToken = await issueEmailToken(user.email, 'password_reset', options)

      await changeOwnPassword(makeEvent(thisSession), user, change, options)

      expect(await passwordIs(user, NEW_PASSWORD)).toBe(true)
      expect(await isLoggedIn(thisSession)).toBe(true)
      expect(await isLoggedIn(otherSession)).toBe(false)
      expect(await passkeyCount(user)).toBe(1)
      expect(await resetPassword(resetToken, user.email, OLD_PASSWORD, options)).toBe(true)
    })

    it.each([
      [{ currentPassword: undefined }, 'Current password is required'],
      [{ newPassword: 12345678 }, 'New password is required'],
      [{ newPasswordConfirmation: 'Other456!' }, 'New password confirmation does not match'],
      [{ newPassword: 'short', newPasswordConfirmation: 'short' }, expect.stringMatching(/^Password validation failed: /)],
      [{ currentPassword: 'wrong' }, 'Current password is incorrect']
    ])('changes nothing with %j', async (mistake, statusMessage) => {
      const thisSession = await login(user)
      const otherSession = await login(user)

      await expect(changeOwnPassword(makeEvent(thisSession), user, { ...change, ...mistake }, options))
        .rejects.toMatchObject({ statusCode: 400, statusMessage })

      expect(await passwordIs(user, OLD_PASSWORD)).toBe(true)
      expect(await isLoggedIn(otherSession)).toBe(true)
    })
  })

  describe('a user resets their password', () => {
    it('ends every session, removes every passkey and accepts the token once', async () => {
      const session = await login(user)
      const token = await issueEmailToken(user.email, 'password_reset', options)

      expect(await resetPassword(token, user.email, NEW_PASSWORD, options)).toBe(true)

      expect(await passwordIs(user, NEW_PASSWORD)).toBe(true)
      expect(await isLoggedIn(session)).toBe(false)
      expect(await passkeyCount(user)).toBe(0)
      expect(await resetPassword(token, user.email, OLD_PASSWORD, options)).toBe(false)
    })

    it('refuses a weak password without using up the token', async () => {
      const token = await issueEmailToken(user.email, 'password_reset', options)

      await expect(resetPassword(token, user.email, 'short', options)).rejects.toMatchObject({ statusCode: 400 })

      expect(await resetPassword(token, user.email, NEW_PASSWORD, options)).toBe(true)
    })

    it('changes nothing with an unknown token', async () => {
      expect(await resetPassword('unknown', user.email, NEW_PASSWORD, options)).toBe(false)
      expect(await passwordIs(user, OLD_PASSWORD)).toBe(true)
    })
  })
})
