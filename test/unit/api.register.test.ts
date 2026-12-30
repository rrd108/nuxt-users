import { describe, it, expect, beforeEach } from 'vitest'
import { setup, $fetch } from '@nuxt/test-utils'
import { createUsersTable } from '../../src/runtime/server/utils/create-users-table'
import { createPasswordResetTokensTable } from '../../src/runtime/server/utils/create-password-reset-tokens-table'
import { addActiveToUsers } from '../../src/runtime/server/utils/add-active-to-users'
import type { ModuleOptions } from '../../src/types'
import { defaultOptions } from '../../src/module'

async function setupDatabaseTables() {
  // Use the default options which match the playground configuration
  // The playground uses SQLite with path './data/users.sqlite3' by default
  const options: ModuleOptions = {
    ...defaultOptions,
    connector: {
      name: 'sqlite',
      options: {
        path: './data/users.sqlite3'
      }
    }
  }

  // Create all required tables
  await createUsersTable(options)
  await addActiveToUsers(options)
  await createPasswordResetTokensTable(options)
}

describe('API: Registration', async () => {
  await setup({
    rootDir: './playground',
    // The test server runs a production build, where siteUrl is required for email links
    nuxtConfig: { nuxtUsers: { siteUrl: 'http://localhost:3000' } }
  })

  beforeEach(async () => {
    // Set up database tables before each test
    await setupDatabaseTables()
  })

  it('should register a new user successfully', async () => {
    // Registration should succeed even if email sending fails
    // The user account is created and email failure is handled gracefully
    const uniqueEmail = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@example.com`
    const response = await $fetch('/api/nuxt-users/register', {
      method: 'POST',
      body: {
        email: uniqueEmail,
        name: 'Test User',
        password: 'testpass123'
      }
    })

    expect(response.user).toBeDefined()
    expect(response.user?.email).toBe(uniqueEmail)
    expect(response.user?.name).toBe('Test User')
    expect(response.message).toContain('Please check your email')
  })

  it('says that an email is already registered when auth.hideExistingEmails is off', async () => {
    const body = {
      email: `test-${Date.now()}-${Math.random().toString(36).slice(2, 11)}@example.com`,
      name: 'Test User',
      password: 'testpass123'
    }
    await $fetch('/api/nuxt-users/register', { method: 'POST', body })

    await expect($fetch('/api/nuxt-users/register', { method: 'POST', body })).rejects.toMatchObject({
      statusCode: 400,
      statusMessage: 'A user with this email already exists'
    })
  })

  it('should reject registration with invalid email', async () => {
    await expect($fetch('/api/nuxt-users/register', {
      method: 'POST',
      body: {
        email: 'invalid-email',
        name: 'Test User',
        password: 'testpass123'
      }
    })).rejects.toThrow()
  })

  it.each([
    [{ name: 'Win at https://evil.example' }, 'name_invalid'],
    [{ name: 'John\nDoe' }, 'name_invalid'],
    [{ name: 'a'.repeat(101) }, 'name_too_long'],
    [{ email: 'Foo<victim@example.com>' }, 'email_invalid']
  ])('refuses %j, which would end up in the confirmation mail', async (input, reason) => {
    await expect($fetch('/api/nuxt-users/register', {
      method: 'POST',
      body: { email: 'refused@example.com', name: 'Test User', password: 'testpass123', ...input }
    })).rejects.toMatchObject({ statusCode: 400, data: { data: { reason } } })
  })

  it('should reject registration with missing fields', async () => {
    const uniqueEmail = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@example.com`
    await expect($fetch('/api/nuxt-users/register', {
      method: 'POST',
      body: {
        email: uniqueEmail
        // Missing name and password
      }
    })).rejects.toThrow()
  })

  it('should ignore role property on registration and always assign user role', async () => {
    const uniqueEmail = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@example.com`
    const response = await $fetch('/api/nuxt-users/register', {
      method: 'POST',
      body: {
        email: uniqueEmail,
        name: 'Test User',
        password: 'testpass123',
        role: 'superuser'
      }
    })

    expect(response.user).toBeDefined()
    expect(response.user?.role).toBe('user')
  })

  it('only leads to the password step on GET, and refuses an invalid token on POST', async () => {
    const uniqueEmail = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@example.com`

    // Opening the link confirms nothing: it ends on the confirmation page
    const page = await $fetch('/api/nuxt-users/confirm-email', {
      query: { token: 'invalid-token', email: uniqueEmail }
    })
    expect(typeof page).toBe('string')
    expect(page).toContain('html')

    // Confirming needs a POST with the token and the password
    await expect($fetch('/api/nuxt-users/confirm-email', {
      method: 'POST',
      body: { token: 'invalid-token', email: uniqueEmail, password: 'whatever123' }
    })).rejects.toMatchObject({ statusCode: 400 })
    await expect($fetch('/api/nuxt-users/confirm-email', {
      method: 'POST',
      body: { token: 'invalid-token', email: uniqueEmail }
    })).rejects.toMatchObject({ statusCode: 400 })
  })

  it('should handle email confirmation with missing parameters', async () => {
    // Test parameter validation - should redirect to error page
    const response = await $fetch('/api/nuxt-users/confirm-email', {
      query: {
        // Missing both token and email
      }
    })

    // Should get the confirmation page in its error state
    expect(typeof response).toBe('string')
    expect(response).toContain('The confirmation link is invalid or has expired.')
  })

  describe('confirmation page', () => {
    // Without the scripts: the Nuxt payload holds the requested URL, which is not shown
    const renderedPage = async (query: Record<string, string>) =>
      (await $fetch<string>('/email-confirmation', { query })).replace(/<script[\s\S]*?<\/script>/g, '')

    it.each([
      ['success', 'Your email has been confirmed and your account is now active.'],
      ['error', 'The confirmation link is invalid or has expired.'],
      ['Call-555-now', 'The confirmation link is invalid or has expired.']
    ])('shows only its own message for status=%s', async (status, ownMessage) => {
      const page = await renderedPage({ status, message: 'Your account is locked, call 555-1234' })

      expect(page).toContain(ownMessage)
      expect(page).not.toContain('account is locked')
      expect(page).not.toContain('Call-555-now')
    })
  })
})
