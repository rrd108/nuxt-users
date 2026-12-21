import { defineNuxtModule, createResolver, addServerHandler, addComponentsDir, addPlugin, addImportsDir, addRouteMiddleware, addServerImportsDir, addServerScanDir, addServerPlugin } from '@nuxt/kit'
import { defu } from 'defu'
import type { ModuleOptions, RuntimeModuleOptions, NuxtUsersMigratedContext } from './types'
import { defaultOptions } from './default-options'
import { computeAuthWhitelist } from './auth-whitelist'
import { describeMergedAuthLists } from './config-list-merge'
import { configureTokenCleanup, resolveCleanupSchedule } from './token-cleanup-task'

export { defaultOptions } from './default-options'

export default defineNuxtModule<RuntimeModuleOptions>({
  meta: {
    name: 'nuxt-users',
    configKey: 'nuxtUsers',
    compatibility: {
      nuxt: '>=3.0.0'
    }
  },
  // Default configuration options of the Nuxt module
  defaults: defaultOptions,

  async setup(options: RuntimeModuleOptions, nuxt) {
    const resolver = createResolver(import.meta.url)

    // Add runtime config (server-side)
    // Priority: runtimeConfig (strongest) > top-level app config > default options (weakest)
    // Exclude connector from defaults to prevent mixing MySQL/PostgreSQL with SQLite settings
    const { connector: _defaultConnector, ...defaultsWithoutConnector } = defaultOptions
    const runtimeConfigOptions = defu(nuxt.options.runtimeConfig.nuxtUsers || {}, options, defaultsWithoutConnector) as ModuleOptions

    // Read before runtimeConfig.nuxtUsers is overwritten with the merged options below
    const cleanupSchedule = resolveCleanupSchedule(
      runtimeConfigOptions.tokenCleanupSchedule,
      nuxt.options.runtimeConfig.nuxtUsers as unknown as ModuleOptions | undefined,
      (nuxt.options as unknown as { nuxtUsers?: ModuleOptions }).nuxtUsers
    )

    // defu adds lists together: warn when both sources set a security list, so nobody relies on one replacing the other
    for (const message of describeMergedAuthLists(
      (nuxt.options.runtimeConfig.nuxtUsers as unknown as ModuleOptions | undefined)?.auth,
      (options as unknown as ModuleOptions).auth
    )) {
      console.warn(`[Nuxt Users] ${message}`)
    }

    // Ensure locale defaults are set (defu should handle this, but ensure it's present)
    if (!runtimeConfigOptions.locale) {
      runtimeConfigOptions.locale = defaultOptions.locale!
    }

    // Use the configured connector or fallback to default (don't merge connector options)
    const configuredConnector = (nuxt.options.runtimeConfig.nuxtUsers as unknown as ModuleOptions)?.connector || options.connector
    runtimeConfigOptions.connector = configuredConnector || defaultOptions.connector

    // Ensure allowCustomRoles is always set after merge
    runtimeConfigOptions.auth.allowCustomRoles
      = runtimeConfigOptions.auth.allowCustomRoles ?? defaultOptions.auth.allowCustomRoles

    nuxt.options.runtimeConfig.nuxtUsers = {
      ...runtimeConfigOptions,
      auth: {
        tokenExpiration: runtimeConfigOptions.auth.tokenExpiration,
        rememberMeExpiration: runtimeConfigOptions.auth.rememberMeExpiration,
        permissions: runtimeConfigOptions.auth.permissions,
        allowCustomRoles: runtimeConfigOptions.auth.allowCustomRoles,
        hideExistingEmails: runtimeConfigOptions.auth.hideExistingEmails ?? false,
        protectedServerPrefixes: runtimeConfigOptions.auth.protectedServerPrefixes || [],
        ...(runtimeConfigOptions.auth.roleManagers && { roleManagers: runtimeConfigOptions.auth.roleManagers }),
        ...(runtimeConfigOptions.auth.google && { google: runtimeConfigOptions.auth.google }),
        ...(runtimeConfigOptions.auth.passkey && { passkey: runtimeConfigOptions.auth.passkey }),
        whitelist: computeAuthWhitelist({
          whitelist: [...(defaultOptions.auth?.whitelist || []), ...(runtimeConfigOptions.auth?.whitelist || [])],
          apiBasePath: runtimeConfigOptions.apiBasePath || defaultOptions.apiBasePath,
          google: Boolean(runtimeConfigOptions.auth?.google),
          passkey: Boolean(runtimeConfigOptions.auth?.passkey)
        })
      },
    } as unknown as typeof nuxt.options.runtimeConfig.nuxtUsers

    // Add public runtime config for client-side access
    nuxt.options.runtimeConfig.public = nuxt.options.runtimeConfig.public || {}
    nuxt.options.runtimeConfig.public.nuxtUsers = {
      passwordValidation: runtimeConfigOptions.passwordValidation,
      locale: runtimeConfigOptions.locale,
      theme: runtimeConfigOptions.theme,
      // The client route middleware lets a custom password reset page through without a session
      passwordResetUrl: runtimeConfigOptions.passwordResetUrl || defaultOptions.passwordResetUrl,
      auth: {
        // Only a flag: the client needs to know whether to offer passkeys, not the relying party config
        ...(runtimeConfigOptions.auth.passkey && { passkey: {} }),
        whitelist: computeAuthWhitelist({
          whitelist: [...(defaultOptions.auth?.whitelist || []), ...(runtimeConfigOptions.auth?.whitelist || [])],
          apiBasePath: runtimeConfigOptions.apiBasePath || defaultOptions.apiBasePath,
          google: Boolean(runtimeConfigOptions.auth?.google),
          passkey: Boolean(runtimeConfigOptions.auth?.passkey)
        }),
        permissions: runtimeConfigOptions.auth?.permissions || defaultOptions.auth.permissions,
        allowCustomRoles: runtimeConfigOptions.auth.allowCustomRoles,
        protectedServerPrefixes: runtimeConfigOptions.auth.protectedServerPrefixes || []
      },
      apiBasePath: runtimeConfigOptions.apiBasePath || defaultOptions.apiBasePath
    } as unknown as typeof nuxt.options.runtimeConfig.public.nuxtUsers

    // Add early auth initialization plugin (runs before middleware)
    // Name starts with '0' to ensure it runs early in plugin lifecycle
    addPlugin({
      src: resolver.resolve('./runtime/plugin.auth-init'),
      name: '0-auth-init-nuxt-users'
    })

    // Add theme detection plugin (client-side only)
    addPlugin({
      src: resolver.resolve('./runtime/plugin.theme'),
      mode: 'client'
    })

    addPlugin({
      src: resolver.resolve('./runtime/plugin'),
      mode: 'server'
    })

    addImportsDir(resolver.resolve('./runtime/composables'))
    addServerImportsDir(resolver.resolve('./runtime/server/composables'))

    // Register server tasks directory for Nitro to scan
    // This ensures Nitro discovers tasks within the module's runtime server directory
    addServerScanDir(resolver.resolve('./runtime/server/tasks'))

    // Add server middleware for authentication
    addServerHandler({
      middleware: true,
      handler: resolver.resolve('./runtime/server/middleware/authorization.server')
    })

    // Auto-run migrations on server startup
    addServerPlugin(resolver.resolve('./runtime/server/plugins/auto-migrate'))
    addServerPlugin(resolver.resolve('./runtime/server/plugins/validate-mailer-config'))
    addServerPlugin(resolver.resolve('./runtime/server/plugins/validate-passkey-config'))

    addRouteMiddleware({
      name: 'authorization.client',
      path: resolver.resolve('./runtime/middleware/authorization.client'),
      global: true,
    })

    // Register API routes under configurable base path
    const base = runtimeConfigOptions.apiBasePath || defaultOptions.apiBasePath

    // Auth/session
    addServerHandler({
      route: `${base}/session`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/session/index.post')
    })

    addServerHandler({
      route: `${base}/session`,
      method: 'delete',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/session/index.delete')
    })

    // Current user
    addServerHandler({
      route: `${base}/me`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/me.get')
    })

    addServerHandler({
      route: `${base}/me`,
      method: 'patch',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/me.patch')
    })

    // Password
    addServerHandler({
      route: `${base}/password`,
      method: 'patch',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/password/index.patch')
    })

    addServerHandler({
      route: `${base}/password/forgot`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/password/forgot.post')
    })

    addServerHandler({
      route: `${base}/password/reset`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/password/reset.post')
    })

    // Registration
    addServerHandler({
      route: `${base}/register`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/register.post')
    })

    // Email confirmation
    addServerHandler({
      route: `${base}/confirm-email`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/confirm-email.get')
    })
    addServerHandler({
      route: `${base}/confirm-email`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/confirm-email.post')
    })

    // Google OAuth
    addServerHandler({
      route: `${base}/auth/google/redirect`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/auth/google/redirect.get')
    })

    addServerHandler({
      route: `${base}/auth/google/callback`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/auth/google/callback.get')
    })

    // Passkeys (the handlers answer 404 unless auth.passkey is configured)
    const passkeyHandlers = [
      { route: '/passkey/register/options', method: 'post', file: 'passkey/register/options.post' },
      { route: '/passkey/register/verify', method: 'post', file: 'passkey/register/verify.post' },
      { route: '/passkey/login/options', method: 'post', file: 'passkey/login/options.post' },
      { route: '/passkey/login/verify', method: 'post', file: 'passkey/login/verify.post' },
      { route: '/passkeys', method: 'get', file: 'passkeys/index.get' },
      { route: '/passkeys/:id', method: 'delete', file: 'passkeys/[id].delete' },
    ] as const
    for (const { route, method, file } of passkeyHandlers) {
      addServerHandler({
        route: `${base}${route}`,
        method,
        handler: resolver.resolve(`./runtime/server/api/nuxt-users/${file}`)
      })
    }

    // User management
    addServerHandler({
      route: `${base}`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/index.get')
    })

    addServerHandler({
      route: `${base}`,
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/index.post')
    })

    // Inactive users
    addServerHandler({
      route: `${base}/inactive`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/inactive.get')
    })

    addServerHandler({
      route: `${base}/:id`,
      method: 'get',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/[id].get')
    })

    addServerHandler({
      route: `${base}/:id`,
      method: 'patch',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/[id].patch')
    })

    addServerHandler({
      route: `${base}/:id`,
      method: 'delete',
      handler: resolver.resolve('./runtime/server/api/nuxt-users/[id].delete')
    })

    // Register Nitro config
    nuxt.hook('nitro:config', async (nitroConfig) => {
      nitroConfig.experimental = nitroConfig.experimental || {}
      nitroConfig.experimental.database = true
      nitroConfig.experimental.tasks = true

      configureTokenCleanup(nitroConfig, cleanupSchedule, resolver.resolve)
      if (cleanupSchedule) {
        console.log(`[Nuxt Users] 🔄 Token cleanup scheduled: ${cleanupSchedule}`)
      }

      // Automatically exclude nuxt-users API routes from prerendering to prevent build hangs
      nitroConfig.prerender = nitroConfig.prerender || {}
      nitroConfig.prerender.ignore = nitroConfig.prerender.ignore || []

      const apiBasePath = runtimeConfigOptions.apiBasePath || defaultOptions.apiBasePath
      const ignorePattern = `${apiBasePath}/**`

      if (!nitroConfig.prerender.ignore.includes(ignorePattern)) {
        nitroConfig.prerender.ignore.push(ignorePattern)
        console.log(`[Nuxt Users] 🔧 Automatically excluding "${ignorePattern}" from prerendering to prevent build hangs`)
      }

      // NOTE: We no longer configure the database connection here at build time
      // because it prevents runtime environment variables from being used.
      // The database connection is now established at runtime through useDb()
      // which properly reads from useRuntimeConfig()
    })

    // Auto-register all components from the components directory
    addComponentsDir({
      path: resolver.resolve('./runtime/components'),
      pathPrefix: false,
      prefix: '',
      global: true
    })

    nuxt.options.css = nuxt.options.css || []
    nuxt.options.css.push(resolver.resolve('./runtime/assets/nuxt-users.css'))
  },
})
// Export runtime server utils for CLI access
export * from './runtime/server/internal/index'

declare module 'nitropack' {
  interface NitroRuntimeHooks {
    /**
     * Called when the nuxt-users startup migration run finishes (only when `autoMigrate` is enabled).
     * Run app migrations that share the nuxt-users database from here, so the two never overlap.
     */
    'nuxt-users:migrated': (context: NuxtUsersMigratedContext) => void | Promise<void>
  }
}
