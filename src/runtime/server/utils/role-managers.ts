import { createError } from 'h3'
import type { ModuleOptions } from 'nuxt-users/utils'

const DEFAULT_ROLE_MANAGERS = ['admin']
const DEFAULT_ROLE = 'user'

/** Whether a role may set or change users' roles, and edit or delete other role managers (`auth.roleManagers`) */
export const isRoleManager = (role: string | undefined, options: ModuleOptions): boolean =>
  Boolean(role) && (options.auth.roleManagers ?? DEFAULT_ROLE_MANAGERS).includes(role!)

/**
 * Refuses a user management request that only a role manager may make:
 * - giving a role (other than the default `user` when creating a user) or changing one,
 * - editing or deleting a user who is a role manager.
 * Without this, any role allowed to PATCH users could make itself an admin, or take an admin account over.
 */
export const assertMayManageUser = (
  caller: { role?: string } | undefined,
  options: ModuleOptions,
  change: { target?: { role: string }, newRole?: unknown }
): void => {
  if (isRoleManager(caller?.role, options)) {
    return
  }
  const { target, newRole } = change
  const changesRole = newRole !== undefined && (target ? newRole !== target.role : newRole !== DEFAULT_ROLE)
  if (changesRole) {
    throw createError({ statusCode: 403, statusMessage: 'Only a role listed in auth.roleManagers may assign roles' })
  }
  if (target && isRoleManager(target.role, options)) {
    throw createError({ statusCode: 403, statusMessage: 'Only a role listed in auth.roleManagers may change or delete this user' })
  }
}
