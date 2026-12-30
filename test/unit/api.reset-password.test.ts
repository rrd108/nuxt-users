import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createError, type H3Event } from 'h3'
import { defaultOptions } from '../../src/module'

// The reset itself is tested against a real database in test/user-changes.test.ts
vi.mock('h3', async importOriginal => ({
  ...await importOriginal<typeof import('h3')>(),
  readBody: vi.fn()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: vi.fn(() => ({ nuxtUsers: defaultOptions }))
}))

vi.mock('../../src/runtime/server/services/user-changes', () => ({
  resetPassword: vi.fn()
}))

const { default: resetEndpoint } = await import('../../src/runtime/server/api/nuxt-users/password/reset.post')
const { resetPassword } = await import('../../src/runtime/server/services/user-changes')
const { readBody } = await import('h3')

const event = { context: {} } as H3Event
const body = {
  token: 'reset-token',
  email: 'test+tag@example.com',
  password: 'VeryComplexPassword123!@#$%^&*()',
  password_confirmation: 'VeryComplexPassword123!@#$%^&*()'
}

describe('Reset Password API Route', () => {
  let logged: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(readBody).mockResolvedValue(body)
    vi.mocked(resetPassword).mockResolvedValue(true)
  })

  afterEach(() => {
    logged.mockRestore()
  })

  it('resets the password with the token, email and password of the request', async () => {
    const response = await resetEndpoint(event)

    expect(resetPassword).toHaveBeenCalledWith('reset-token', 'test+tag@example.com', 'VeryComplexPassword123!@#$%^&*()', defaultOptions)
    expect(response?.message).toBe('Password has been reset successfully. You can now log in with your new password.')
  })

  it.each([
    [{ email: undefined }, 'Email is required.'],
    [{ email: 123 }, 'Email is required.'],
    [{ password: undefined }, 'Password is required.'],
    [{ password: 123 }, 'Password is required.'],
    [{ password_confirmation: 'Different123!' }, 'Passwords do not match.']
  ])('answers 400 with %j', async (mistake, statusMessage) => {
    vi.mocked(readBody).mockResolvedValue({ ...body, ...mistake })

    await expect(resetEndpoint(event)).rejects.toMatchObject({ statusCode: 400, statusMessage })
    expect(resetPassword).not.toHaveBeenCalled()
  })

  it('answers 400 when the token is not valid', async () => {
    vi.mocked(resetPassword).mockResolvedValue(false)

    await expect(resetEndpoint(event)).rejects.toMatchObject({
      statusCode: 400,
      statusMessage: 'Invalid or expired token, or email mismatch. Please request a new password reset link.'
    })
  })

  it('passes a refused password on to the client', async () => {
    const statusMessage = 'Password validation failed: passwordStrength.errors.minLength|8'
    vi.mocked(resetPassword).mockRejectedValue(createError({ statusCode: 400, statusMessage }))

    await expect(resetEndpoint(event)).rejects.toMatchObject({ statusCode: 400, statusMessage })
  })

  it.each([new Error('Database connection failed'), 'Some string error'])('answers 500 without the details of %s', async (error) => {
    vi.mocked(resetPassword).mockRejectedValue(error)

    await expect(resetEndpoint(event)).rejects.toMatchObject({ statusCode: 500, statusMessage: 'An internal server error occurred.' })
  })
})
