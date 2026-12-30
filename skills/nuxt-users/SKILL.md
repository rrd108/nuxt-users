---
name: nuxt-users
description: Configure and use the nuxt-users module for Nuxt. Use when adding authentication, user management, roles, password reset, database setup (SQLite/MySQL/PostgreSQL), or CLI commands (migrate, create-user, list-routes). Covers nuxt.config (nuxtUsers), composables (useAuthentication, useUsers, usePublicPaths, usePasswordValidation, useNuxtUsersLocale), components (NUsersLoginForm, NUsersLogoutLink, etc.), and authorization (whitelist, permissions).
license: MIT
metadata:
  author: rrd108
  version: "1.0"
---

# Nuxt Users skill

## Initial setup

1. **Install the module and peer dependencies**
   ```bash
   npm install nuxt-users
   npm install db0 better-sqlite3 bcrypt nodemailer
   ```
   For MySQL or PostgreSQL, install the corresponding driver (`mysql2` or `pg`) instead of or in addition to `better-sqlite3` as required.

2. **Register the module in `nuxt.config.ts`**
   ```ts
   export default defineNuxtConfig({
     modules: ['nuxt-users']
   })
   ```

3. **Run migrations**
   From the project root (where `nuxt.config.ts` lives):
   ```bash
   npx nuxt-users migrate
   ```

4. **Create at least one user**
   ```bash
   npx nuxt-users create-user -e admin@example.com -n "Admin User" -p password123 -r admin
   ```
   Flags: `-e` email, `-n` name, `-p` password, `-r` role (optional).

5. **Configure permissions**
   ```ts
   export default defineNuxtConfig({
     modules: ['nuxt-users'],
     nuxtUsers: {
       auth: {
         permissions: {
           admin: ['*'],
           user: ['/profile', '/api/nuxt-users/me']
         }
       }
     }
   })
   ```

6. **Use login in a page**
   - Use the `NUsersLoginForm` component and handle `@success` by calling `login(user)` from `useAuthentication()`.
   - Optionally redirect after login (e.g. `navigateTo('/')`).

## Configuration reference (nuxt.config.ts)

All options live under `nuxtUsers` in `nuxt.config.ts`.

| Area | Key | Notes |
|------|-----|--------|
| Database | `connector.name` | `'sqlite' \| 'mysql' \| 'postgresql'` |
| Database | `connector.options` | `path` (SQLite), or `host`, `port`, `user`, `password`, `database` (MySQL/PostgreSQL) |
| API | `apiBasePath` | Default `'/api/nuxt-users'` |
| Tables | `tables.users`, `tables.personalAccessTokens`, `tables.passwordResetTokens`, `tables.passkeys`, `tables.passkeyChallenges`, `tables.migrations` | Custom table names |
| Mailer | `mailer` | Nodemailer config for password reset and confirmation emails. No default SMTP host: without `mailer.host` nothing is sent (links are logged outside production). Set `requireTLS: true` in production when `secure` is `false`, so nothing is sent without TLS |
| URLs | `siteUrl` | Public app URL for links in emails (e.g. `'https://example.com'`). Required in production; the Host header is only trusted in development |
| URLs | `passwordResetUrl`, `emailConfirmationUrl` | Paths for redirects |
| Auth | `auth.whitelist` | Public routes (e.g. `['/register']`); `/login` is always public |
| Auth | `auth.protectedServerPrefixes` | `server/routes` prefixes outside `/api` that the server middleware rejects like API routes (401/403); default `[]`. Other non-API paths are left to the client guard. Never list pages |
| Auth | `auth.tokenExpiration` | Minutes (default 1440) |
| Auth | `auth.rememberMeExpiration` | Days (default 30) |
| Auth | `auth.permissions` | Role → paths (e.g. `admin: ['*']`, `user: ['/profile']`). Keys are the predefined roles. |
| Auth | `auth.roleManagers` | Roles that may set or change users' roles and edit or delete other role managers; default `['admin']`. Others get 403 for a role change, and may create users only with the default `user` role |
| Auth | `auth.allowCustomRoles` | Default `false`. When `true`, create/update APIs and `NUsersUserForm` accept roles not listed in `permissions`. Empty `permissions` (bootstrap) already accepts any role. |
| Auth | `auth.hideExistingEmails` | Default `false`: registering an existing email fails with "already exists". When `true`, new and existing emails get the same `{ message }` response (no `user`) and the existing owner is notified by email. Login then answers 401 instead of 403 for an unconfirmed or inactive user |
| Auth | `auth.google` | Google OAuth: `clientId`, `clientSecret`, `callbackUrl`, etc. |
| Auth | `auth.passkey` | Passkey (WebAuthn) login, additive and off unless set (`{}` = dev defaults). `rpId`, `origins` (default from `siteUrl`; required in production, the server refuses to start without them or siteUrl), `rpName`, `userVerification`. Users add passkeys from a signed-in session; no passkey-only signup |
| Password | `passwordValidation` | `minLength`, `requireUppercase`, `requireLowercase`, `requireNumbers`, `requireSpecialChars`, `preventCommonPasswords` |
| Data | `hardDelete` | `true` = hard delete, `false` = soft delete (default) |
| Data | `autoMigrate` | Default `true`: migrations run on server start, then the Nitro runtime hook `nuxt-users:migrated` (`{ applied, error? }`) fires. Run app migrations that share the database from that hook. `false` = run `npx nuxt-users migrate` yourself |
| Locale | `locale.default`, `locale.texts`, `locale.fallbackLocale` | Localization |

Runtime config is also supported: use `runtimeConfig.nuxtUsers` for env-based or server-only settings.

## CLI commands

Run from the project root so `nuxt.config.ts` (and optionally `.env`) are found.

- **Migrations**
  ```bash
  npx nuxt-users migrate
  ```

- **Create user**
  ```bash
  npx nuxt-users create-user -e <email> -n "<name>" -p <password> [-r <role>]
  ```
  Role should match a `auth.permissions` key unless `auth.allowCustomRoles` is `true` (or permissions are empty).

- **List routes and their access** (audit `whitelist` / `permissions`)
  ```bash
  npx nuxt-users list-routes [--json]
  ```
  Lists pages (`pages/` of the app and layers) and endpoints (module handlers, `server/api`, `server/routes`) as `public` (with the reason or matching whitelist entry), `signed-in` (any user) or `protected` (with the roles that have access; "no role has access" means unreachable). `--json` prints `{ pages, endpoints }` with `access.level` `public` | `authenticated` | `protected` on stdout.

- **Legacy/table creation**
  ```bash
  npx nuxt-users create-users-table
  npx nuxt-users create-personal-access-tokens-table
  npx nuxt-users create-password-reset-tokens-table
  npx nuxt-users create-passkey-tables
  npx nuxt-users create-migrations-table
  ```

> **Production:** The CLI requires `nuxt-users` (and peers) installed where Node runs — it is not bundled inside `.output/`. Full config needs the app root with `nuxt.config`; build-only or `--omit=dev` deploys fall back to `DB_*` env vars. See `docs/user-guide/configuration.md`.

## Composables (auto-imported)

- **useAuthentication()** — `user`, `isAuthenticated`, `login(user, rememberMe?)`, `logout(redirectTo?)` (throws and keeps the user logged in if the server did not end the session), `fetchUser(useSSR?)`, `initializeUser()`
- **useUsers()** — Admin: `users`, `pagination`, `loading`, `error`, `fetchUsers(page?, limit?)`, `updateUser`, `addUser`, `removeUser(userId)`
- **usePublicPaths()** — `getPublicPaths()`, `getAccessiblePaths()`, `isPublicPath(path, method?)`, `isAccessiblePath(path, method?)` (same rules as the server middleware and `list-routes`)
- **usePasswordValidation(moduleOptions?, options?)** — `validate(password)`, `isValid`, `errors`, `strength`, `score`, `clearValidation()`
- **usePasskeys()** — `enabled`, `supported`, `login(rememberMe?)` (returns the user or `null` if dismissed), `isUnknownPasskey(error)` (login failed because the passkey was removed on the server), `register(name?)`, `list()`, `remove(id)`. Login and `remove` call the WebAuthn Signal API where supported, so devices drop removed passkeys
- **useNuxtUsersLocale()** — `t(key, params?)`, `currentLocale`, `fallbackLocale`

## Components

- `NUsersLoginForm` — Login form; use `@success` to call `login(user)` from `useAuthentication()`
- `NUsersPasskeyLoginButton` — Passkey sign-in button (already inside `NUsersLoginForm`; its `success` event also fires for passkey logins)
- `NUsersPasskeyManager` — List, add and remove the signed-in user's passkeys
- `NUsersLogoutLink` — Logout link/button
- `NUsersProfileInfo` — Display profile
- `NUsersResetPasswordForm` — Password reset form
- `NUsersList` — List users (admin)
- `NUsersUserForm` — Create/edit user form; role select from `auth.permissions` keys; set `auth.allowCustomRoles: true` for a custom free-text role option

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Redirected to login on protected routes | Set `auth.permissions` so each role has access to needed routes |
| Unknown URLs redirect to login instead of 404 | Only paths that match no page get a 404: a catch-all page (`pages/[...slug].vue`) matches every URL, so whitelist the paths it serves; apps without `pages/` always redirect |
| CLI config not found / wrong tables | Run CLI from the directory containing `nuxt.config`; see production note above |
| Migrations table missing | Run `npx nuxt-users migrate` from project root |
| Database driver errors | Install correct peer: SQLite → `better-sqlite3`, MySQL → `mysql2`, PostgreSQL → `pg` |

## File references

- Project LLM context and config types: [llms.txt](../../llms.txt) in the repo root
- Full docs: [https://nuxt-users.webmania.cc/](https://nuxt-users.webmania.cc/)
- Getting started and examples: `../../docs/user-guide/getting-started.md`, `../../docs/examples/basic-setup.md`
- Authorization: `../../docs/user-guide/authorization.md`
- Configuration details: `../../docs/user-guide/configuration.md`

Keep `nuxtUsers` config and permissions in sync with the app’s roles and routes; use guard clauses and early returns when implementing custom auth logic.
