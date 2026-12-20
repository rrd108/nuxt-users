type AuthLists = {
  whitelist?: string[]
  protectedServerPrefixes?: string[]
  roleManagers?: string[]
  permissions?: Record<string, unknown[]>
}

const show = (list: unknown[]) => JSON.stringify(list)

/**
 * The security lists that both `runtimeConfig.nuxtUsers` and the module options set. Lists are added
 * together, not replaced, so an operator who expects one source to override the other gets a wider list
 * than intended: say so at startup.
 */
export const describeMergedAuthLists = (runtimeAuth: AuthLists | undefined, moduleAuth: AuthLists | undefined): string[] => {
  if (!runtimeAuth || !moduleAuth) {
    return []
  }
  const messages: string[] = []
  for (const key of ['whitelist', 'protectedServerPrefixes', 'roleManagers'] as const) {
    const fromRuntime = runtimeAuth[key]
    const fromModule = moduleAuth[key]
    if (fromRuntime?.length && fromModule?.length) {
      messages.push(`auth.${key} is set in both runtimeConfig.nuxtUsers ${show(fromRuntime)} and the module options ${show(fromModule)}: both lists apply`)
    }
  }
  for (const role of Object.keys(runtimeAuth.permissions || {})) {
    const fromRuntime = runtimeAuth.permissions![role]
    const fromModule = moduleAuth.permissions?.[role]
    if (fromRuntime?.length && fromModule?.length) {
      messages.push(`auth.permissions.${role} is set in both runtimeConfig.nuxtUsers ${show(fromRuntime)} and the module options ${show(fromModule)}: both lists apply`)
    }
  }
  return messages
}
