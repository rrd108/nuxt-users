import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuthentication } from '../../src/runtime/composables/useAuthentication'
import { useUsers } from '../../src/runtime/composables/useUsers'
import type { User } from '../../src/types'

const { nuxt, mockNavigateTo, mockFetch } = vi.hoisted(() => {
  const state = new Map<string, { value: unknown }>()
  const mockNavigateTo = vi.fn()
  return {
    mockNavigateTo,
    mockFetch: vi.fn(),
    nuxt: {
      state,
      useState: (key: string, init: () => unknown) => {
        if (!state.has(key)) {
          state.set(key, { value: init() })
        }
        return state.get(key)
      },
      useRuntimeConfig: () => ({ public: { nuxtUsers: { apiBasePath: '/api/nuxt-users' } } }),
      navigateTo: mockNavigateTo
    }
  }
})

vi.mock('#imports', () => nuxt)
vi.mock('#app', () => ({ ...nuxt, useFetch: vi.fn(), useRequestHeaders: vi.fn() }))
vi.stubGlobal('$fetch', mockFetch)

const admin = { id: 1, email: 'admin@example.com', name: 'Admin', role: 'admin' } as User
const pagination = { page: 1, limit: 100, total: 1, totalPages: 1, hasNext: false, hasPrev: false }

/** Logs an admin in and loads the user list, as an admin page does */
const loginAndLoadUsers = async () => {
  const auth = useAuthentication()
  const list = useUsers()
  auth.login(admin)
  mockFetch.mockResolvedValueOnce({ users: [admin], pagination })
  await list.fetchUsers()
  return { auth, list }
}

describe('useAuthentication logout', () => {
  beforeEach(() => {
    nuxt.state.clear()
    vi.resetAllMocks()
  })

  it('throws and keeps the user logged in when the server did not end the session', async () => {
    const { auth, list } = await loginAndLoadUsers()
    const failure = new Error('500 Server Error')
    mockFetch.mockRejectedValueOnce(failure)

    await expect(auth.logout()).rejects.toBe(failure)

    expect(auth.isAuthenticated.value).toBe(true)
    expect(auth.user.value).toMatchObject({ id: admin.id })
    expect(list.users.value).toEqual([admin])
    expect(mockNavigateTo).not.toHaveBeenCalled()
  })

  it('clears the user and the user list, then redirects', async () => {
    const { auth, list } = await loginAndLoadUsers()
    mockFetch.mockRejectedValueOnce(new Error('403 Forbidden'))
    await list.removeUser(2)
    mockFetch.mockResolvedValueOnce({ message: 'Logged out successfully' })

    await auth.logout()

    expect(auth.user.value).toBeNull()
    expect(list.users.value).toEqual([])
    expect(list.pagination.value).toBeNull()
    expect(list.error.value).toBeNull()
    expect(mockNavigateTo).toHaveBeenCalledWith('/login')
  })

  it('does not bring the user list back when a request for it answers after the logout', async () => {
    const { auth, list } = await loginAndLoadUsers()
    let answer = (_: unknown) => {}
    mockFetch.mockReturnValueOnce(new Promise((resolve) => {
      answer = resolve
    }))
    const pending = list.fetchUsers()
    mockFetch.mockResolvedValueOnce({ message: 'Logged out successfully' })

    await auth.logout(false)
    answer({ users: [admin], pagination })
    await pending

    expect(list.users.value).toEqual([])
    expect(list.pagination.value).toBeNull()
    expect(list.loading.value).toBe(false)
  })
})
