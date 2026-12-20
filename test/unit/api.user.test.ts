import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { ModuleOptions, UserWithoutPassword } from '../../src/types'
import type { H3Event } from 'h3'
import { defaultOptions } from '../../src/module'

// Mock h3 functions
vi.mock('h3', () => ({
  defineEventHandler: vi.fn(handler => handler),
  readBody: vi.fn(),
  createError: vi.fn()
}))

vi.mock('#imports', () => ({
  useRuntimeConfig: vi.fn()
}))

vi.mock('../../src/runtime/server/utils/user', () => ({
  createUser: vi.fn(),
  findUserById: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
  USER_EMAIL_ALREADY_EXISTS_MESSAGE: 'A user with this email already exists'
}))

vi.mock('../../src/runtime/server/services/email-change', () => ({
  notifyEmailChanged: vi.fn()
}))

// Import the api endpoints after mocking
const userCreateApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/index.post')
const userReadApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/[id].get')
const userUpdateApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/[id].patch')
const userDeleteApiEndpoint = await import('../../src/runtime/server/api/nuxt-users/[id].delete')

describe('User API Routes', () => {
  let testOptions: ModuleOptions
  let regularUser: UserWithoutPassword
  let mockEvent: H3Event
  let mockReadBody: ReturnType<typeof vi.fn>
  let mockCreateError: ReturnType<typeof vi.fn>
  let mockUseRuntimeConfig: ReturnType<typeof vi.fn>
  let mockCreateUser: ReturnType<typeof vi.fn>
  let mockFindUserById: ReturnType<typeof vi.fn>
  let mockUpdateUser: ReturnType<typeof vi.fn>
  let mockDeleteUser: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    vi.clearAllMocks()

    const h3 = await import('h3')
    const imports = await import('#imports')
    const utilsUser = await import('../../src/runtime/server/utils/user')

    mockReadBody = h3.readBody as ReturnType<typeof vi.fn>
    mockCreateError = h3.createError as ReturnType<typeof vi.fn>
    mockUseRuntimeConfig = imports.useRuntimeConfig as ReturnType<typeof vi.fn>
    mockCreateUser = utilsUser.createUser as ReturnType<typeof vi.fn>
    mockFindUserById = utilsUser.findUserById as ReturnType<typeof vi.fn>
    mockUpdateUser = utilsUser.updateUser as ReturnType<typeof vi.fn>
    mockDeleteUser = utilsUser.deleteUser as ReturnType<typeof vi.fn>

    testOptions = defaultOptions
    mockUseRuntimeConfig.mockReturnValue({ nuxtUsers: testOptions })

    regularUser = { id: 2, email: 'user@example.com', name: 'User', role: 'user', created_at: '', updated_at: '', active: true }

    mockEvent = { path: '', context: { params: {} } } as H3Event
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('POST /api/nuxt-users', () => {
    beforeEach(() => {
      // @ts-expect-error - mockEvent is a mock object
      mockEvent.path = '/api/nuxt-users'
    })

    it('should create a user successfully', async () => {
      const newUser = { email: 'new@example.com', name: 'New User', password: 'password123' }
      mockReadBody.mockResolvedValue(newUser)
      mockCreateUser.mockResolvedValue({ id: 3, ...newUser, role: 'user', created_at: '', updated_at: '' })

      const response = await userCreateApiEndpoint.default(mockEvent)

      expect(mockReadBody).toHaveBeenCalledWith(mockEvent)
      expect(mockCreateUser).toHaveBeenCalledWith(newUser, testOptions)
      expect(response.user.email).toBe(newUser.email)
    })

    it('should return 400 for missing required fields', async () => {
      const invalidUser = { email: 'new@example.com' } // missing name and password
      mockReadBody.mockResolvedValue(invalidUser)
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userCreateApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 400,
        statusMessage: 'Missing required fields: email, name, password'
      })
    })

    it('should return 409 when email is already taken', async () => {
      const newUser = { email: 'existing@example.com', name: 'User', password: 'password123' }
      mockReadBody.mockResolvedValue(newUser)
      mockCreateUser.mockRejectedValue(new Error('A user with this email already exists'))
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userCreateApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 409,
        statusMessage: 'A user with this email already exists'
      })
    })
  })

  describe('GET /api/nuxt-users/:id', () => {
    beforeEach(() => {
      // @ts-expect-error - mockEvent is a mock object
      mockEvent.path = '/api/nuxt-users/2'
      mockEvent.context.params = { id: '2' }
    })

    it('should return user by ID', async () => {
      mockFindUserById.mockResolvedValue(regularUser)

      const response = await userReadApiEndpoint.default(mockEvent)

      expect(mockFindUserById).toHaveBeenCalledWith(2, testOptions)
      expect(response.user.id).toBe(2)
    })

    it('should return 400 for invalid user ID', async () => {
      mockEvent.context.params = { id: 'invalid' }
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userReadApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 400,
        statusMessage: 'Invalid user ID'
      })
    })

    it('should return 404 when user not found', async () => {
      // Mock findUserById to return null (user not found)
      mockFindUserById.mockResolvedValue(null)

      await expect(userReadApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 404,
        statusMessage: 'User not found'
      })

      // Verify the mock was called correctly
      expect(mockFindUserById).toHaveBeenCalledWith(2, testOptions)
    })
  })

  describe('PATCH /api/nuxt-users/:id', () => {
    beforeEach(() => {
      // @ts-expect-error - mockEvent is a mock object
      mockEvent.path = '/api/nuxt-users/2'
      mockEvent.context.params = { id: '2' }
      mockFindUserById.mockResolvedValue(regularUser)
    })

    it('should update user successfully', async () => {
      const updates = { name: 'Updated Name' }
      mockReadBody.mockResolvedValue(updates)
      mockUpdateUser.mockResolvedValue({ ...regularUser, ...updates })

      const response = await userUpdateApiEndpoint.default(mockEvent)

      expect(mockReadBody).toHaveBeenCalledWith(mockEvent)
      expect(mockUpdateUser).toHaveBeenCalledWith(2, updates, testOptions)
      expect(response.user.name).toBe('Updated Name')
    })

    it('notifies the previous address when an admin changes the email', async () => {
      const { notifyEmailChanged } = await import('../../src/runtime/server/services/email-change')
      const { findUserById } = await import('../../src/runtime/server/utils/user')
      vi.mocked(findUserById).mockResolvedValue({ ...regularUser, email: 'old@example.com' } as never)
      mockReadBody.mockResolvedValue({ email: 'new@example.com' })
      mockUpdateUser.mockResolvedValue({ ...regularUser, email: 'new@example.com' })

      await userUpdateApiEndpoint.default(mockEvent)

      expect(notifyEmailChanged).toHaveBeenCalledWith('old@example.com', 'new@example.com', testOptions)
    })

    it('should return 400 for invalid user ID', async () => {
      mockEvent.context.params = { id: 'invalid' }
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userUpdateApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 400,
        statusMessage: 'Invalid user ID'
      })
    })

    it('should not let the authenticated user change their own active status', async () => {
      mockEvent.context.nuxtUsers = { user: regularUser }
      mockReadBody.mockResolvedValue({ active: false })
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userUpdateApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 403,
        statusMessage: 'You cannot change your own active status.'
      })
      expect(mockUpdateUser).not.toHaveBeenCalled()
    })
  })

  describe('auth.roleManagers', () => {
    const manager = { ...regularUser, id: 5, role: 'manager' }
    const admin = { ...regularUser, id: 1, role: 'admin' }
    const throwingCreateError = () => mockCreateError.mockImplementation((e) => {
      throw e
    })

    beforeEach(() => {
      throwingCreateError()
      mockEvent.context.params = { id: '2' }
    })

    it('refuses a role change from a role that is not a role manager, including its own', async () => {
      mockEvent.context.nuxtUsers = { user: manager }
      mockFindUserById.mockResolvedValue(manager)
      mockEvent.context.params = { id: '5' }
      mockReadBody.mockResolvedValue({ role: 'admin' })

      await expect(userUpdateApiEndpoint.default(mockEvent)).rejects.toMatchObject({ statusCode: 403 })
      expect(mockUpdateUser).not.toHaveBeenCalled()
    })

    it('lets a non-manager edit other fields, and send the unchanged role', async () => {
      mockEvent.context.nuxtUsers = { user: manager }
      mockFindUserById.mockResolvedValue(regularUser)
      mockReadBody.mockResolvedValue({ name: 'Renamed', role: 'user' })
      mockUpdateUser.mockResolvedValue({ ...regularUser, name: 'Renamed' })

      await expect(userUpdateApiEndpoint.default(mockEvent)).resolves.toMatchObject({ user: { name: 'Renamed' } })
    })

    it('refuses edits and deletes of a role manager by a non-manager', async () => {
      mockEvent.context.nuxtUsers = { user: manager }
      mockFindUserById.mockResolvedValue(admin)
      mockReadBody.mockResolvedValue({ email: 'taken@example.com' })

      await expect(userUpdateApiEndpoint.default(mockEvent)).rejects.toMatchObject({ statusCode: 403 })
      await expect(userDeleteApiEndpoint.default(mockEvent)).rejects.toMatchObject({ statusCode: 403 })
      expect(mockUpdateUser).not.toHaveBeenCalled()
      expect(mockDeleteUser).not.toHaveBeenCalled()
    })

    it('lets an admin (the default role manager) change roles', async () => {
      mockEvent.context.nuxtUsers = { user: admin }
      mockFindUserById.mockResolvedValue(regularUser)
      mockReadBody.mockResolvedValue({ role: 'admin' })
      mockUpdateUser.mockResolvedValue({ ...regularUser, role: 'admin' })

      await expect(userUpdateApiEndpoint.default(mockEvent)).resolves.toMatchObject({ user: { role: 'admin' } })
    })

    it('follows a configured list instead of the default', async () => {
      mockUseRuntimeConfig.mockReturnValue({ nuxtUsers: { ...testOptions, auth: { ...testOptions.auth, roleManagers: ['manager'] } } })
      mockEvent.context.nuxtUsers = { user: manager }
      mockFindUserById.mockResolvedValue(regularUser)
      mockReadBody.mockResolvedValue({ role: 'manager' })
      mockUpdateUser.mockResolvedValue({ ...regularUser, role: 'manager' })

      await expect(userUpdateApiEndpoint.default(mockEvent)).resolves.toBeDefined()

      mockEvent.context.nuxtUsers = { user: admin }
      await expect(userUpdateApiEndpoint.default(mockEvent)).rejects.toMatchObject({ statusCode: 403 })
    })

    it('lets a non-manager create users only with the default role', async () => {
      mockEvent.context.nuxtUsers = { user: manager }
      mockReadBody.mockResolvedValue({ email: 'n@example.com', name: 'New', password: 'Password123!', role: 'admin' })
      await expect(userCreateApiEndpoint.default(mockEvent)).rejects.toMatchObject({ statusCode: 403 })
      expect(mockCreateUser).not.toHaveBeenCalled()

      mockReadBody.mockResolvedValue({ email: 'n@example.com', name: 'New', password: 'Password123!', role: 'user' })
      mockCreateUser.mockResolvedValue({ ...regularUser, id: 9 })
      await expect(userCreateApiEndpoint.default(mockEvent)).resolves.toBeDefined()
    })
  })

  describe('DELETE /api/nuxt-users/:id', () => {
    beforeEach(() => {
      // @ts-expect-error - mockEvent is a mock object
      mockEvent.path = '/api/nuxt-users/2'
      mockEvent.context.params = { id: '2' }
    })

    it('should delete user successfully', async () => {
      mockDeleteUser.mockResolvedValue(undefined)

      const response = await userDeleteApiEndpoint.default(mockEvent)

      expect(mockDeleteUser).toHaveBeenCalledWith(2, testOptions)
      expect(response.success).toBe(true)
    })

    it('should return 400 for invalid user ID', async () => {
      mockEvent.context.params = { id: 'invalid' }
      mockCreateError.mockImplementation((e) => {
        throw e
      })

      await expect(userDeleteApiEndpoint.default(mockEvent)).rejects.toEqual({
        statusCode: 400,
        statusMessage: 'Invalid user ID'
      })
    })
  })
})
