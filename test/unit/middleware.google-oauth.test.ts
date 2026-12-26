import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { ModuleOptions } from '../../src/types'
import { defaultOptions } from '../../src/module'

/**
 * Tests for Client-side Middleware OAuth Flow
 *
 * Tests the critical client-side authentication flow after OAuth redirect:
 * 1. Detection of oauth_success query parameter
 * 2. User fetching via SSR (useFetch)
 * 3. Client state population
 * 4. Navigation decisions
 */

// Mock dependencies
vi.mock('#app', () => ({
  defineNuxtRouteMiddleware: vi.fn(handler => handler),
  navigateTo: vi.fn(),
  useRuntimeConfig: vi.fn(),
  useFetch: vi.fn()
}))

vi.mock('../../src/runtime/composables/useAuthentication', () => ({
  useAuthentication: vi.fn()
}))

const authorizationMiddleware = await import('../../src/runtime/middleware/authorization.client')

describe('Google OAuth Client Middleware', () => {
  let mockNavigateTo: ReturnType<typeof vi.fn>
  let mockUseRuntimeConfig: ReturnType<typeof vi.fn>
  let mockUseAuthentication: ReturnType<typeof vi.fn>
  let testOptions: ModuleOptions

  beforeEach(async () => {
    vi.clearAllMocks()

    const app = await import('#app')
    const auth = await import('../../src/runtime/composables/useAuthentication')

    mockNavigateTo = app.navigateTo as ReturnType<typeof vi.fn>
    mockUseRuntimeConfig = app.useRuntimeConfig as ReturnType<typeof vi.fn>
    mockUseAuthentication = auth.useAuthentication as ReturnType<typeof vi.fn>

    testOptions = {
      ...defaultOptions,
      auth: {
        ...defaultOptions.auth,
        // Real access rules: users may open the home page, admins anything
        whitelist: ['/public-page'],
        permissions: { admin: ['*'], user: ['/'] },
        google: {
          clientId: 'test',
          clientSecret: 'test',
          allowAutoRegistration: false
        }
      }
    }

    mockUseRuntimeConfig.mockReturnValue({
      public: { nuxtUsers: testOptions }
    })
  })

  describe('OAuth Success Flow', () => {
    it('should fetch user via SSR when oauth_success=true and user not authenticated', async () => {
      const mockFetchUser = vi.fn().mockResolvedValue(undefined)

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: false },
        user: { value: null },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      // Should call fetchUser with SSR enabled
      expect(mockFetchUser).toHaveBeenCalledWith(true)
    })

    it('should allow access after successful user fetch', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      }

      // Create reactive-like values that change after fetch
      const isAuthenticatedRef = { value: false }
      const userRef = { value: null as unknown }

      const mockFetchUser = vi.fn().mockImplementation(async () => {
        // Simulate successful fetch - update refs
        isAuthenticatedRef.value = true
        userRef.value = mockUser
      })

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: isAuthenticatedRef,
        user: userRef,
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      expect(mockFetchUser).toHaveBeenCalledWith(true)
      // After fetch, should NOT redirect to login
      expect(mockNavigateTo).not.toHaveBeenCalledWith('/login')
    })

    it('should handle fetch user failure gracefully', async () => {
      const mockFetchUser = vi.fn().mockRejectedValue(new Error('Network error'))

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: false },
        user: { value: null },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      expect(mockFetchUser).toHaveBeenCalledWith(true)
      // After failed fetch, should redirect to login
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
    })

    it('should not fetch user if already authenticated', async () => {
      const mockFetchUser = vi.fn()
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      }

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: true },
        user: { value: mockUser },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      // Should not fetch user if already authenticated
      expect(mockFetchUser).not.toHaveBeenCalled()
    })
  })

  describe('OAuth Success Without Query Parameter', () => {
    it('should not fetch user when oauth_success is not present', async () => {
      const mockFetchUser = vi.fn()

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: false },
        user: { value: null },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: {}
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      // Should NOT fetch user without oauth_success flag
      expect(mockFetchUser).not.toHaveBeenCalled()
      // Should redirect to login
      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
    })
  })

  describe('SSR vs Client-side Fetch', () => {
    it('should use SSR fetch (useFetch) for OAuth callback', async () => {
      const mockFetchUser = vi.fn().mockResolvedValue(undefined)

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: false },
        user: { value: null },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/',
        matched: [{ path: '/' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      // Should call with true to enable SSR (critical for httpOnly cookies)
      expect(mockFetchUser).toHaveBeenCalledWith(true)
      expect(mockFetchUser).toHaveBeenCalledTimes(1)
    })
  })

  describe('Protected Routes After OAuth', () => {
    it('should allow access to protected routes after OAuth authentication', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'admin'
      }

      const mockFetchUser = vi.fn()

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: true },
        user: { value: mockUser },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/dashboard',
        matched: [{ path: '/dashboard' }],
        query: {}
      }

      const from = { path: '/login' }
      const result = await authorizationMiddleware.default(to as never, from as never)

      expect(result).toBeUndefined() // Middleware allows passage
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })

    it('should block access to protected routes without permission after OAuth', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'user'
      }

      const mockFetchUser = vi.fn()

      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: true },
        user: { value: mockUser },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/admin',
        matched: [{ path: '/admin' }],
        query: {}
      }

      const from = { path: '/login' }
      await authorizationMiddleware.default(to as never, from as never)

      expect(mockNavigateTo).toHaveBeenCalledWith('/login')
    })
  })

  describe('Whitelisted Paths', () => {
    it('should allow access to whitelisted paths even during OAuth flow', async () => {
      const mockFetchUser = vi.fn()
      const mockInitializeUser = vi.fn().mockResolvedValue(undefined)
      mockUseAuthentication.mockReturnValue({
        isAuthenticated: { value: false },
        user: { value: null },
        fetchUser: mockFetchUser,
        initializeUser: mockInitializeUser
      })

      const to = {
        path: '/public-page',
        matched: [{ path: '/public-page' }],
        query: { oauth_success: 'true' }
      }

      const from = { path: '/login' }
      const result = await authorizationMiddleware.default(to as never, from as never)

      // Should not fetch user or redirect
      expect(mockFetchUser).not.toHaveBeenCalled()
      expect(mockNavigateTo).not.toHaveBeenCalled()
      expect(result).toBeUndefined()
    })
  })
})
