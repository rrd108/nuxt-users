import { useState } from '#imports'
import type { User } from '../../types'

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

/** The user list that `useUsers` shares between components, and that a logout has to clear */
export const useUsersState = () => {
  const users = useState<User[]>('users', () => [])
  const pagination = useState<Pagination | null>('users-pagination', () => null)
  const loading = useState<boolean>('users-loading', () => false)
  const error = useState<string | null>('users-error', () => null)
  // Counts the clears, so a request that was sent before one can tell that its answer is no longer wanted
  const clears = useState<number>('users-clears', () => 0)

  const clear = () => {
    clears.value++
    users.value = []
    pagination.value = null
    loading.value = false
    error.value = null
  }

  return { users, pagination, loading, error, clears, clear }
}
