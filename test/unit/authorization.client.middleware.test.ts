import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { RouteLocationNormalizedGeneric } from 'vue-router'

const mockUseRuntimeConfig = vi.fn()
const mockDefineNuxtRouteMiddleware = vi.fn(middleware => middleware)
const mockNavigateTo = vi.fn()
const mockuseAuthentication = vi.fn()
const mockGetRoutes = vi.fn()

vi.mock('#app', () => ({
  useRuntimeConfig: mockUseRuntimeConfig,
  defineNuxtRouteMiddleware: mockDefineNuxtRouteMiddleware,
  navigateTo: mockNavigateTo,
  useRouter: () => ({ getRoutes: mockGetRoutes })
}))

vi.mock('../../src/runtime/composables/useAuthentication', () => ({
  useAuthentication: mockuseAuthentication
}))

// Import middleware after mocking
const clientAuthMiddleware = await import('../../src/runtime/middleware/authorization.client')

describe('Auth Client Middleware', () => {
  let mockTo: RouteLocationNormalizedGeneric
  let mockFrom: RouteLocationNormalizedGeneric
  let mockOptions: { passwordResetUrl?: string, auth: { whitelist: string[], permissions: Record<string, string[]> } }
  let mockUser: { value: { id?: number, role?: string } | null }

  beforeEach(() => {
    vi.clearAllMocks()

    // Mock runtime config
    mockOptions = {
      auth: {
        whitelist: ['/register'],
        permissions: {
          user: ['/profile', '/api/nuxt-users/me']
        }
      }
    }
    mockUseRuntimeConfig.mockReturnValue({
      public: {
        nuxtUsers: mockOptions
      }
    })

    // Mock route objects: by default the app has pages and the path matches one
    mockGetRoutes.mockReturnValue([{ path: '/some-page' }])
    mockTo = {
      path: '/favicon.ico',
      matched: [{ path: '/some-page' }]
    } as unknown as RouteLocationNormalizedGeneric

    mockFrom = {
      path: '/'
    } as RouteLocationNormalizedGeneric

    // Mock user
    mockUser = {
      value: null
    }

    // Mock isAuthenticated as a computed property
    const mockIsAuthenticated = {
      value: false
    }

    // Mock initializeUser function
    const mockInitializeUser = vi.fn().mockResolvedValue(undefined)

    mockuseAuthentication.mockReturnValue({
      user: mockUser,
      isAuthenticated: mockIsAuthenticated,
      initializeUser: mockInitializeUser
    })

    // Mock defineNuxtRouteMiddleware to return the middleware function
    mockDefineNuxtRouteMiddleware.mockImplementation(middleware => middleware)
  })

  describe('Basic Authentication', () => {
    it('should allow login requests without authentication', async () => {
      mockTo.path = '/login'

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(result).toBeUndefined()
      expect(mockuseAuthentication).not.toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should allow the whitelisted /register route', async () => {
      mockTo.path = '/register'

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(result).toBeUndefined()
      expect(mockuseAuthentication).not.toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should allow a custom password reset page without authentication', async () => {
      // The public runtime config carries passwordResetUrl, so the link in the reset email opens without a session
      mockOptions.passwordResetUrl = '/account/new-password'
      mockTo.path = '/account/new-password'

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(result).toBeUndefined()
      expect(mockuseAuthentication).not.toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should let a signed-in user open the endpoints every user may call', async () => {
      mockTo.path = '/api/nuxt-users/passkeys'
      mockUser.value = { id: 1, role: 'viewer' }
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: vi.fn()
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(result).toBeUndefined()
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should deny access to /profile with no user', async () => {
      mockTo.path = '/profile'

      // Mock user with no id and not authenticated
      mockUser.value = null
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: false },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should deny access to /profile with user without id', async () => {
      mockTo.path = '/profile'

      // Mock user without id and not authenticated
      mockUser.value = { id: undefined }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: false },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should allow access to /profile with proper auth', async () => {
      mockTo.path = '/profile'

      // Mock user with valid id and authenticated
      mockUser.value = { id: 1, role: 'user' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })
  })

  describe('Unknown pages', () => {
    const signIn = (role: string) => {
      mockUser.value = { id: 1, role }
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: vi.fn()
      })
    }

    it('should leave a path that matches no page to the 404 page for an anonymous visitor', async () => {
      mockTo.path = '/no-such-page'
      mockTo.matched = []

      await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should leave a path that matches no page to the 404 page for a user without permission', async () => {
      signIn('user')
      mockTo.path = '/no-such-page'
      mockTo.matched = []

      await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should treat a path matched by a catch-all page as an existing protected page', async () => {
      mockTo.path = '/no-such-page'
      mockTo.matched = [{ path: '/:slug(.*)*' }] as unknown as typeof mockTo.matched

      await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
    })

    it('should still redirect to login in an app without pages, where no path ever matches', async () => {
      mockGetRoutes.mockReturnValue([])
      mockTo.path = '/no-such-page'
      mockTo.matched = []

      await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
    })
  })

  describe('Role Based Authorization', () => {
    beforeEach(() => {
      // Update mock options for role-based tests
      mockOptions = {
        auth: {
          whitelist: ['/register'],
          permissions: {
            admin: ['*'],
            user: ['/profile', '/api/nuxt-users/me'],
            moderator: ['/admin/*', '/api/admin/*', '/moderate/*']
          }
        }
      }
      mockUseRuntimeConfig.mockReturnValue({
        public: {
          nuxtUsers: mockOptions
        }
      })
    })

    it('should allow admin to access any path', async () => {
      mockTo.path = '/admin/dashboard'

      // Mock user with admin role and authenticated
      mockUser.value = { id: 1, role: 'admin' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })

    it('should allow user to access their permitted paths', async () => {
      mockTo.path = '/profile'

      // Mock user with user role and authenticated
      mockUser.value = { id: 2, role: 'user' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })

    it('should deny user access to admin paths', async () => {
      mockTo.path = '/admin/dashboard'

      // Mock user with user role and authenticated
      mockUser.value = { id: 2, role: 'user' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should allow moderator to access admin and moderate paths', async () => {
      mockTo.path = '/admin/users'

      // Mock user with moderator role and authenticated
      mockUser.value = { id: 3, role: 'moderator' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })

    it('should deny moderator access to user-specific paths', async () => {
      mockTo.path = '/profile'

      // Mock user with moderator role and authenticated
      mockUser.value = { id: 3, role: 'moderator' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should deny access when user role is not found in permissions', async () => {
      mockTo.path = '/profile'

      // Mock user with unknown role and authenticated
      mockUser.value = { id: 4, role: 'unknown' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should deny access when no permissions are configured (whitelist approach)', async () => {
      mockTo.path = '/profile'

      // Mock runtime config with no permissions
      mockOptions = {
        auth: {
          whitelist: ['/register'],
          permissions: {}
        }
      }
      mockUseRuntimeConfig.mockReturnValue({
        public: {
          nuxtUsers: mockOptions
        }
      })

      // Mock user with user role and authenticated
      mockUser.value = { id: 1, role: 'user' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })

    it('should handle API routes with role-based permissions', async () => {
      mockTo.path = '/api/admin/users'

      // Mock user with moderator role and authenticated
      mockUser.value = { id: 3, role: 'moderator' }
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })

    it('should deny access when user is null', async () => {
      mockTo.path = '/profile'

      // Mock user as null but authenticated
      mockUser.value = null
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockuseAuthentication.mockReturnValue({
        user: mockUser,
        isAuthenticated: { value: true },
        initializeUser: mockInitializeUser
      })

      const result = await clientAuthMiddleware.default(mockTo, mockFrom)

      expect(mockuseAuthentication).toHaveBeenCalled()
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
      expect(result).toBeUndefined()
    })
  })
})
