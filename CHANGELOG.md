# Changelog


## v1.56.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.55.1...v1.56.0)

### 🚀 Enhancements

- Add mailer.requireTLS to refuse sending mail without TLS ([0b904ee](https://github.com/rrd108/nuxt-users/commit/0b904ee))

### 🩹 Fixes

- Do not show message text from the URL on the email confirmation page ([86e4d1c](https://github.com/rrd108/nuxt-users/commit/86e4d1c))
- Validate the name and email that registration puts in the confirmation mail ([05bc680](https://github.com/rrd108/nuxt-users/commit/05bc680))
- Do not let request values forge log lines or leak a password hash ([2373e9f](https://github.com/rrd108/nuxt-users/commit/2373e9f))
- Do not send internal errors to the browser or full emails to the log ([f50b311](https://github.com/rrd108/nuxt-users/commit/f50b311))

### 💅 Refactors

- Deepen user changes into one module ([2c80169](https://github.com/rrd108/nuxt-users/commit/2c80169))

### 📖 Documentation

- Correct the emailConfirmationUrl comment ([177b5c7](https://github.com/rrd108/nuxt-users/commit/177b5c7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.55.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.55.0...v1.55.1)

### 🩹 Fixes

- Do not reveal new emails through the login with hideExistingEmails ([3196e44](https://github.com/rrd108/nuxt-users/commit/3196e44))
- Keep the last login time when the cleanup deletes expired tokens ([eb68d86](https://github.com/rrd108/nuxt-users/commit/eb68d86))

### 🏡 Chore

- Update docs timestamp ([1d51be7](https://github.com/rrd108/nuxt-users/commit/1d51be7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.55.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.54.2...v1.55.0)

### 🚀 Enhancements

- Do not reveal which emails have accounts ([a81b84e](https://github.com/rrd108/nuxt-users/commit/a81b84e))

### 🩹 Fixes

- Let an expired unconfirmed registration be replaced ([c765191](https://github.com/rrd108/nuxt-users/commit/c765191))
- Answer 404 for unknown page URLs instead of redirecting to login ([e1b8c42](https://github.com/rrd108/nuxt-users/commit/e1b8c42))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.54.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.54.1...v1.54.2)

### 🩹 Fixes

- Do not bundle every auto-import of the app with the cleanup task ([a7a676e](https://github.com/rrd108/nuxt-users/commit/a7a676e))

### 🏡 Chore

- Update docs timestamp ([1c5f44d](https://github.com/rrd108/nuxt-users/commit/1c5f44d))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.54.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.54.0...v1.54.1)

### 🩹 Fixes

- **docs:** Deploy as the site's own ssh user and keep backups in private/ ([65a8668](https://github.com/rrd108/nuxt-users/commit/65a8668))
- Save the password an admin sets in the user edit form ([4fb27d1](https://github.com/rrd108/nuxt-users/commit/4fb27d1))
- Submit every password form with method="post" ([738531c](https://github.com/rrd108/nuxt-users/commit/738531c))
- Run the scheduled token cleanup, which also deletes tokens without expiration ([3dd8285](https://github.com/rrd108/nuxt-users/commit/3dd8285))
- Report how many tokens the cleanup deleted ([5b80bbf](https://github.com/rrd108/nuxt-users/commit/5b80bbf))
- Throw from logout() when the session was not ended, and clear the user list ([befd495](https://github.com/rrd108/nuxt-users/commit/befd495))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.54.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.6...v1.54.0)

### 🚀 Enhancements

- Protect server routes outside /api with auth.protectedServerPrefixes ([c400a9f](https://github.com/rrd108/nuxt-users/commit/c400a9f))
- Add auth.roleManagers to control who may assign roles ([71e5a78](https://github.com/rrd108/nuxt-users/commit/71e5a78))

### 🩹 Fixes

- Validate field types in updateUser and bind objects as one value on MySQL ([14fc219](https://github.com/rrd108/nuxt-users/commit/14fc219))
- Require string email and password on login ([ce12beb](https://github.com/rrd108/nuxt-users/commit/ce12beb))
- **docs:** Stream the docs build over ssh and stop on any failure ([6e4ce00](https://github.com/rrd108/nuxt-users/commit/6e4ce00))
- Delete legacy email tokens of inactive users in the purpose migration ([d1f069c](https://github.com/rrd108/nuxt-users/commit/d1f069c))
- Send private Cache-Control on SSR pages that load the signed-in user ([e7117c2](https://github.com/rrd108/nuxt-users/commit/e7117c2))
- Send the password reset link to the stored email address ([77b466d](https://github.com/rrd108/nuxt-users/commit/77b466d))
- Recheck the user after storing a session token and revoke after state changes ([710908a](https://github.com/rrd108/nuxt-users/commit/710908a))
- Throw from hasAnyUsers on database errors instead of reporting no users ([bd95a20](https://github.com/rrd108/nuxt-users/commit/bd95a20))
- Match users by the exact email address, not by database collation ([02cb202](https://github.com/rrd108/nuxt-users/commit/02cb202))
- Ship no default SMTP server and log undelivered links only outside production ([689ef21](https://github.com/rrd108/nuxt-users/commit/689ef21))
- Link Google logins only to accounts with a verified email address ([6b89370](https://github.com/rrd108/nuxt-users/commit/6b89370))
- Delete the user's passkeys on a password reset ([a9dbfab](https://github.com/rrd108/nuxt-users/commit/a9dbfab))
- Check HEAD and OPTIONS like GET, refuse TRACE, and answer CORS preflights in the middleware ([ef0bcf2](https://github.com/rrd108/nuxt-users/commit/ef0bcf2))
- Require the current password to change the email address and notify the previous address ([d496a22](https://github.com/rrd108/nuxt-users/commit/d496a22))
- Confirm a registration only with the password chosen at registration ([473768b](https://github.com/rrd108/nuxt-users/commit/473768b))
- Store session tokens as SHA-256 hashes ([d6f99a1](https://github.com/rrd108/nuxt-users/commit/d6f99a1))

### 📖 Documentation

- Rewrite rate limiting for nuxt-api-shield v2 and cover all auth endpoints ([cf60d49](https://github.com/rrd108/nuxt-users/commit/cf60d49))
- Remove unsupported options from the advanced configuration examples ([98edfe6](https://github.com/rrd108/nuxt-users/commit/98edfe6))
- Describe the user API's path-based access correctly and fix the role examples ([7c8862b](https://github.com/rrd108/nuxt-users/commit/7c8862b))
- Describe configuration precedence as it works, and warn when both sources set an auth list ([b442c20](https://github.com/rrd108/nuxt-users/commit/b442c20))

### 🏡 Chore

- **release:** Read the npm token from the environment instead of the command line ([7b6b8bf](https://github.com/rrd108/nuxt-users/commit/7b6b8bf))

### ✅ Tests

- Type the hasAnyUsers failure mock ([f565152](https://github.com/rrd108/nuxt-users/commit/f565152))
- Account for the session recheck in the Google callback test ([1740dbe](https://github.com/rrd108/nuxt-users/commit/1740dbe))

### 🤖 CI

- Pin corepack and nypm versions and use a read-only GITHUB_TOKEN ([979fd38](https://github.com/rrd108/nuxt-users/commit/979fd38))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.6

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.5...v1.53.6)

### 🩹 Fixes

- Support Nodemailer v10 alongside v7 for email delivery ([65ca3e8](https://github.com/rrd108/nuxt-users/commit/65ca3e8))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.4...v1.53.5)

### 🩹 Fixes

- Keep the passkey user handle and signal removed passkeys to devices ([238264f](https://github.com/rrd108/nuxt-users/commit/238264f))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.3...v1.53.4)

### 🩹 Fixes

- Bind email tokens to a purpose so a reset link cannot confirm an email ([ac9b78e](https://github.com/rrd108/nuxt-users/commit/ac9b78e))

### 💅 Refactors

- Deepen the auth session module ([4fcf024](https://github.com/rrd108/nuxt-users/commit/4fcf024))
- One route access resolver for server, client and CLI ([d61320e](https://github.com/rrd108/nuxt-users/commit/d61320e))

### 📖 Documentation

- Add domain glossary ([c31fb73](https://github.com/rrd108/nuxt-users/commit/c31fb73))

### 🏡 Chore

- **test:** Exclude agent worktrees under .claude from vitest ([8ee1db1](https://github.com/rrd108/nuxt-users/commit/8ee1db1))
- Update docs timestamp ([ec95464](https://github.com/rrd108/nuxt-users/commit/ec95464))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.2...v1.53.3)

### 🎨 Styles

- **passkey:** Apply common button and form classes ([b3621bf](https://github.com/rrd108/nuxt-users/commit/b3621bf))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.1...v1.53.2)

### 🩹 Fixes

- Guard public API surface with export snapshot test ([1208f8c](https://github.com/rrd108/nuxt-users/commit/1208f8c))
- Save a user's first passkey with the handle sent to the authenticator ([8ee26a6](https://github.com/rrd108/nuxt-users/commit/8ee26a6))
- **deps:** Restore Nuxt 4 dev dependency and upgrade to ESLint 10 ([839b121](https://github.com/rrd108/nuxt-users/commit/839b121))

### 🏡 Chore

- Update timestamp ([14cc724](https://github.com/rrd108/nuxt-users/commit/14cc724))
- Update dodc timestamp ([bfe3dc7](https://github.com/rrd108/nuxt-users/commit/bfe3dc7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.53.0...v1.53.1)

### 🩹 Fixes

- Redirect to /login after logout ([5d9ed72](https://github.com/rrd108/nuxt-users/commit/5d9ed72))

### 🏡 Chore

- Add AGENTS.md and ship agent docs in the npm package ([4a742bc](https://github.com/rrd108/nuxt-users/commit/4a742bc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.53.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.52.0...v1.53.0)

### 🚀 Enhancements

- Derive passkey rpId from siteUrl when not set ([d7ff407](https://github.com/rrd108/nuxt-users/commit/d7ff407))

### 🩹 Fixes

- Accept string or comma-separated passkey origins and derive them from siteUrl ([fd8fc12](https://github.com/rrd108/nuxt-users/commit/fd8fc12))

### 🏡 Chore

- Log the received credential id when no passkey matches ([4f34317](https://github.com/rrd108/nuxt-users/commit/4f34317))
- Update last release timestamp ([5ad7e7b](https://github.com/rrd108/nuxt-users/commit/5ad7e7b))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.52.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.51.0...v1.52.0)

### 🚀 Enhancements

- Add passkey tables, store utils and create-passkey-tables CLI command ([50bdf08](https://github.com/rrd108/nuxt-users/commit/50bdf08))
- Add passkey login and management endpoints ([714c9d7](https://github.com/rrd108/nuxt-users/commit/714c9d7))
- Add passkey login button, passkey manager and usePasskeys composable ([9dc1bdf](https://github.com/rrd108/nuxt-users/commit/9dc1bdf))

### 🩹 Fixes

- Harden passkey ceremonies against races and duplicates ([9dea2e2](https://github.com/rrd108/nuxt-users/commit/9dea2e2))
- Make passkey counter update compare-and-set and log swallowed cleanup errors ([b8ba9d3](https://github.com/rrd108/nuxt-users/commit/b8ba9d3))

### 📖 Documentation

- Mention passkeys in README and docs, enable them in the playground ([0e9b006](https://github.com/rrd108/nuxt-users/commit/0e9b006))

### 🏡 Chore

- **release:** Update last release timestamp ([4156207](https://github.com/rrd108/nuxt-users/commit/4156207))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.51.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.50.1...v1.51.0)

### 🚀 Enhancements

- Add list-routes CLI command to show public and protected routes ([c22a2a5](https://github.com/rrd108/nuxt-users/commit/c22a2a5))

### 🩹 Fixes

- Record migrations only when their schema change is in place ([658d63e](https://github.com/rrd108/nuxt-users/commit/658d63e))

### 🏡 Chore

- Normalize bin and repository fields in package.json ([92428bb](https://github.com/rrd108/nuxt-users/commit/92428bb))
- Set up agent skills config ([56d3d1e](https://github.com/rrd108/nuxt-users/commit/56d3d1e))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.50.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.50.0...v1.50.1)

### 🩹 Fixes

- Judge reset and confirmation token expiry on the database clock ([363218d](https://github.com/rrd108/nuxt-users/commit/363218d))

### 🏡 Chore

- **release-script:** Create the GitHub release after pushing the tag ([e99f94a](https://github.com/rrd108/nuxt-users/commit/e99f94a))
- **release:** Update last release timestamp ([e716490](https://github.com/rrd108/nuxt-users/commit/e716490))
- Remove unused deleteExpiredPasswordResetTokens ([d96fe9f](https://github.com/rrd108/nuxt-users/commit/d96fe9f))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.50.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.49.3...v1.50.0)

### 🚀 Enhancements

- Add siteUrl option, required in production for password reset and confirmation emails ([14c783e](https://github.com/rrd108/nuxt-users/commit/14c783e))

### 🩹 Fixes

- Verify OAuth state in Google callback to prevent login CSRF ([80e2173](https://github.com/rrd108/nuxt-users/commit/80e2173))
- Escape user-supplied values in email HTML ([c3a2e31](https://github.com/rrd108/nuxt-users/commit/c3a2e31))
- Read authenticated user from event.context.nuxtUsers in patch endpoints ([1547347](https://github.com/rrd108/nuxt-users/commit/1547347))
- Revoke sessions after password reset and password change ([0f78d41](https://github.com/rrd108/nuxt-users/commit/0f78d41))
- Anchor wildcard permission and whitelist patterns at the end ([240f569](https://github.com/rrd108/nuxt-users/commit/240f569))
- Add empty siteUrl default so NUXT_NUXT_USERS_SITE_URL is applied ([84a0e18](https://github.com/rrd108/nuxt-users/commit/84a0e18))

### 📖 Documentation

- Document NUXT_NUXT_USERS_SITE_URL and fix env var placeholder guidance ([3906c92](https://github.com/rrd108/nuxt-users/commit/3906c92))

### 🏡 Chore

- Support Node.js 22 and 24 ([e88caba](https://github.com/rrd108/nuxt-users/commit/e88caba))
- Validate package with npm pack in release dry run ([d275e14](https://github.com/rrd108/nuxt-users/commit/d275e14))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.49.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.49.2...v1.49.3)

### 🩹 Fixes

- Return 409 when creating a user with an existing email ([1eb2bc6](https://github.com/rrd108/nuxt-users/commit/1eb2bc6))
- Match auth middleware checks against the request pathname ([bbd1b85](https://github.com/rrd108/nuxt-users/commit/bbd1b85))

### 📖 Documentation

- Add CLAUDE.md with commands and architecture notes ([c60e2a8](https://github.com/rrd108/nuxt-users/commit/c60e2a8))

### 🏡 Chore

- **release:** V1.49.2 ([6a17ae5](https://github.com/rrd108/nuxt-users/commit/6a17ae5))
- Update docs deploy target ([dec0490](https://github.com/rrd108/nuxt-users/commit/dec0490))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.49.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.49.1...v1.49.2)

### 🩹 Fixes

- Move useUsers state init inside composable ([ee10de5](https://github.com/rrd108/nuxt-users/commit/ee10de5))
- Return 409 when creating a user with an existing email ([1eb2bc6](https://github.com/rrd108/nuxt-users/commit/1eb2bc6))

### 🏡 Chore

- **release:** V1.49.1 ([2a21be1](https://github.com/rrd108/nuxt-users/commit/2a21be1))

### ❤️ Contributors

- Rrd108 <rrd@webmania.cc>

## v1.49.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.49.0...v1.49.1)

### 🩹 Fixes

- Move useUsers state init inside composable ([ee10de5](https://github.com/rrd108/nuxt-users/commit/ee10de5))

### 📖 Documentation

- Release ([01dca12](https://github.com/rrd108/nuxt-users/commit/01dca12))

### 🏡 Chore

- **release:** V1.49.0 ([65f59b0](https://github.com/rrd108/nuxt-users/commit/65f59b0))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.49.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.48.2...v1.49.0)

### 🚀 Enhancements

- Add support for custom roles in user management ([d861b04](https://github.com/rrd108/nuxt-users/commit/d861b04))
- Enhance user form localization for custom roles ([9fa7fe2](https://github.com/rrd108/nuxt-users/commit/9fa7fe2))

### 🩹 Fixes

- **deps:** Update dependency db0 to ^0.4.0 ([68214c9](https://github.com/rrd108/nuxt-users/commit/68214c9))

### 📖 Documentation

- Remove reference for nuxt 3/4 ([bc14668](https://github.com/rrd108/nuxt-users/commit/bc14668))

### 🏡 Chore

- **release:** V1.48.2 ([ac0b122](https://github.com/rrd108/nuxt-users/commit/ac0b122))

### ✅ Tests

- Fix filing tests ([fb51f54](https://github.com/rrd108/nuxt-users/commit/fb51f54))
- Fixes ([5d37a9e](https://github.com/rrd108/nuxt-users/commit/5d37a9e))

### 🤖 CI

- Run Nuxt 4 tests by default, keep Nuxt 3 manual-only ([b64dd54](https://github.com/rrd108/nuxt-users/commit/b64dd54))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.48.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.48.1...v1.48.2)

### 🩹 Fixes

- **password:** Handle MySQL Date objects in reset token expiry checks ([b311c68](https://github.com/rrd108/nuxt-users/commit/b311c68))
- Resolve TypeScript errors in reset form and unit tests ([982e530](https://github.com/rrd108/nuxt-users/commit/982e530))

### 💅 Refactors

- **mysql-connector:** Enhance type safety for raw statements ([be1ff2c](https://github.com/rrd108/nuxt-users/commit/be1ff2c))
- **components:** Extract shared password input with visibility toggle ([cbcab09](https://github.com/rrd108/nuxt-users/commit/cbcab09))

### 🏡 Chore

- Updtae dependecies ([4740eca](https://github.com/rrd108/nuxt-users/commit/4740eca))
- **release:** V1.48.1 ([7195d94](https://github.com/rrd108/nuxt-users/commit/7195d94))

### ✅ Tests

- **password:** Cover reset and forgot-password service edge cases ([46dd38a](https://github.com/rrd108/nuxt-users/commit/46dd38a))
- **registration:** Cover register and email confirmation service flows ([b72c0e3](https://github.com/rrd108/nuxt-users/commit/b72c0e3))
- Skip npm test ([f865ff1](https://github.com/rrd108/nuxt-users/commit/f865ff1))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.48.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.48.0...v1.48.1)

### 🩹 Fixes

- **mysql:** Use connection pool instead of single connection ([#202](https://github.com/rrd108/nuxt-users/pull/202))
- Use configured migrations table name instead of hardcoded 'migrations' ([#34](https://github.com/rrd108/nuxt-users/pull/34))
- **docs:** Use SSH alias for deploy and update release timestamp ([23d1efd](https://github.com/rrd108/nuxt-users/commit/23d1efd))

### 💅 Refactors

- **mysql-connector:** Enhance type safety for raw statements ([be1ff2c](https://github.com/rrd108/nuxt-users/commit/be1ff2c))

### 📖 Documentation

- Add mailer.defaults.from note ([#97](https://github.com/rrd108/nuxt-users/pull/97))
- Add @types/better-sqlite3 install instruction ([#69](https://github.com/rrd108/nuxt-users/pull/69))
- Add pnpm install instructions ([#50](https://github.com/rrd108/nuxt-users/pull/50))
- Add yarn 2+ install instructions ([#49](https://github.com/rrd108/nuxt-users/pull/49))

### 🏡 Chore

- **release:** V1.48.0 ([f37934d](https://github.com/rrd108/nuxt-users/commit/f37934d))
- Updtae dependecies ([4740eca](https://github.com/rrd108/nuxt-users/commit/4740eca))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.48.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.47.0...v1.48.0)

### 🚀 Enhancements

- Improve nuxt-users skill score to 100% ([29d7f46](https://github.com/rrd108/nuxt-users/commit/29d7f46))

### 🩹 Fixes

- GET /api/nuxt-users/inactive returns 400 'Invalid user ID' — dynamic :id route captures /inactive path closes #195 ([#195](https://github.com/rrd108/nuxt-users/issues/195))

### 📖 Documentation

- Update info how to use cli on prod ([63799d1](https://github.com/rrd108/nuxt-users/commit/63799d1))
- Clarify CLI configuration loading and production behavior ([7dba30f](https://github.com/rrd108/nuxt-users/commit/7dba30f))

### 🏡 Chore

- Add release preflight checks and dry-run ([30bd7b1](https://github.com/rrd108/nuxt-users/commit/30bd7b1))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))
- Rohan-tessl ([@rohan-tessl](https://github.com/rohan-tessl))

## v1.46.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.45.0...v1.46.0)

### 🚀 Enhancements

- Show/hide password icon at login ([4f69f85](https://github.com/rrd108/nuxt-users/commit/4f69f85))
- Validate custom mailer 'from' address ([97a4ce0](https://github.com/rrd108/nuxt-users/commit/97a4ce0))

### 💅 Refactors

- **cli:** Improve module resolution and utility structure ([736e8b9](https://github.com/rrd108/nuxt-users/commit/736e8b9))

### 🏡 Chore

- **release:** V1.45.0 ([021b43a](https://github.com/rrd108/nuxt-users/commit/021b43a))
- Update docs ([de562df](https://github.com/rrd108/nuxt-users/commit/de562df))
- Package updates ([2f83354](https://github.com/rrd108/nuxt-users/commit/2f83354))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.45.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.44.0...v1.45.0)

### 🚀 Enhancements

- Show/hide password icon at login ([4f69f85](https://github.com/rrd108/nuxt-users/commit/4f69f85))

### 🩹 Fixes

- **auth:** Propagate cookie for SSR authentication ([97faa2d](https://github.com/rrd108/nuxt-users/commit/97faa2d))

### 🏡 Chore

- **release:** V1.44.0 ([1c33ec9](https://github.com/rrd108/nuxt-users/commit/1c33ec9))

### ✅ Tests

- New test added ([3f67048](https://github.com/rrd108/nuxt-users/commit/3f67048))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.44.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.43.0...v1.44.0)

### 🚀 Enhancements

- Auto-runs database migrations on startup ([f4a1527](https://github.com/rrd108/nuxt-users/commit/f4a1527))

### 🩹 Fixes

- **auth:** Propagate cookie for SSR authentication ([97faa2d](https://github.com/rrd108/nuxt-users/commit/97faa2d))

### 📖 Documentation

- Adds auto-migration feature ([eec4ab9](https://github.com/rrd108/nuxt-users/commit/eec4ab9))

### 🏡 Chore

- **release:** V1.43.0 ([f6f2f6e](https://github.com/rrd108/nuxt-users/commit/f6f2f6e))

### ✅ Tests

- Fix mysql error ([06b60a3](https://github.com/rrd108/nuxt-users/commit/06b60a3))
- New test added ([3f67048](https://github.com/rrd108/nuxt-users/commit/3f67048))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.43.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.42.0...v1.43.0)

### 🚀 Enhancements

- Auto-runs database migrations on startup ([f4a1527](https://github.com/rrd108/nuxt-users/commit/f4a1527))

### 📖 Documentation

- Released ([9912a9d](https://github.com/rrd108/nuxt-users/commit/9912a9d))
- Adds resource ownership checks ([6847791](https://github.com/rrd108/nuxt-users/commit/6847791))
- Update ([5e0346b](https://github.com/rrd108/nuxt-users/commit/5e0346b))
- Adds auto-migration feature ([eec4ab9](https://github.com/rrd108/nuxt-users/commit/eec4ab9))

### 🏡 Chore

- **release:** V1.42.0 ([6a515fa](https://github.com/rrd108/nuxt-users/commit/6a515fa))

### ✅ Tests

- Fix issues ([fc7fdef](https://github.com/rrd108/nuxt-users/commit/fc7fdef))
- Fix mysql error ([06b60a3](https://github.com/rrd108/nuxt-users/commit/06b60a3))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.42.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.41.2...v1.42.0)

### 🚀 Enhancements

- Introduces Agent Skill for AI coding agents closes #182 ([#182](https://github.com/rrd108/nuxt-users/issues/182))
- Adds `@nuxt/cli` dependency ([1ec2e26](https://github.com/rrd108/nuxt-users/commit/1ec2e26))

### 🩹 Fixes

- **deps:** Update dependency citty to ^0.2.0 ([5b7f68e](https://github.com/rrd108/nuxt-users/commit/5b7f68e))
- Respects explicit theme overrides in dark mode ([4a69122](https://github.com/rrd108/nuxt-users/commit/4a69122))
- Updates dependencies and formats code ([fa7d1fc](https://github.com/rrd108/nuxt-users/commit/fa7d1fc))

### 📖 Documentation

- Released ([9912a9d](https://github.com/rrd108/nuxt-users/commit/9912a9d))

### 🏡 Chore

- **release:** V1.41.2 ([c1f227a](https://github.com/rrd108/nuxt-users/commit/c1f227a))

### ✅ Tests

- Add test for color schema override ([6dabe14](https://github.com/rrd108/nuxt-users/commit/6dabe14))
- Fix issues ([fc7fdef](https://github.com/rrd108/nuxt-users/commit/fc7fdef))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.41.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.41.1...v1.41.2)

### 🩹 Fixes

- Integrates flexible theme system closes #168 ([#168](https://github.com/rrd108/nuxt-users/issues/168))
- **deps:** Update dependency citty to ^0.2.0 ([5b7f68e](https://github.com/rrd108/nuxt-users/commit/5b7f68e))
- Respects explicit theme overrides in dark mode ([4a69122](https://github.com/rrd108/nuxt-users/commit/4a69122))

### 🏡 Chore

- **release:** V1.41.1 ([4849d42](https://github.com/rrd108/nuxt-users/commit/4849d42))

### ✅ Tests

- Add test for color schema override ([6dabe14](https://github.com/rrd108/nuxt-users/commit/6dabe14))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.41.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.41.0...v1.41.1)

### 🩹 Fixes

- Updates npm publish command for release ([2978671](https://github.com/rrd108/nuxt-users/commit/2978671))
- Integrates flexible theme system closes #168 ([#168](https://github.com/rrd108/nuxt-users/issues/168))

### 🏡 Chore

- **release:** V1.41.0 ([a028374](https://github.com/rrd108/nuxt-users/commit/a028374))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.41.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.40.2...v1.41.0)

### 🚀 Enhancements

- Adds doc update command config ([8a1e4be](https://github.com/rrd108/nuxt-users/commit/8a1e4be))
- Implements dark theme ([04f6333](https://github.com/rrd108/nuxt-users/commit/04f6333))
- Adds theme detection plugin ([f81db16](https://github.com/rrd108/nuxt-users/commit/f81db16))

### 🩹 Fixes

- Enforces npm token for release ([2a3036c](https://github.com/rrd108/nuxt-users/commit/2a3036c))
- Translate password strength indicator labels and validation messages ([#161](https://github.com/rrd108/nuxt-users/pull/161))
- Type error ([b9feb2d](https://github.com/rrd108/nuxt-users/commit/b9feb2d))
- **scripts:** Checks for NPM_TOKEN in .env ([80fa856](https://github.com/rrd108/nuxt-users/commit/80fa856))
- Improves user list access safety ([10b162d](https://github.com/rrd108/nuxt-users/commit/10b162d))

### 💅 Refactors

- Move script tag to top ([b494755](https://github.com/rrd108/nuxt-users/commit/b494755))
- Remove else ([ec18aa7](https://github.com/rrd108/nuxt-users/commit/ec18aa7))

### 🏡 Chore

- **release:** V1.40.2 ([b92e2d1](https://github.com/rrd108/nuxt-users/commit/b92e2d1))
- **release:** V1.40.3 ([430de33](https://github.com/rrd108/nuxt-users/commit/430de33))

### ✅ Tests

- Adds Google OAuth HTTP callback tests ([c56df83](https://github.com/rrd108/nuxt-users/commit/c56df83))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.40.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.40.2...v1.40.3)

### 🩹 Fixes

- Enforces npm token for release ([2a3036c](https://github.com/rrd108/nuxt-users/commit/2a3036c))

### 🏡 Chore

- **release:** V1.40.2 ([b92e2d1](https://github.com/rrd108/nuxt-users/commit/b92e2d1))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.40.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.40.1...v1.40.2)

### 🩹 Fixes

- Duplicate import warnings closes #158 ([#158](https://github.com/rrd108/nuxt-users/issues/158))
- Linting errors ([1c258c6](https://github.com/rrd108/nuxt-users/commit/1c258c6))
- Include HTTP method in authz logs ([da75bb4](https://github.com/rrd108/nuxt-users/commit/da75bb4))
- Type errors ([3a2d74d](https://github.com/rrd108/nuxt-users/commit/3a2d74d))
- Component to handle new auth list format ([9b9dbfa](https://github.com/rrd108/nuxt-users/commit/9b9dbfa))
- Enforces npm token for release ([2a3036c](https://github.com/rrd108/nuxt-users/commit/2a3036c))

### 💅 Refactors

- Rename variable ([a0ecae2](https://github.com/rrd108/nuxt-users/commit/a0ecae2))

### 🏡 Chore

- **release:** V1.40.1 ([7ff2bc4](https://github.com/rrd108/nuxt-users/commit/7ff2bc4))
- Remove outdated comment ([96c7578](https://github.com/rrd108/nuxt-users/commit/96c7578))

### ✅ Tests

- Add test for password change ([d6d5425](https://github.com/rrd108/nuxt-users/commit/d6d5425))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.40.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.40.0...v1.40.1)

### 🩹 Fixes

- Duplicate import warnings closes #158 ([#158](https://github.com/rrd108/nuxt-users/issues/158))

### 🏡 Chore

- **release:** V1.40.0 ([31aaf9b](https://github.com/rrd108/nuxt-users/commit/31aaf9b))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.40.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.39.0...v1.40.0)

### 🚀 Enhancements

- Add locale system foundation ([6262334](https://github.com/rrd108/nuxt-users/commit/6262334))
- Add locale support to NUsersLoginForm component ([43ee5da](https://github.com/rrd108/nuxt-users/commit/43ee5da))
- Add locale support to NUsersRegisterForm component ([c573efb](https://github.com/rrd108/nuxt-users/commit/c573efb))
- Add locale support to simpler components ([3cde440](https://github.com/rrd108/nuxt-users/commit/3cde440))
- Add locale support to remaining 5 components ([b8d5ed9](https://github.com/rrd108/nuxt-users/commit/b8d5ed9))
- Add check-translations CLI command ([ceacadc](https://github.com/rrd108/nuxt-users/commit/ceacadc))
- Add translation checker and fix remaining hardcoded strings ([f9101bd](https://github.com/rrd108/nuxt-users/commit/f9101bd))
- Add locale consistency checker for Hungarian formal/informal variants ([529e06c](https://github.com/rrd108/nuxt-users/commit/529e06c))
- Add parameter count validation to translation system ([a9f35a5](https://github.com/rrd108/nuxt-users/commit/a9f35a5))
- Add context7.json configuration file. ([0f78aa3](https://github.com/rrd108/nuxt-users/commit/0f78aa3))
- Adds database indexes and migrates CLI command ([3ace60e](https://github.com/rrd108/nuxt-users/commit/3ace60e))
- Add type-level regression testing ([0d5b39e](https://github.com/rrd108/nuxt-users/commit/0d5b39e))
- Improves CLI configuration loading ([622b45e](https://github.com/rrd108/nuxt-users/commit/622b45e))
- Adds automatic token cleanup task ([65452bb](https://github.com/rrd108/nuxt-users/commit/65452bb))

### 🩹 Fixes

- Correct translation key path in locale tests ([2c60e7e](https://github.com/rrd108/nuxt-users/commit/2c60e7e))
- Resolve linting errors in locale files ([84ba18f](https://github.com/rrd108/nuxt-users/commit/84ba18f))
- Add missing tranlations ([c7cb834](https://github.com/rrd108/nuxt-users/commit/c7cb834))
- Updates password strength label ([b3adce4](https://github.com/rrd108/nuxt-users/commit/b3adce4))
- Standardizes locale text ([c27ac90](https://github.com/rrd108/nuxt-users/commit/c27ac90))
- Add npm auth check ([6f1e5fa](https://github.com/rrd108/nuxt-users/commit/6f1e5fa))
- Lot of unwanted 401 errors closes #157 ([#157](https://github.com/rrd108/nuxt-users/issues/157))
- Registers server directory for Nitro ([dfb52de](https://github.com/rrd108/nuxt-users/commit/dfb52de))

### 💅 Refactors

- Deep-merge extracted ([e6ddb36](https://github.com/rrd108/nuxt-users/commit/e6ddb36))
- Extraxt assertKeysExists ([f56153f](https://github.com/rrd108/nuxt-users/commit/f56153f))
- Extract getLocaleSection ([c6e9736](https://github.com/rrd108/nuxt-users/commit/c6e9736))
- Huge ternaries ([a1655da](https://github.com/rrd108/nuxt-users/commit/a1655da))
- Remove all else stamenents ([a02c88b](https://github.com/rrd108/nuxt-users/commit/a02c88b))
- **module:** Strengthen Module Definition for Stability closes #149 ([#149](https://github.com/rrd108/nuxt-users/issues/149))
- Styles for better contrast ([30794ec](https://github.com/rrd108/nuxt-users/commit/30794ec))

### 📖 Documentation

- Add comprehensive localization documentation ([52d6314](https://github.com/rrd108/nuxt-users/commit/52d6314))
- Add LLM context for nuxt-users module closes #146 ([#146](https://github.com/rrd108/nuxt-users/issues/146))
- Update release date ([dd047f3](https://github.com/rrd108/nuxt-users/commit/dd047f3))

### 📦 Build

- Include linting in yarn test script ([fcf4904](https://github.com/rrd108/nuxt-users/commit/fcf4904))

### 🏡 Chore

- Add locale config to test module options ([4276231](https://github.com/rrd108/nuxt-users/commit/4276231))
- EmailLabel removed ([3aa8c17](https://github.com/rrd108/nuxt-users/commit/3aa8c17))
- **release:** V1.39.0 ([a8f7b95](https://github.com/rrd108/nuxt-users/commit/a8f7b95))

### ✅ Tests

- Add comprehensive unit tests for locale utility ([ccab284](https://github.com/rrd108/nuxt-users/commit/ccab284))
- Add unit tests for useNuxtUsersLocale composable ([757c6dd](https://github.com/rrd108/nuxt-users/commit/757c6dd))
- **ci:** Enhance Nuxt 4 Compatibility Tests for Client-Side Behavior ([884b07e](https://github.com/rrd108/nuxt-users/commit/884b07e))
- Excludes Nitro tasks from auth checks ([ad9573d](https://github.com/rrd108/nuxt-users/commit/ad9573d))
- Fixes ([6340050](https://github.com/rrd108/nuxt-users/commit/6340050))
- Fix imports ([224a515](https://github.com/rrd108/nuxt-users/commit/224a515))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.39.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.38.0...v1.39.0)

### 🚀 Enhancements

- Enhance session persistence and initialization ([2d9b915](https://github.com/rrd108/nuxt-users/commit/2d9b915))
- Add locale system foundation ([6262334](https://github.com/rrd108/nuxt-users/commit/6262334))
- Add locale support to NUsersLoginForm component ([43ee5da](https://github.com/rrd108/nuxt-users/commit/43ee5da))
- Add locale support to NUsersRegisterForm component ([c573efb](https://github.com/rrd108/nuxt-users/commit/c573efb))
- Add locale support to simpler components ([3cde440](https://github.com/rrd108/nuxt-users/commit/3cde440))
- Add locale support to remaining 5 components ([b8d5ed9](https://github.com/rrd108/nuxt-users/commit/b8d5ed9))
- Add check-translations CLI command ([ceacadc](https://github.com/rrd108/nuxt-users/commit/ceacadc))
- Add translation checker and fix remaining hardcoded strings ([f9101bd](https://github.com/rrd108/nuxt-users/commit/f9101bd))
- Add locale consistency checker for Hungarian formal/informal variants ([529e06c](https://github.com/rrd108/nuxt-users/commit/529e06c))
- Add parameter count validation to translation system ([a9f35a5](https://github.com/rrd108/nuxt-users/commit/a9f35a5))

### 🩹 Fixes

- Correct translation key path in locale tests ([2c60e7e](https://github.com/rrd108/nuxt-users/commit/2c60e7e))
- Resolve linting errors in locale files ([84ba18f](https://github.com/rrd108/nuxt-users/commit/84ba18f))
- Add missing tranlations ([c7cb834](https://github.com/rrd108/nuxt-users/commit/c7cb834))
- Updates password strength label ([b3adce4](https://github.com/rrd108/nuxt-users/commit/b3adce4))
- Standardizes locale text ([c27ac90](https://github.com/rrd108/nuxt-users/commit/c27ac90))

### 💅 Refactors

- Deep-merge extracted ([e6ddb36](https://github.com/rrd108/nuxt-users/commit/e6ddb36))
- Extraxt assertKeysExists ([f56153f](https://github.com/rrd108/nuxt-users/commit/f56153f))
- Extract getLocaleSection ([c6e9736](https://github.com/rrd108/nuxt-users/commit/c6e9736))
- Huge ternaries ([a1655da](https://github.com/rrd108/nuxt-users/commit/a1655da))
- Remove all else stamenents ([a02c88b](https://github.com/rrd108/nuxt-users/commit/a02c88b))

### 📖 Documentation

- Add comprehensive localization documentation ([52d6314](https://github.com/rrd108/nuxt-users/commit/52d6314))

### 🏡 Chore

- **release:** V1.38.0 ([2e8a4e6](https://github.com/rrd108/nuxt-users/commit/2e8a4e6))
- Add locale config to test module options ([4276231](https://github.com/rrd108/nuxt-users/commit/4276231))
- EmailLabel removed ([3aa8c17](https://github.com/rrd108/nuxt-users/commit/3aa8c17))

### ✅ Tests

- Add comprehensive unit tests for locale utility ([ccab284](https://github.com/rrd108/nuxt-users/commit/ccab284))
- Add unit tests for useNuxtUsersLocale composable ([757c6dd](https://github.com/rrd108/nuxt-users/commit/757c6dd))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.38.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.37.3...v1.38.0)

### 🚀 Enhancements

- Adds last release timestamp file ([c7299e4](https://github.com/rrd108/nuxt-users/commit/c7299e4))
- Enhance session persistence and initialization ([2d9b915](https://github.com/rrd108/nuxt-users/commit/2d9b915))

### 🏡 Chore

- **release:** V1.37.3 ([0556423](https://github.com/rrd108/nuxt-users/commit/0556423))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.37.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.37.2...v1.37.3)

### 🩹 Fixes

- Keep session alive in new browser tabs closes #137 ([#137](https://github.com/rrd108/nuxt-users/issues/137))

### 📖 Documentation

- Added llms.txt ([7ceadeb](https://github.com/rrd108/nuxt-users/commit/7ceadeb))
- Update for auto user initialization ([6a97bcc](https://github.com/rrd108/nuxt-users/commit/6a97bcc))

### 🏡 Chore

- **release:** V1.37.2 ([8fa7147](https://github.com/rrd108/nuxt-users/commit/8fa7147))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))
- Kolja Nolte ([@pasathai-org](https://github.com/pasathai-org))

## v1.37.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.37.1...v1.37.2)

### 🩹 Fixes

- Updates default MySQL root password ([38ea927](https://github.com/rrd108/nuxt-users/commit/38ea927))

### 📖 Documentation

- Add info about .env.local ([6026a06](https://github.com/rrd108/nuxt-users/commit/6026a06))
- Add `SECURITY.md` ([a7104dc](https://github.com/rrd108/nuxt-users/commit/a7104dc))

### 🏡 Chore

- Fix release tagging ([9b56a2f](https://github.com/rrd108/nuxt-users/commit/9b56a2f))

### ✅ Tests

- Increase time ([6c8e7b5](https://github.com/rrd108/nuxt-users/commit/6c8e7b5))

### 🤖 CI

- Fixes peer dependency version resolution ([ca6610a](https://github.com/rrd108/nuxt-users/commit/ca6610a))
- Fix: Nuxt 4 app creation in CI ([827ffaf](https://github.com/rrd108/nuxt-users/commit/827ffaf))
- Fix nuxt4 app creation command ([ca8707a](https://github.com/rrd108/nuxt-users/commit/ca8707a))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))
- Kolja Nolte ([@thaikolja](https://github.com/thaikolja))

## v1.37.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.37.0...v1.37.1)

### 🩹 Fixes

- Add text to emojis ([e2e0ad5](https://github.com/rrd108/nuxt-users/commit/e2e0ad5))
- Options merging bug what caused missing migrations error message with mysql ([f2d75ec](https://github.com/rrd108/nuxt-users/commit/f2d75ec))
- Script output ([f478099](https://github.com/rrd108/nuxt-users/commit/f478099))

### 💅 Refactors

- Test scripts for efficiency ([8f0a31a](https://github.com/rrd108/nuxt-users/commit/8f0a31a))

### 📖 Documentation

- Describing using env variables ([f20414f](https://github.com/rrd108/nuxt-users/commit/f20414f))

### 🏡 Chore

- **release:** V1.37.0 ([2f9b2a6](https://github.com/rrd108/nuxt-users/commit/2f9b2a6))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.37.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.36.0...v1.37.0)

### 🚀 Enhancements

- Enhances project info command output ([2d91bd9](https://github.com/rrd108/nuxt-users/commit/2d91bd9))

### 🩹 Fixes

- **deps:** Update nuxtjs monorepo to v4 ([0c4b199](https://github.com/rrd108/nuxt-users/commit/0c4b199))
- Ts errors ([44f5d9e](https://github.com/rrd108/nuxt-users/commit/44f5d9e))
- Add nuxt builder ([aaa8288](https://github.com/rrd108/nuxt-users/commit/aaa8288))
- Ts errors ([d488513](https://github.com/rrd108/nuxt-users/commit/d488513))
- **docs:** Updates last release timestamp ([3d3e0d8](https://github.com/rrd108/nuxt-users/commit/3d3e0d8))
- Add text to emojis ([e2e0ad5](https://github.com/rrd108/nuxt-users/commit/e2e0ad5))
- Options merging bug what caused missing migrations error message with mysql ([f2d75ec](https://github.com/rrd108/nuxt-users/commit/f2d75ec))

### 💅 Refactors

- Test scripts for efficiency ([8f0a31a](https://github.com/rrd108/nuxt-users/commit/8f0a31a))

### 📖 Documentation

- Adds project info command to troubleshooting ([8768090](https://github.com/rrd108/nuxt-users/commit/8768090))

### 🏡 Chore

- Add snyk ([9c932c8](https://github.com/rrd108/nuxt-users/commit/9c932c8))
- Remove unsued import ([04fd61d](https://github.com/rrd108/nuxt-users/commit/04fd61d))
- Package updates ([3173073](https://github.com/rrd108/nuxt-users/commit/3173073))
- **release:** V1.36.0 ([92bb026](https://github.com/rrd108/nuxt-users/commit/92bb026))

### ✅ Tests

- Fix gauth ([b925cf2](https://github.com/rrd108/nuxt-users/commit/b925cf2))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.36.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.35.0...v1.36.0)

### 🚀 Enhancements

- Implement google authentication ([e830872](https://github.com/rrd108/nuxt-users/commit/e830872))
- Add google auth to the playground ([2b43ca0](https://github.com/rrd108/nuxt-users/commit/2b43ca0))
- Add migration ([0280eca](https://github.com/rrd108/nuxt-users/commit/0280eca))
- Unregistered user gets error message ([eefbdf5](https://github.com/rrd108/nuxt-users/commit/eefbdf5))
- Enhances project info command output ([2d91bd9](https://github.com/rrd108/nuxt-users/commit/2d91bd9))

### 🩹 Fixes

- Add api endpoints to public endpoints ([16aefa9](https://github.com/rrd108/nuxt-users/commit/16aefa9))
- Completes Google OAuth user fetch on client ([6c95b94](https://github.com/rrd108/nuxt-users/commit/6c95b94))
- **deps:** Update nuxtjs monorepo to v4 ([0c4b199](https://github.com/rrd108/nuxt-users/commit/0c4b199))
- Ts errors ([44f5d9e](https://github.com/rrd108/nuxt-users/commit/44f5d9e))
- Add nuxt builder ([aaa8288](https://github.com/rrd108/nuxt-users/commit/aaa8288))
- Ts errors ([d488513](https://github.com/rrd108/nuxt-users/commit/d488513))
- **docs:** Updates last release timestamp ([3d3e0d8](https://github.com/rrd108/nuxt-users/commit/3d3e0d8))

### 📖 Documentation

- Adds Google OAuth authentication ([463c19f](https://github.com/rrd108/nuxt-users/commit/463c19f))
- Adds Google OAuth registration ([2e0eebf](https://github.com/rrd108/nuxt-users/commit/2e0eebf))
- Adds project info command to troubleshooting ([8768090](https://github.com/rrd108/nuxt-users/commit/8768090))

### 🏡 Chore

- Remove unused files ([8bd3e58](https://github.com/rrd108/nuxt-users/commit/8bd3e58))
- Replace googleapis package with google-auth ([0e8e3d4](https://github.com/rrd108/nuxt-users/commit/0e8e3d4))
- Fix lint errors ([3ed5bcc](https://github.com/rrd108/nuxt-users/commit/3ed5bcc))
- Update lock ([8cd4a97](https://github.com/rrd108/nuxt-users/commit/8cd4a97))
- **release:** V1.35.0 ([41cb690](https://github.com/rrd108/nuxt-users/commit/41cb690))
- Add snyk ([9c932c8](https://github.com/rrd108/nuxt-users/commit/9c932c8))
- Remove unsued import ([04fd61d](https://github.com/rrd108/nuxt-users/commit/04fd61d))
- Package updates ([3173073](https://github.com/rrd108/nuxt-users/commit/3173073))

### ✅ Tests

- Google OAuth authentication ([7d7bd68](https://github.com/rrd108/nuxt-users/commit/7d7bd68))
- Add oauth flow test ([b805718](https://github.com/rrd108/nuxt-users/commit/b805718))
- Fix db setup ([a097c4a](https://github.com/rrd108/nuxt-users/commit/a097c4a))
- Replace smoke test with middleware test ([7ee1893](https://github.com/rrd108/nuxt-users/commit/7ee1893))
- Add security checks ([a206962](https://github.com/rrd108/nuxt-users/commit/a206962))
- Fix ts errors ([d7e6c61](https://github.com/rrd108/nuxt-users/commit/d7e6c61))
- Fix gauth ([b925cf2](https://github.com/rrd108/nuxt-users/commit/b925cf2))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.35.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.7...v1.35.0)

### 🚀 Enhancements

- Implement google authentication ([e830872](https://github.com/rrd108/nuxt-users/commit/e830872))
- Add google auth to the playground ([2b43ca0](https://github.com/rrd108/nuxt-users/commit/2b43ca0))
- Add migration ([0280eca](https://github.com/rrd108/nuxt-users/commit/0280eca))
- Unregistered user gets error message ([eefbdf5](https://github.com/rrd108/nuxt-users/commit/eefbdf5))

### 🩹 Fixes

- Prevents database connection issues during build ([8a3aa38](https://github.com/rrd108/nuxt-users/commit/8a3aa38))
- Add api endpoints to public endpoints ([16aefa9](https://github.com/rrd108/nuxt-users/commit/16aefa9))
- Completes Google OAuth user fetch on client ([6c95b94](https://github.com/rrd108/nuxt-users/commit/6c95b94))

### 📖 Documentation

- Fix github link ([28662ca](https://github.com/rrd108/nuxt-users/commit/28662ca))
- Adds Google OAuth authentication ([463c19f](https://github.com/rrd108/nuxt-users/commit/463c19f))
- Adds Google OAuth registration ([2e0eebf](https://github.com/rrd108/nuxt-users/commit/2e0eebf))

### 🏡 Chore

- Lint fix ([8d75930](https://github.com/rrd108/nuxt-users/commit/8d75930))
- **release:** V1.34.7 ([b9d061c](https://github.com/rrd108/nuxt-users/commit/b9d061c))
- Remove unused files ([8bd3e58](https://github.com/rrd108/nuxt-users/commit/8bd3e58))
- Replace googleapis package with google-auth ([0e8e3d4](https://github.com/rrd108/nuxt-users/commit/0e8e3d4))
- Fix lint errors ([3ed5bcc](https://github.com/rrd108/nuxt-users/commit/3ed5bcc))
- Update lock ([8cd4a97](https://github.com/rrd108/nuxt-users/commit/8cd4a97))

### ✅ Tests

- Google OAuth authentication ([7d7bd68](https://github.com/rrd108/nuxt-users/commit/7d7bd68))
- Add oauth flow test ([b805718](https://github.com/rrd108/nuxt-users/commit/b805718))
- Fix db setup ([a097c4a](https://github.com/rrd108/nuxt-users/commit/a097c4a))
- Replace smoke test with middleware test ([7ee1893](https://github.com/rrd108/nuxt-users/commit/7ee1893))
- Add security checks ([a206962](https://github.com/rrd108/nuxt-users/commit/a206962))
- Fix ts errors ([d7e6c61](https://github.com/rrd108/nuxt-users/commit/d7e6c61))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.7

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.6...v1.34.7)

### 🩹 Fixes

- Scopes CSS rules to nuxt-users components ([fa98529](https://github.com/rrd108/nuxt-users/commit/fa98529))
- Prevents database connection issues during build ([b80e6c7](https://github.com/rrd108/nuxt-users/commit/b80e6c7))

### 📖 Documentation

- Fix github link ([3bc8e96](https://github.com/rrd108/nuxt-users/commit/3bc8e96))

### 🏡 Chore

- **release:** V1.34.6 ([b84a188](https://github.com/rrd108/nuxt-users/commit/b84a188))
- Lint fix ([5cfb830](https://github.com/rrd108/nuxt-users/commit/5cfb830))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.6

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.5...v1.34.6)

### 🩹 Fixes

- Options hierarchy ([d0e4472](https://github.com/rrd108/nuxt-users/commit/d0e4472))
- Scopes CSS rules to nuxt-users components ([fa98529](https://github.com/rrd108/nuxt-users/commit/fa98529))

### 📖 Documentation

- Add shared database info ([0e02dc2](https://github.com/rrd108/nuxt-users/commit/0e02dc2))

### 🏡 Chore

- **release:** V1.34.5 ([63b4654](https://github.com/rrd108/nuxt-users/commit/63b4654))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.4...v1.34.5)

### 🩹 Fixes

- **deps:** Update nuxtjs monorepo to v3.19.2 ([9963034](https://github.com/rrd108/nuxt-users/commit/9963034))
- Use runtimeconfig for nitro ([346ad0d](https://github.com/rrd108/nuxt-users/commit/346ad0d))
- Options hierarchy ([d0e4472](https://github.com/rrd108/nuxt-users/commit/d0e4472))

### 🏡 Chore

- Fix whitespace ([2e24416](https://github.com/rrd108/nuxt-users/commit/2e24416))
- **release:** V1.34.4 ([3539b93](https://github.com/rrd108/nuxt-users/commit/3539b93))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.3...v1.34.4)

### 🩹 Fixes

- Conflicting runtimeconfig ([563dcca](https://github.com/rrd108/nuxt-users/commit/563dcca))
- Lint errors ([b590e6d](https://github.com/rrd108/nuxt-users/commit/b590e6d))
- **deps:** Update nuxtjs monorepo to v3.19.2 ([9963034](https://github.com/rrd108/nuxt-users/commit/9963034))
- Use runtimeconfig for nitro ([346ad0d](https://github.com/rrd108/nuxt-users/commit/346ad0d))

### 🏡 Chore

- **release:** V1.34.3 ([23b3a30](https://github.com/rrd108/nuxt-users/commit/23b3a30))
- Fix whitespace ([2e24416](https://github.com/rrd108/nuxt-users/commit/2e24416))

### ✅ Tests

- Add for config conflict ([59271e3](https://github.com/rrd108/nuxt-users/commit/59271e3))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.2...v1.34.3)

### 🩹 Fixes

- Remember me closes #3 ([#3](https://github.com/rrd108/nuxt-users/issues/3))
- Hard reload ([187c828](https://github.com/rrd108/nuxt-users/commit/187c828))
- Conflicting runtimeconfig ([563dcca](https://github.com/rrd108/nuxt-users/commit/563dcca))
- Lint errors ([b590e6d](https://github.com/rrd108/nuxt-users/commit/b590e6d))

### 🏡 Chore

- **release:** V1.34.2 ([60d87dc](https://github.com/rrd108/nuxt-users/commit/60d87dc))

### ✅ Tests

- Add for config conflict ([59271e3](https://github.com/rrd108/nuxt-users/commit/59271e3))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.1...v1.34.2)

### 🩹 Fixes

- Remember me closes #3 ([#3](https://github.com/rrd108/nuxt-users/issues/3))

### 💅 Refactors

- Component imports ([5b18736](https://github.com/rrd108/nuxt-users/commit/5b18736))

### 📖 Documentation

- Add getCurrentUser ([bc30658](https://github.com/rrd108/nuxt-users/commit/bc30658))

### 🏡 Chore

- **release:** V1.34.1 ([a335bfc](https://github.com/rrd108/nuxt-users/commit/a335bfc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.34.0...v1.34.1)

### 💅 Refactors

- Component imports ([5b18736](https://github.com/rrd108/nuxt-users/commit/5b18736))

### 🏡 Chore

- **release:** V1.34.0 ([52faf38](https://github.com/rrd108/nuxt-users/commit/52faf38))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.34.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.33.0...v1.34.0)

### 🚀 Enhancements

- Add email confirmation component ([9df6a76](https://github.com/rrd108/nuxt-users/commit/9df6a76))

### 🩹 Fixes

- Register date issue with MySQL ([28a5c00](https://github.com/rrd108/nuxt-users/commit/28a5c00))

### 🏡 Chore

- **release:** V1.33.0 ([df1b1a5](https://github.com/rrd108/nuxt-users/commit/df1b1a5))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.33.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.32.0...v1.33.0)

### 🚀 Enhancements

- Extends NUsersList component with function filters ([be9a730](https://github.com/rrd108/nuxt-users/commit/be9a730))

### 🩹 Fixes

- Register date issue with MySQL ([28a5c00](https://github.com/rrd108/nuxt-users/commit/28a5c00))

### 💅 Refactors

- Remove unused code ([cbff5a0](https://github.com/rrd108/nuxt-users/commit/cbff5a0))

### 🏡 Chore

- **release:** V1.32.0 ([7021fb7](https://github.com/rrd108/nuxt-users/commit/7021fb7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.32.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.31.2...v1.32.0)

### 🚀 Enhancements

- Extends NUsersList component with function filters ([be9a730](https://github.com/rrd108/nuxt-users/commit/be9a730))

### 🩹 Fixes

- Usercard shows action buttons by default ([d824b1e](https://github.com/rrd108/nuxt-users/commit/d824b1e))

### 💅 Refactors

- Remove unused code ([cbff5a0](https://github.com/rrd108/nuxt-users/commit/cbff5a0))

### 🏡 Chore

- **release:** V1.31.2 ([8136322](https://github.com/rrd108/nuxt-users/commit/8136322))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.31.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.31.1...v1.31.2)

### 🩹 Fixes

- Usercard shows action buttons by default ([d824b1e](https://github.com/rrd108/nuxt-users/commit/d824b1e))

### 🏡 Chore

- **release:** V1.31.1 ([da02db7](https://github.com/rrd108/nuxt-users/commit/da02db7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.31.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.31.0...v1.31.1)

### 🩹 Fixes

- Includes scripts directory in the published package ([ceaa188](https://github.com/rrd108/nuxt-users/commit/ceaa188))

### 🏡 Chore

- **release:** V1.31.0 ([21907d3](https://github.com/rrd108/nuxt-users/commit/21907d3))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.31.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.30.0...v1.31.0)

### 🚀 Enhancements

- Extends NUsersList with customizable user actions ([1ea4f61](https://github.com/rrd108/nuxt-users/commit/1ea4f61))
- Adds filtering functionality to user list ([c3d25a9](https://github.com/rrd108/nuxt-users/commit/c3d25a9))

### 🩹 Fixes

- Missing connector.options closes #96 ([#96](https://github.com/rrd108/nuxt-users/issues/96))
- Using user provided properties ([07dd6a2](https://github.com/rrd108/nuxt-users/commit/07dd6a2))
- Typo in file name ([d833e52](https://github.com/rrd108/nuxt-users/commit/d833e52))
- Includes scripts directory in the published package ([ceaa188](https://github.com/rrd108/nuxt-users/commit/ceaa188))

### 🏡 Chore

- **release:** V1.30.0 ([08d081c](https://github.com/rrd108/nuxt-users/commit/08d081c))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.30.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.29.1...v1.30.0)

### 🚀 Enhancements

- Extends NUsersList with customizable user actions ([1ea4f61](https://github.com/rrd108/nuxt-users/commit/1ea4f61))
- Adds filtering functionality to user list ([c3d25a9](https://github.com/rrd108/nuxt-users/commit/c3d25a9))

### 🩹 Fixes

- Add missing endpoint ([a0a371c](https://github.com/rrd108/nuxt-users/commit/a0a371c))
- Auto whitelist /me endpoint ([5453da9](https://github.com/rrd108/nuxt-users/commit/5453da9))
- Check peer dependencies on install ([9e6d596](https://github.com/rrd108/nuxt-users/commit/9e6d596))
- Missing connector.options closes #96 ([#96](https://github.com/rrd108/nuxt-users/issues/96))
- Using user provided properties ([07dd6a2](https://github.com/rrd108/nuxt-users/commit/07dd6a2))

### 🏡 Chore

- **release:** V1.29.1 ([b8f72c2](https://github.com/rrd108/nuxt-users/commit/b8f72c2))
- Change console.logs ([7918808](https://github.com/rrd108/nuxt-users/commit/7918808))

### ✅ Tests

- Add integration tests runner ([e6cfbfb](https://github.com/rrd108/nuxt-users/commit/e6cfbfb))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.29.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.29.0...v1.29.1)

### 🩹 Fixes

- Missing server middleware ([50e22d5](https://github.com/rrd108/nuxt-users/commit/50e22d5))
- Auto whitelist urls on register ([8a05dab](https://github.com/rrd108/nuxt-users/commit/8a05dab))
- Add missing endpoint ([a0a371c](https://github.com/rrd108/nuxt-users/commit/a0a371c))
- Auto whitelist /me endpoint ([5453da9](https://github.com/rrd108/nuxt-users/commit/5453da9))

### 🏡 Chore

- Lint fixes ([bf5786f](https://github.com/rrd108/nuxt-users/commit/bf5786f))
- **release:** V1.29.0 ([b468e52](https://github.com/rrd108/nuxt-users/commit/b468e52))

### ✅ Tests

- Add integration tests runner ([e6cfbfb](https://github.com/rrd108/nuxt-users/commit/e6cfbfb))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.29.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.28.2...v1.29.0)

### 🚀 Enhancements

- Implement register functionality ([8ea4f89](https://github.com/rrd108/nuxt-users/commit/8ea4f89))

### 🩹 Fixes

- Lost reactivity for user ([742cd1e](https://github.com/rrd108/nuxt-users/commit/742cd1e))
- Types and test ([db71fe4](https://github.com/rrd108/nuxt-users/commit/db71fe4))
- Type annotations ([d4a408b](https://github.com/rrd108/nuxt-users/commit/d4a408b))
- Missing server middleware ([50e22d5](https://github.com/rrd108/nuxt-users/commit/50e22d5))
- Auto whitelist urls on register ([8a05dab](https://github.com/rrd108/nuxt-users/commit/8a05dab))

### 🏡 Chore

- Remove login from example ([8d4611a](https://github.com/rrd108/nuxt-users/commit/8d4611a))
- **release:** V1.28.2 ([b1e25cc](https://github.com/rrd108/nuxt-users/commit/b1e25cc))
- Fix linting issues ([7e45645](https://github.com/rrd108/nuxt-users/commit/7e45645))
- Lint fixes ([bf5786f](https://github.com/rrd108/nuxt-users/commit/bf5786f))

### ✅ Tests

- Add test for register ([ac29f3a](https://github.com/rrd108/nuxt-users/commit/ac29f3a))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.28.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.28.1...v1.28.2)

### 🩹 Fixes

- Lost reactivity ([8049526](https://github.com/rrd108/nuxt-users/commit/8049526))
- Lost reactivity for user ([742cd1e](https://github.com/rrd108/nuxt-users/commit/742cd1e))

### 🏡 Chore

- Rename default to users ([4f5345a](https://github.com/rrd108/nuxt-users/commit/4f5345a))
- Change info comment ([56c3d35](https://github.com/rrd108/nuxt-users/commit/56c3d35))
- Comment out ([2534222](https://github.com/rrd108/nuxt-users/commit/2534222))
- Remove unsused import ([cddaf9c](https://github.com/rrd108/nuxt-users/commit/cddaf9c))
- **release:** V1.28.1 ([d7d33d2](https://github.com/rrd108/nuxt-users/commit/d7d33d2))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.28.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.28.0...v1.28.1)

### 🩹 Fixes

- Composables are initialized on mount ([b25eb95](https://github.com/rrd108/nuxt-users/commit/b25eb95))
- Lost reactivity ([8049526](https://github.com/rrd108/nuxt-users/commit/8049526))

### 🏡 Chore

- **release:** V1.28.0 ([4f6370d](https://github.com/rrd108/nuxt-users/commit/4f6370d))
- Rename default to users ([4f5345a](https://github.com/rrd108/nuxt-users/commit/4f5345a))
- Change info comment ([56c3d35](https://github.com/rrd108/nuxt-users/commit/56c3d35))
- Comment out ([2534222](https://github.com/rrd108/nuxt-users/commit/2534222))
- Remove unsused import ([cddaf9c](https://github.com/rrd108/nuxt-users/commit/cddaf9c))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.28.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.27.0...v1.28.0)

### 🚀 Enhancements

- Expose useUsers composable ([485d81c](https://github.com/rrd108/nuxt-users/commit/485d81c))

### 🩹 Fixes

- Composables are initialized on mount ([b25eb95](https://github.com/rrd108/nuxt-users/commit/b25eb95))

### 🏡 Chore

- **release:** V1.27.0 ([195a5b7](https://github.com/rrd108/nuxt-users/commit/195a5b7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.27.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.26.0...v1.27.0)

### 🚀 Enhancements

- Emit error ([0818b80](https://github.com/rrd108/nuxt-users/commit/0818b80))
- Expose useUsers composable ([485d81c](https://github.com/rrd108/nuxt-users/commit/485d81c))

### 🏡 Chore

- **release:** V1.26.0 ([3f90a9c](https://github.com/rrd108/nuxt-users/commit/3f90a9c))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.26.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.25.0...v1.26.0)

### 🚀 Enhancements

- Use soft delete by default ([5c9f0da](https://github.com/rrd108/nuxt-users/commit/5c9f0da))
- Emit error ([0818b80](https://github.com/rrd108/nuxt-users/commit/0818b80))

### 🏡 Chore

- **release:** V1.25.0 ([20be66a](https://github.com/rrd108/nuxt-users/commit/20be66a))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.25.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.24.0...v1.25.0)

### 🚀 Enhancements

- Remove user form view on deletion ([2066238](https://github.com/rrd108/nuxt-users/commit/2066238))
- Use soft delete by default ([5c9f0da](https://github.com/rrd108/nuxt-users/commit/5c9f0da))

### 🏡 Chore

- **release:** V1.24.0 ([ca9ee73](https://github.com/rrd108/nuxt-users/commit/ca9ee73))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.24.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.23.1...v1.24.0)

### 🚀 Enhancements

- Remove user form view on deletion ([2066238](https://github.com/rrd108/nuxt-users/commit/2066238))

### 🩹 Fixes

- User patch sql error ([aa506dd](https://github.com/rrd108/nuxt-users/commit/aa506dd))

### 🏡 Chore

- **release:** V1.23.1 ([9b2ed06](https://github.com/rrd108/nuxt-users/commit/9b2ed06))

### ✅ Tests

- New test script added ([618b8dc](https://github.com/rrd108/nuxt-users/commit/618b8dc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.23.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.23.0...v1.23.1)

### 🩹 Fixes

- User patch sql error ([aa506dd](https://github.com/rrd108/nuxt-users/commit/aa506dd))

### 💅 Refactors

- Change css class name ([1bc28ba](https://github.com/rrd108/nuxt-users/commit/1bc28ba))

### ✅ Tests

- New test script added ([618b8dc](https://github.com/rrd108/nuxt-users/commit/618b8dc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.23.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.22.0...v1.23.0)

### 🚀 Enhancements

- Password reset url is configurable ([0a3d443](https://github.com/rrd108/nuxt-users/commit/0a3d443))
- Adds programmatic access control ([8bb517a](https://github.com/rrd108/nuxt-users/commit/8bb517a))

### 💅 Refactors

- Vue SFC type resolution during module build ([533fa36](https://github.com/rrd108/nuxt-users/commit/533fa36))

### 📖 Documentation

- Reset-password page info added ([9b4e6c2](https://github.com/rrd108/nuxt-users/commit/9b4e6c2))

### 🏡 Chore

- Update ip ([3139eab](https://github.com/rrd108/nuxt-users/commit/3139eab))
- Removes unused import ([61089b4](https://github.com/rrd108/nuxt-users/commit/61089b4))
- Unused imort removed ([3f3012f](https://github.com/rrd108/nuxt-users/commit/3f3012f))
- Remove unsued import ([ae1f4e3](https://github.com/rrd108/nuxt-users/commit/ae1f4e3))
- **release:** V1.22.0 ([914844f](https://github.com/rrd108/nuxt-users/commit/914844f))

### ✅ Tests

- Fix test cases ([844c3a7](https://github.com/rrd108/nuxt-users/commit/844c3a7))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.22.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.21.0...v1.22.0)

### 🚀 Enhancements

- Password reset url is configurable ([0a3d443](https://github.com/rrd108/nuxt-users/commit/0a3d443))

### 🩹 Fixes

- Imports setup ([dd8e8df](https://github.com/rrd108/nuxt-users/commit/dd8e8df))

### 💅 Refactors

- Vue SFC type resolution during module build ([533fa36](https://github.com/rrd108/nuxt-users/commit/533fa36))

### 🏡 Chore

- Remove unused file ([14bea18](https://github.com/rrd108/nuxt-users/commit/14bea18))
- Lint fix ([a11887b](https://github.com/rrd108/nuxt-users/commit/a11887b))
- **release:** V1.21.0 ([3eb08bd](https://github.com/rrd108/nuxt-users/commit/3eb08bd))
- Update ip ([3139eab](https://github.com/rrd108/nuxt-users/commit/3139eab))
- Removes unused import ([61089b4](https://github.com/rrd108/nuxt-users/commit/61089b4))
- Unused imort removed ([3f3012f](https://github.com/rrd108/nuxt-users/commit/3f3012f))
- Remove unsued import ([ae1f4e3](https://github.com/rrd108/nuxt-users/commit/ae1f4e3))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.21.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.18.0...v1.21.0)

### 🚀 Enhancements

- Handle forgot password ([e9a90b6](https://github.com/rrd108/nuxt-users/commit/e9a90b6))

### 🩹 Fixes

- Updates build command to include stub generation ([c36ac34](https://github.com/rrd108/nuxt-users/commit/c36ac34))
- Improves database connection handling ([3982c0c](https://github.com/rrd108/nuxt-users/commit/3982c0c))
- Imports setup ([dd8e8df](https://github.com/rrd108/nuxt-users/commit/dd8e8df))

### 💅 Refactors

- Imports ([c5723f9](https://github.com/rrd108/nuxt-users/commit/c5723f9))
- Utils directory and fixes import paths ([7dd48f6](https://github.com/rrd108/nuxt-users/commit/7dd48f6))

### 📖 Documentation

- Reorganizes structure ([bd710cd](https://github.com/rrd108/nuxt-users/commit/bd710cd))

### 🏡 Chore

- **release:** V1.18.0 ([9f1cdfb](https://github.com/rrd108/nuxt-users/commit/9f1cdfb))
- **release:** V1.19.0 ([ac2d375](https://github.com/rrd108/nuxt-users/commit/ac2d375))
- **release:** V1.20.0 ([1186e63](https://github.com/rrd108/nuxt-users/commit/1186e63))
- Remove unused file ([14bea18](https://github.com/rrd108/nuxt-users/commit/14bea18))
- Lint fix ([a11887b](https://github.com/rrd108/nuxt-users/commit/a11887b))

### ✅ Tests

- **ci:** Fix postgres fail on ([4a1a092](https://github.com/rrd108/nuxt-users/commit/4a1a092))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.20.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.18.0...v1.20.0)

### 🚀 Enhancements

- Handle forgot password ([e9a90b6](https://github.com/rrd108/nuxt-users/commit/e9a90b6))

### 🩹 Fixes

- Updates build command to include stub generation ([c36ac34](https://github.com/rrd108/nuxt-users/commit/c36ac34))

### 💅 Refactors

- Imports ([c5723f9](https://github.com/rrd108/nuxt-users/commit/c5723f9))
- Utils directory and fixes import paths ([7dd48f6](https://github.com/rrd108/nuxt-users/commit/7dd48f6))

### 📖 Documentation

- Reorganizes structure ([bd710cd](https://github.com/rrd108/nuxt-users/commit/bd710cd))

### 🏡 Chore

- **release:** V1.18.0 ([9f1cdfb](https://github.com/rrd108/nuxt-users/commit/9f1cdfb))
- **release:** V1.19.0 ([ac2d375](https://github.com/rrd108/nuxt-users/commit/ac2d375))

### ✅ Tests

- **ci:** Fix postgres fail on ([4a1a092](https://github.com/rrd108/nuxt-users/commit/4a1a092))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.19.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.18.0...v1.19.0)

### 🚀 Enhancements

- Handle forgot password ([e9a90b6](https://github.com/rrd108/nuxt-users/commit/e9a90b6))

### 🩹 Fixes

- Updates build command to include stub generation ([c36ac34](https://github.com/rrd108/nuxt-users/commit/c36ac34))

### 💅 Refactors

- Imports ([c5723f9](https://github.com/rrd108/nuxt-users/commit/c5723f9))
- Utils directory and fixes import paths ([7dd48f6](https://github.com/rrd108/nuxt-users/commit/7dd48f6))

### 📖 Documentation

- Reorganizes structure ([bd710cd](https://github.com/rrd108/nuxt-users/commit/bd710cd))

### 🏡 Chore

- **release:** V1.18.0 ([9f1cdfb](https://github.com/rrd108/nuxt-users/commit/9f1cdfb))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.18.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.17.3...v1.18.0)

### 🚀 Enhancements

- Handle forgot password ([e9a90b6](https://github.com/rrd108/nuxt-users/commit/e9a90b6))

### 🩹 Fixes

- Cli version ([586194f](https://github.com/rrd108/nuxt-users/commit/586194f))
- Use runtime config for password reset link ([f462f64](https://github.com/rrd108/nuxt-users/commit/f462f64))

### 💅 Refactors

- Imports ([c5723f9](https://github.com/rrd108/nuxt-users/commit/c5723f9))

### 📖 Documentation

- Reorganizes structure ([bd710cd](https://github.com/rrd108/nuxt-users/commit/bd710cd))

### 🏡 Chore

- **release:** V1.17.3 ([29f0dbc](https://github.com/rrd108/nuxt-users/commit/29f0dbc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.17.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.17.2...v1.17.3)

### 🩹 Fixes

- Cli version mismatch ([86d49c4](https://github.com/rrd108/nuxt-users/commit/86d49c4))
- Import paths and exports types ([16b5a28](https://github.com/rrd108/nuxt-users/commit/16b5a28))
- Cli version ([586194f](https://github.com/rrd108/nuxt-users/commit/586194f))
- Use runtime config for password reset link ([f462f64](https://github.com/rrd108/nuxt-users/commit/f462f64))

### 🏡 Chore

- **release:** V1.17.2 ([f640ba2](https://github.com/rrd108/nuxt-users/commit/f640ba2))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.17.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.17.1...v1.17.2)

### 🩹 Fixes

- Component type import errors ([b1e7329](https://github.com/rrd108/nuxt-users/commit/b1e7329))
- Import errors ([3e7f99a](https://github.com/rrd108/nuxt-users/commit/3e7f99a))
- Cli version mismatch ([86d49c4](https://github.com/rrd108/nuxt-users/commit/86d49c4))
- Import paths and exports types ([16b5a28](https://github.com/rrd108/nuxt-users/commit/16b5a28))

### 🏡 Chore

- Bump version number ([7d48235](https://github.com/rrd108/nuxt-users/commit/7d48235))
- **release:** V1.17.1 ([d1ae8fd](https://github.com/rrd108/nuxt-users/commit/d1ae8fd))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.17.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.17.0...v1.17.1)

### 🩹 Fixes

- Component type import errors ([b1e7329](https://github.com/rrd108/nuxt-users/commit/b1e7329))
- Import errors ([3e7f99a](https://github.com/rrd108/nuxt-users/commit/3e7f99a))

### 💅 Refactors

- Prefix css variables ([556bd1e](https://github.com/rrd108/nuxt-users/commit/556bd1e))

### 🏡 Chore

- Remove unused css vars ([4add3c4](https://github.com/rrd108/nuxt-users/commit/4add3c4))
- **release:** V1.17.0 ([c06f70d](https://github.com/rrd108/nuxt-users/commit/c06f70d))
- Bump version number ([7d48235](https://github.com/rrd108/nuxt-users/commit/7d48235))

### ✅ Tests

- Fix for postgres ([2d60019](https://github.com/rrd108/nuxt-users/commit/2d60019))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.17.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.16.0...v1.17.0)

### 🚀 Enhancements

- Add inactive user functionality ([67f8fbe](https://github.com/rrd108/nuxt-users/commit/67f8fbe))

### 💅 Refactors

- Prefix css variables ([556bd1e](https://github.com/rrd108/nuxt-users/commit/556bd1e))

### 🏡 Chore

- Fixes formatting issue in test file ([bfdc4d2](https://github.com/rrd108/nuxt-users/commit/bfdc4d2))
- **release:** V1.16.0 ([aceb56d](https://github.com/rrd108/nuxt-users/commit/aceb56d))
- Bump version number ([8f726d4](https://github.com/rrd108/nuxt-users/commit/8f726d4))
- Remove unused css vars ([4add3c4](https://github.com/rrd108/nuxt-users/commit/4add3c4))

### ✅ Tests

- Fix failing test ([4a0f9e4](https://github.com/rrd108/nuxt-users/commit/4a0f9e4))
- Fix postgres connection error ([eae0b33](https://github.com/rrd108/nuxt-users/commit/eae0b33))
- Fix for postgres ([2d60019](https://github.com/rrd108/nuxt-users/commit/2d60019))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.16.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.5...v1.16.0)

### 🚀 Enhancements

- Add inactive user functionality ([67f8fbe](https://github.com/rrd108/nuxt-users/commit/67f8fbe))

### 🩹 Fixes

- Exposed server utils ([abe8f20](https://github.com/rrd108/nuxt-users/commit/abe8f20))

### 💅 Refactors

- Exports ([db41f7c](https://github.com/rrd108/nuxt-users/commit/db41f7c))

### 🏡 Chore

- **release:** V1.15.5 ([8e9e665](https://github.com/rrd108/nuxt-users/commit/8e9e665))
- Fixes formatting issue in test file ([bfdc4d2](https://github.com/rrd108/nuxt-users/commit/bfdc4d2))

### ✅ Tests

- Fix failing test ([4a0f9e4](https://github.com/rrd108/nuxt-users/commit/4a0f9e4))
- Fix postgres connection error ([eae0b33](https://github.com/rrd108/nuxt-users/commit/eae0b33))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.4...v1.15.5)

### 🩹 Fixes

- Duplicated imports error ([99359f6](https://github.com/rrd108/nuxt-users/commit/99359f6))
- Exposed server utils ([abe8f20](https://github.com/rrd108/nuxt-users/commit/abe8f20))

### 💅 Refactors

- Exports ([db41f7c](https://github.com/rrd108/nuxt-users/commit/db41f7c))

### 🏡 Chore

- Remove false info from docs ([e338417](https://github.com/rrd108/nuxt-users/commit/e338417))
- **release:** V1.15.4 ([4bedbaa](https://github.com/rrd108/nuxt-users/commit/4bedbaa))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.3...v1.15.4)

### 🩹 Fixes

- Duplicated imports error ([99359f6](https://github.com/rrd108/nuxt-users/commit/99359f6))

### 💅 Refactors

- Server utilities path ([f812135](https://github.com/rrd108/nuxt-users/commit/f812135))

### 🏡 Chore

- **release:** V1.15.3 ([7fb6d2a](https://github.com/rrd108/nuxt-users/commit/7fb6d2a))
- Remove false info from docs ([e338417](https://github.com/rrd108/nuxt-users/commit/e338417))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.2...v1.15.3)

### 🩹 Fixes

- Add export ([90ce9b0](https://github.com/rrd108/nuxt-users/commit/90ce9b0))
- Dynamic imports ([26ff073](https://github.com/rrd108/nuxt-users/commit/26ff073))

### 💅 Refactors

- Server utilities path ([f812135](https://github.com/rrd108/nuxt-users/commit/f812135))

### 🏡 Chore

- **release:** V1.15.2 ([67a71fb](https://github.com/rrd108/nuxt-users/commit/67a71fb))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.1...v1.15.2)

### 🩹 Fixes

- Import path ([1d1013e](https://github.com/rrd108/nuxt-users/commit/1d1013e))
- Add export ([90ce9b0](https://github.com/rrd108/nuxt-users/commit/90ce9b0))
- Dynamic imports ([26ff073](https://github.com/rrd108/nuxt-users/commit/26ff073))

### 🏡 Chore

- **release:** V1.15.1 ([214661b](https://github.com/rrd108/nuxt-users/commit/214661b))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.15.0...v1.15.1)

### 🩹 Fixes

- Import path ([1d1013e](https://github.com/rrd108/nuxt-users/commit/1d1013e))

### 💅 Refactors

- GetCurrentUser from a utility to a composable ([10149d2](https://github.com/rrd108/nuxt-users/commit/10149d2))

### 🏡 Chore

- Fix whitespace ([517d60d](https://github.com/rrd108/nuxt-users/commit/517d60d))
- **release:** V1.15.0 ([2cc5d6a](https://github.com/rrd108/nuxt-users/commit/2cc5d6a))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.15.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.14.0...v1.15.0)

### 🚀 Enhancements

- Add getCurrentUser utility ([0096fb2](https://github.com/rrd108/nuxt-users/commit/0096fb2))

### 💅 Refactors

- GetCurrentUser from a utility to a composable ([10149d2](https://github.com/rrd108/nuxt-users/commit/10149d2))

### 🏡 Chore

- **release:** V1.14.0 ([6c32154](https://github.com/rrd108/nuxt-users/commit/6c32154))
- Fix whitespace ([517d60d](https://github.com/rrd108/nuxt-users/commit/517d60d))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.14.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.13.0...v1.14.0)

### 🚀 Enhancements

- Add getCurrentUser utility ([0096fb2](https://github.com/rrd108/nuxt-users/commit/0096fb2))

### 🏡 Chore

- **release:** V1.13.0 ([a542d33](https://github.com/rrd108/nuxt-users/commit/a542d33))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.13.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.12.0...v1.13.0)

### 🚀 Enhancements

- Enhances user management and login flow ([894563a](https://github.com/rrd108/nuxt-users/commit/894563a))
- Implement new components ([87689c9](https://github.com/rrd108/nuxt-users/commit/87689c9))
- Define allowed HTTP methods for api endpoints permissions ([7feca0a](https://github.com/rrd108/nuxt-users/commit/7feca0a))
- New api endpoint for user edit own data is added ([3bd13f9](https://github.com/rrd108/nuxt-users/commit/3bd13f9))

### 🩹 Fixes

- Authorization middleware for API routes closes #76 ([#76](https://github.com/rrd108/nuxt-users/issues/76))
- (temporary) strange test failing ([ff8c376](https://github.com/rrd108/nuxt-users/commit/ff8c376))

### 💅 Refactors

- Component names ([159f334](https://github.com/rrd108/nuxt-users/commit/159f334))
- Css classes renamed, removed or added ([c5c3334](https://github.com/rrd108/nuxt-users/commit/c5c3334))
- Remove unused css ([7abc8a5](https://github.com/rrd108/nuxt-users/commit/7abc8a5))

### 🏡 Chore

- **release:** V1.12.0 ([0727c0f](https://github.com/rrd108/nuxt-users/commit/0727c0f))

### ✅ Tests

- Fix ([cbf300c](https://github.com/rrd108/nuxt-users/commit/cbf300c))
- Fix failing test ([3973eec](https://github.com/rrd108/nuxt-users/commit/3973eec))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.12.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.11.0...v1.12.0)

### 🚀 Enhancements

- Enhances user management and login flow ([894563a](https://github.com/rrd108/nuxt-users/commit/894563a))
- Implement new components ([87689c9](https://github.com/rrd108/nuxt-users/commit/87689c9))

### 🩹 Fixes

- Authorization middleware for API routes closes #76 ([#76](https://github.com/rrd108/nuxt-users/issues/76))
- (temporary) strange test failing ([ff8c376](https://github.com/rrd108/nuxt-users/commit/ff8c376))

### 💅 Refactors

- Component names ([159f334](https://github.com/rrd108/nuxt-users/commit/159f334))
- Css classes renamed, removed or added ([c5c3334](https://github.com/rrd108/nuxt-users/commit/c5c3334))
- Remove unused css ([7abc8a5](https://github.com/rrd108/nuxt-users/commit/7abc8a5))

### 🏡 Chore

- Bump version number ([5045086](https://github.com/rrd108/nuxt-users/commit/5045086))

### ✅ Tests

- Fix ([cbf300c](https://github.com/rrd108/nuxt-users/commit/cbf300c))
- Fix failing test ([3973eec](https://github.com/rrd108/nuxt-users/commit/3973eec))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.11.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.9.0...v1.11.0)

### 🚀 Enhancements

- Add user CRUD API endpoints ([8cf5e0a](https://github.com/rrd108/nuxt-users/commit/8cf5e0a))
- Add user API endpoints ([05f326e](https://github.com/rrd108/nuxt-users/commit/05f326e))

### 💅 Refactors

- API endpoints ([784dca4](https://github.com/rrd108/nuxt-users/commit/784dca4))

### 🏡 Chore

- **release:** V1.10.0 ([d6100db](https://github.com/rrd108/nuxt-users/commit/d6100db))

### ✅ Tests

- Skip for jiti error ([ce562c5](https://github.com/rrd108/nuxt-users/commit/ce562c5))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.10.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.9.0...v1.10.0)

### 🚀 Enhancements

- Add user CRUD API endpoints ([8cf5e0a](https://github.com/rrd108/nuxt-users/commit/8cf5e0a))
- Add user API endpoints ([05f326e](https://github.com/rrd108/nuxt-users/commit/05f326e))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v2.0.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.5...v2.0.0)

### 🚀 Enhancements

- ⚠️  Export TypeScript types and utilities for consumers ([729d961](https://github.com/rrd108/nuxt-users/commit/729d961))
- Add getLastLoginTime function to track user login activity ([001d4f2](https://github.com/rrd108/nuxt-users/commit/001d4f2))

### 🏡 Chore

- Fix lint ([beb3e43](https://github.com/rrd108/nuxt-users/commit/beb3e43))
- **release:** V1.8.5 ([403cbd3](https://github.com/rrd108/nuxt-users/commit/403cbd3))

### 🎨 Styles

- Fix code formatting and remove trailing whitespace ([ea07a3c](https://github.com/rrd108/nuxt-users/commit/ea07a3c))

#### ⚠️ Breaking Changes

- ⚠️  Export TypeScript types and utilities for consumers ([729d961](https://github.com/rrd108/nuxt-users/commit/729d961))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.4...v1.8.5)

### 🩹 Fixes

- Database sharing feature ([3a2e12f](https://github.com/rrd108/nuxt-users/commit/3a2e12f))

### 🏡 Chore

- **release:** V1.8.4 ([ab7fa92](https://github.com/rrd108/nuxt-users/commit/ab7fa92))
- Fix lint ([beb3e43](https://github.com/rrd108/nuxt-users/commit/beb3e43))

### ✅ Tests

- Add to check cli error ([fd338ca](https://github.com/rrd108/nuxt-users/commit/fd338ca))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.3...v1.8.4)

### 🩹 Fixes

- Adds post-build script execution ([73a4c76](https://github.com/rrd108/nuxt-users/commit/73a4c76))

### 🏡 Chore

- **release:** V1.8.3 ([fd3b973](https://github.com/rrd108/nuxt-users/commit/fd3b973))

### ✅ Tests

- Add to check cli error ([fd338ca](https://github.com/rrd108/nuxt-users/commit/fd338ca))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.2...v1.8.3)

### 🩹 Fixes

- **cli:** Module resolution for CLI and package exports ([697efa2](https://github.com/rrd108/nuxt-users/commit/697efa2))
- Lint errors ([7713acf](https://github.com/rrd108/nuxt-users/commit/7713acf))
- Adds post-build script execution ([73a4c76](https://github.com/rrd108/nuxt-users/commit/73a4c76))

### 🏡 Chore

- **release:** V1.8.2 ([02aa056](https://github.com/rrd108/nuxt-users/commit/02aa056))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.1...v1.8.2)

### 🩹 Fixes

- **cli:** Module resolution for CLI and package exports ([697efa2](https://github.com/rrd108/nuxt-users/commit/697efa2))
- Lint errors ([7713acf](https://github.com/rrd108/nuxt-users/commit/7713acf))

### 🏡 Chore

- **release:** V1.8.1 ([698c6cc](https://github.com/rrd108/nuxt-users/commit/698c6cc))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.8.0...v1.8.1)

### 🩹 Fixes

- **cli:** Commands to use nuxt-users package ([b435f7c](https://github.com/rrd108/nuxt-users/commit/b435f7c))

### 🏡 Chore

- **release:** V1.8.0 ([00d60cc](https://github.com/rrd108/nuxt-users/commit/00d60cc))

### ✅ Tests

- Refactors test mocks for clarity ([1343482](https://github.com/rrd108/nuxt-users/commit/1343482))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.8.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.7...v1.8.0)

### 🚀 Enhancements

- Implement RBAC closes #55 ([#55](https://github.com/rrd108/nuxt-users/issues/55))

### 🩹 Fixes

- Type errors ([c403645](https://github.com/rrd108/nuxt-users/commit/c403645))
- **ci:** Incorrect version ([f504cf9](https://github.com/rrd108/nuxt-users/commit/f504cf9))
- **cli:** Commands to use nuxt-users package ([b435f7c](https://github.com/rrd108/nuxt-users/commit/b435f7c))

### 💅 Refactors

- Token cleanup task and middleware ([d47a4a5](https://github.com/rrd108/nuxt-users/commit/d47a4a5))
- Renames `useAuth` to `useAuthentication` ([e611e62](https://github.com/rrd108/nuxt-users/commit/e611e62))

### 🏡 Chore

- **release:** V1.6.7 ([def2d5c](https://github.com/rrd108/nuxt-users/commit/def2d5c))
- Bump cli version number ([b4daec6](https://github.com/rrd108/nuxt-users/commit/b4daec6))
- Fix for linter ([ce1db37](https://github.com/rrd108/nuxt-users/commit/ce1db37))
- **release:** V1.7.0 ([967403d](https://github.com/rrd108/nuxt-users/commit/967403d))

### ✅ Tests

- Remove unused test ([3dc23ad](https://github.com/rrd108/nuxt-users/commit/3dc23ad))
- Fix response ([db3b03c](https://github.com/rrd108/nuxt-users/commit/db3b03c))
- Fix mysql field type ([2faf0c6](https://github.com/rrd108/nuxt-users/commit/2faf0c6))
- Refactors test mocks for clarity ([1343482](https://github.com/rrd108/nuxt-users/commit/1343482))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.7.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.7...v1.7.0)

### 🚀 Enhancements

- Implement RBAC closes #55 ([#55](https://github.com/rrd108/nuxt-users/issues/55))

### 🩹 Fixes

- Type errors ([c403645](https://github.com/rrd108/nuxt-users/commit/c403645))

### 💅 Refactors

- Token cleanup task and middleware ([d47a4a5](https://github.com/rrd108/nuxt-users/commit/d47a4a5))
- Renames `useAuth` to `useAuthentication` ([e611e62](https://github.com/rrd108/nuxt-users/commit/e611e62))

### 🏡 Chore

- **release:** V1.6.7 ([def2d5c](https://github.com/rrd108/nuxt-users/commit/def2d5c))
- Bump cli version number ([b4daec6](https://github.com/rrd108/nuxt-users/commit/b4daec6))
- Fix for linter ([ce1db37](https://github.com/rrd108/nuxt-users/commit/ce1db37))

### ✅ Tests

- Remove unused test ([3dc23ad](https://github.com/rrd108/nuxt-users/commit/3dc23ad))
- Fix response ([db3b03c](https://github.com/rrd108/nuxt-users/commit/db3b03c))
- Fix mysql field type ([2faf0c6](https://github.com/rrd108/nuxt-users/commit/2faf0c6))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.7

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.6...v1.6.7)

### 🩹 Fixes

- Authentication middleware logic ([18a3bb5](https://github.com/rrd108/nuxt-users/commit/18a3bb5))
- Password validation and UI ([07b44b3](https://github.com/rrd108/nuxt-users/commit/07b44b3))
- Type errors ([c403645](https://github.com/rrd108/nuxt-users/commit/c403645))

### 💅 Refactors

- API routes ([3c7603f](https://github.com/rrd108/nuxt-users/commit/3c7603f))
- Authentication components and logic ([4da544f](https://github.com/rrd108/nuxt-users/commit/4da544f))
- Token cleanup task and middleware ([d47a4a5](https://github.com/rrd108/nuxt-users/commit/d47a4a5))

### 🏡 Chore

- **release:** V1.6.6 ([7b37694](https://github.com/rrd108/nuxt-users/commit/7b37694))

### ✅ Tests

- Fix mock ([791dc94](https://github.com/rrd108/nuxt-users/commit/791dc94))
- Adds unit tests for auth API endpoints ([d844630](https://github.com/rrd108/nuxt-users/commit/d844630))
- Remove unused test ([3dc23ad](https://github.com/rrd108/nuxt-users/commit/3dc23ad))
- Fix response ([db3b03c](https://github.com/rrd108/nuxt-users/commit/db3b03c))
- Fix mysql field type ([2faf0c6](https://github.com/rrd108/nuxt-users/commit/2faf0c6))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.6

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.5...v1.6.6)

### 🩹 Fixes

- Authentication middleware ([c7de8a4](https://github.com/rrd108/nuxt-users/commit/c7de8a4))
- Lint and type errors ([dd6ee40](https://github.com/rrd108/nuxt-users/commit/dd6ee40))
- Type errors ([65c81fb](https://github.com/rrd108/nuxt-users/commit/65c81fb))
- **cli:** Updates CLI version dynamically ([1cca13a](https://github.com/rrd108/nuxt-users/commit/1cca13a))
- Authentication middleware logic ([18a3bb5](https://github.com/rrd108/nuxt-users/commit/18a3bb5))
- Password validation and UI ([07b44b3](https://github.com/rrd108/nuxt-users/commit/07b44b3))

### 💅 Refactors

- API routes ([3c7603f](https://github.com/rrd108/nuxt-users/commit/3c7603f))
- Authentication components and logic ([4da544f](https://github.com/rrd108/nuxt-users/commit/4da544f))

### 🏡 Chore

- **release:** V1.6.5 ([f35e526](https://github.com/rrd108/nuxt-users/commit/f35e526))

### ✅ Tests

- Fix mock ([791dc94](https://github.com/rrd108/nuxt-users/commit/791dc94))
- Adds unit tests for auth API endpoints ([d844630](https://github.com/rrd108/nuxt-users/commit/d844630))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.4...v1.6.5)

### 🩹 Fixes

- Authentication middleware ([c7de8a4](https://github.com/rrd108/nuxt-users/commit/c7de8a4))
- Lint and type errors ([dd6ee40](https://github.com/rrd108/nuxt-users/commit/dd6ee40))
- Type errors ([65c81fb](https://github.com/rrd108/nuxt-users/commit/65c81fb))

### 🏡 Chore

- Fix formatting ([fdec442](https://github.com/rrd108/nuxt-users/commit/fdec442))
- **release:** V1.6.4 ([c395d20](https://github.com/rrd108/nuxt-users/commit/c395d20))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.3...v1.6.4)

### 💅 Refactors

- Move utils to runtime/server ([78a5b50](https://github.com/rrd108/nuxt-users/commit/78a5b50))

### 🏡 Chore

- **release:** V1.6.3 ([365cfe2](https://github.com/rrd108/nuxt-users/commit/365cfe2))
- Fix formatting ([fdec442](https://github.com/rrd108/nuxt-users/commit/fdec442))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.2...v1.6.3)

### 🩹 Fixes

- Import paths ([ab7f530](https://github.com/rrd108/nuxt-users/commit/ab7f530))

### 🏡 Chore

- **release:** V1.6.2 ([e000fad](https://github.com/rrd108/nuxt-users/commit/e000fad))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.1...v1.6.2)

### 🩹 Fixes

- Exports `getCurrentUserFromToken` from utils index ([5c67e24](https://github.com/rrd108/nuxt-users/commit/5c67e24))

### 🏡 Chore

- **release:** V1.6.1 ([6e02e68](https://github.com/rrd108/nuxt-users/commit/6e02e68))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.6.0...v1.6.1)

### 🩹 Fixes

- Exports `getCurrentUserFromToken` from utils index ([5c67e24](https://github.com/rrd108/nuxt-users/commit/5c67e24))

### 💅 Refactors

- Move file to one level up ([e9111c0](https://github.com/rrd108/nuxt-users/commit/e9111c0))

### 🏡 Chore

- **release:** V1.6.0 ([1c9eab4](https://github.com/rrd108/nuxt-users/commit/1c9eab4))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.6.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.5.0...v1.6.0)

### 🚀 Enhancements

- Add profile page closes #58 ([#58](https://github.com/rrd108/nuxt-users/issues/58))

### 🩹 Fixes

- Enhances user authentication and data handling ([d15c77f](https://github.com/rrd108/nuxt-users/commit/d15c77f))

### 💅 Refactors

- Module options and defaults ([00aa094](https://github.com/rrd108/nuxt-users/commit/00aa094))
- Move file to one level up ([e9111c0](https://github.com/rrd108/nuxt-users/commit/e9111c0))

### 🏡 Chore

- **release:** V1.5.0 ([c639fcf](https://github.com/rrd108/nuxt-users/commit/c639fcf))

### ✅ Tests

- Do not run unit tests for various dbs ([5b5e3aa](https://github.com/rrd108/nuxt-users/commit/5b5e3aa))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.5.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.4.0...v1.5.0)

### 🚀 Enhancements

- Implement forgot password closes #57 ([#57](https://github.com/rrd108/nuxt-users/issues/57))
- Add profile page closes #58 ([#58](https://github.com/rrd108/nuxt-users/issues/58))

### 🩹 Fixes

- Css color ([1d72336](https://github.com/rrd108/nuxt-users/commit/1d72336))
- Auth middleware ([113b165](https://github.com/rrd108/nuxt-users/commit/113b165))
- Enhances auth middleware and improves logging ([f519bbc](https://github.com/rrd108/nuxt-users/commit/f519bbc))
- Playground colors ([f87ade1](https://github.com/rrd108/nuxt-users/commit/f87ade1))
- Enhances user authentication and data handling ([d15c77f](https://github.com/rrd108/nuxt-users/commit/d15c77f))

### 💅 Refactors

- Have a dedicated playground  login page ([487d754](https://github.com/rrd108/nuxt-users/commit/487d754))
- Module options and defaults ([00aa094](https://github.com/rrd108/nuxt-users/commit/00aa094))

### 🏡 Chore

- **release:** V1.4.0 ([e07ca9a](https://github.com/rrd108/nuxt-users/commit/e07ca9a))

### ✅ Tests

- Do not run unit tests for various dbs ([5b5e3aa](https://github.com/rrd108/nuxt-users/commit/5b5e3aa))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.4.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.3.0...v1.4.0)

### 🚀 Enhancements

- Implement forgot password closes #57 ([#57](https://github.com/rrd108/nuxt-users/issues/57))

### 🩹 Fixes

- Css color ([1d72336](https://github.com/rrd108/nuxt-users/commit/1d72336))
- Auth middleware ([113b165](https://github.com/rrd108/nuxt-users/commit/113b165))
- Enhances auth middleware and improves logging ([f519bbc](https://github.com/rrd108/nuxt-users/commit/f519bbc))
- Playground colors ([f87ade1](https://github.com/rrd108/nuxt-users/commit/f87ade1))

### 💅 Refactors

- Have a dedicated playground  login page ([487d754](https://github.com/rrd108/nuxt-users/commit/487d754))

### 🏡 Chore

- **release:** V1.3.0 ([b127043](https://github.com/rrd108/nuxt-users/commit/b127043))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.3.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.2.0...v1.3.0)

### 🚀 Enhancements

- Adds theme support with light/dark mode ([005ea87](https://github.com/rrd108/nuxt-users/commit/005ea87))
- Adds logout functionality ([a61b4e8](https://github.com/rrd108/nuxt-users/commit/a61b4e8))

### 💅 Refactors

- Restyles login form for better UX closes #51 ([#51](https://github.com/rrd108/nuxt-users/issues/51))

### 🏡 Chore

- **release:** V1.2.0 ([54fd5c8](https://github.com/rrd108/nuxt-users/commit/54fd5c8))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.2.0

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.6...v1.2.0)

### 🚀 Enhancements

- Adds user role functionality closes #25 ([#25](https://github.com/rrd108/nuxt-users/issues/25))
- Adds authentication middleware and route whitelisting closes #52 ([#52](https://github.com/rrd108/nuxt-users/issues/52))

### 🩹 Fixes

- **ci:** Adds playground preparation step to CI ([cf9af1f](https://github.com/rrd108/nuxt-users/commit/cf9af1f))

### 💅 Refactors

- Uses default table names as fallback ([dcee2ee](https://github.com/rrd108/nuxt-users/commit/dcee2ee))

### 🏡 Chore

- **release:** V1.1.6 ([1222bcd](https://github.com/rrd108/nuxt-users/commit/1222bcd))
- Consistently prefixes logs with "[Nuxt Users]" ([9ed1df1](https://github.com/rrd108/nuxt-users/commit/9ed1df1))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.6

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.5...v1.1.6)

### 🩹 Fixes

- **deps:** Exclude bcrypt from client-side bundle ([a678a96](https://github.com/rrd108/nuxt-users/commit/a678a96))
- **cli:** Exits process after successful user creation ([d71b779](https://github.com/rrd108/nuxt-users/commit/d71b779))
- Remove db releated code from client code ([114d360](https://github.com/rrd108/nuxt-users/commit/114d360))

### 💅 Refactors

- **cli:** Commands to load options ([403a281](https://github.com/rrd108/nuxt-users/commit/403a281))

### 🏡 Chore

- **release:** V1.1.5 ([98ab3d1](https://github.com/rrd108/nuxt-users/commit/98ab3d1))

### 🤖 CI

- Adds Nuxt 4 compatibility tests ([4132d86](https://github.com/rrd108/nuxt-users/commit/4132d86))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.5

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.4...v1.1.5)

### 🩹 Fixes

- **deps:** Exclude bcrypt from client-side bundle ([a678a96](https://github.com/rrd108/nuxt-users/commit/a678a96))

### 💅 Refactors

- **cli:** Commands to load options ([403a281](https://github.com/rrd108/nuxt-users/commit/403a281))

### 🏡 Chore

- **release:** V1.1.4 ([4980c98](https://github.com/rrd108/nuxt-users/commit/4980c98))

### ✅ Tests

- Ensures database cleanup on test completion ([a1a528c](https://github.com/rrd108/nuxt-users/commit/a1a528c))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.4

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.0...v1.1.4)

### 🩹 Fixes

- CLI tool for database management ([0a4793f](https://github.com/rrd108/nuxt-users/commit/0a4793f))
- Handling cli commands ([120c396](https://github.com/rrd108/nuxt-users/commit/120c396))
- Database handling and setup ([11ddc20](https://github.com/rrd108/nuxt-users/commit/11ddc20))
- Proper check for migrations table ([08701a1](https://github.com/rrd108/nuxt-users/commit/08701a1))
- Migration command in warning message ([1a62e50](https://github.com/rrd108/nuxt-users/commit/1a62e50))
- Improves database connector error handling ([db3b670](https://github.com/rrd108/nuxt-users/commit/db3b670))
- Use sql connector defined in nuxt.config ([b37900d](https://github.com/rrd108/nuxt-users/commit/b37900d))
- Module metadata and build process ([3da5410](https://github.com/rrd108/nuxt-users/commit/3da5410))
- **ci:** Install optional dependencies ([38d6ee8](https://github.com/rrd108/nuxt-users/commit/38d6ee8))
- Adds necessary database drivers for testing ([f1815f4](https://github.com/rrd108/nuxt-users/commit/f1815f4))
- **ci:** Installs peer dependencies in CI workflows ([423d4e9](https://github.com/rrd108/nuxt-users/commit/423d4e9))
- Test paths ([047f0e8](https://github.com/rrd108/nuxt-users/commit/047f0e8))
- Type errors ([3d5b35c](https://github.com/rrd108/nuxt-users/commit/3d5b35c))
- Consolidates build config and external deps ([48b4980](https://github.com/rrd108/nuxt-users/commit/48b4980))
- **ci:** Downgrade mariadb ([b1be244](https://github.com/rrd108/nuxt-users/commit/b1be244))
- Adds db0 to external dependencies ([b276c58](https://github.com/rrd108/nuxt-users/commit/b276c58))

### 💅 Refactors

- CLI commands to use environment variables ([3fc6c9f](https://github.com/rrd108/nuxt-users/commit/3fc6c9f))
- Remove unused types ([06b5e9f](https://github.com/rrd108/nuxt-users/commit/06b5e9f))
- Database connection logic ([f5baadf](https://github.com/rrd108/nuxt-users/commit/f5baadf))
- Moves user existence check to user utils ([62cc871](https://github.com/rrd108/nuxt-users/commit/62cc871))
- Remove unused options ([b391013](https://github.com/rrd108/nuxt-users/commit/b391013))
- Adds a color palette and styles login forms ([d3bffab](https://github.com/rrd108/nuxt-users/commit/d3bffab))
- Adds color palette and improves styling ([7cfab67](https://github.com/rrd108/nuxt-users/commit/7cfab67))
- Db check to plugin ([d466e2f](https://github.com/rrd108/nuxt-users/commit/d466e2f))
- Consolidates utils and CLI build ([21e9f3c](https://github.com/rrd108/nuxt-users/commit/21e9f3c))
- Remove unused option ([d9e3525](https://github.com/rrd108/nuxt-users/commit/d9e3525))
- Utils import paths ([e3b59c3](https://github.com/rrd108/nuxt-users/commit/e3b59c3))
- Module utils and improves CLI output ([e80b160](https://github.com/rrd108/nuxt-users/commit/e80b160))

### 🏡 Chore

- **release:** V1.1.0 ([bfc24f6](https://github.com/rrd108/nuxt-users/commit/bfc24f6))
- Adds script to deploy documentation to server ([81f7f74](https://github.com/rrd108/nuxt-users/commit/81f7f74))
- Adds script to deploy documentation ([7e2f642](https://github.com/rrd108/nuxt-users/commit/7e2f642))
- **release:** V1.1.1 ([e3bda8a](https://github.com/rrd108/nuxt-users/commit/e3bda8a))
- **release:** V1.1.2 ([3a2d2ae](https://github.com/rrd108/nuxt-users/commit/3a2d2ae))
- **release:** V1.1.3 ([b32a05f](https://github.com/rrd108/nuxt-users/commit/b32a05f))
- Updates dependencies in yarn.lock ([f29a369](https://github.com/rrd108/nuxt-users/commit/f29a369))
- Adds nodemailer to externals and dependencies ([b717d49](https://github.com/rrd108/nuxt-users/commit/b717d49))
- Removes stub build from dev prepare script ([dd96376](https://github.com/rrd108/nuxt-users/commit/dd96376))
- Remove examples ([d2f5c04](https://github.com/rrd108/nuxt-users/commit/d2f5c04))
- Remove comments ([6b45d71](https://github.com/rrd108/nuxt-users/commit/6b45d71))
- Renames unbuild config file ([bd7299f](https://github.com/rrd108/nuxt-users/commit/bd7299f))

### ✅ Tests

- Cleanup added ([50369a9](https://github.com/rrd108/nuxt-users/commit/50369a9))
- Ensures database cleanup on test completion ([a1a528c](https://github.com/rrd108/nuxt-users/commit/a1a528c))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.3

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.0...v1.1.3)

### 🩹 Fixes

- CLI tool for database management ([0a4793f](https://github.com/rrd108/nuxt-users/commit/0a4793f))
- Handling cli commands ([120c396](https://github.com/rrd108/nuxt-users/commit/120c396))
- Database handling and setup ([11ddc20](https://github.com/rrd108/nuxt-users/commit/11ddc20))
- Proper check for migrations table ([08701a1](https://github.com/rrd108/nuxt-users/commit/08701a1))
- Migration command in warning message ([1a62e50](https://github.com/rrd108/nuxt-users/commit/1a62e50))

### 💅 Refactors

- CLI commands to use environment variables ([3fc6c9f](https://github.com/rrd108/nuxt-users/commit/3fc6c9f))
- Remove unused types ([06b5e9f](https://github.com/rrd108/nuxt-users/commit/06b5e9f))
- Database connection logic ([f5baadf](https://github.com/rrd108/nuxt-users/commit/f5baadf))
- Moves user existence check to user utils ([62cc871](https://github.com/rrd108/nuxt-users/commit/62cc871))
- Remove unused options ([b391013](https://github.com/rrd108/nuxt-users/commit/b391013))
- Adds a color palette and styles login forms ([d3bffab](https://github.com/rrd108/nuxt-users/commit/d3bffab))
- Adds color palette and improves styling ([7cfab67](https://github.com/rrd108/nuxt-users/commit/7cfab67))
- Db check to plugin ([d466e2f](https://github.com/rrd108/nuxt-users/commit/d466e2f))
- Consolidates utils and CLI build ([21e9f3c](https://github.com/rrd108/nuxt-users/commit/21e9f3c))
- Remove unused option ([d9e3525](https://github.com/rrd108/nuxt-users/commit/d9e3525))

### 🏡 Chore

- **release:** V1.1.0 ([bfc24f6](https://github.com/rrd108/nuxt-users/commit/bfc24f6))
- Adds script to deploy documentation to server ([81f7f74](https://github.com/rrd108/nuxt-users/commit/81f7f74))
- Adds script to deploy documentation ([7e2f642](https://github.com/rrd108/nuxt-users/commit/7e2f642))
- **release:** V1.1.1 ([e3bda8a](https://github.com/rrd108/nuxt-users/commit/e3bda8a))
- **release:** V1.1.2 ([3a2d2ae](https://github.com/rrd108/nuxt-users/commit/3a2d2ae))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.2

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.0...v1.1.2)

### 🩹 Fixes

- CLI tool for database management ([0a4793f](https://github.com/rrd108/nuxt-users/commit/0a4793f))
- Handling cli commands ([120c396](https://github.com/rrd108/nuxt-users/commit/120c396))
- Database handling and setup ([11ddc20](https://github.com/rrd108/nuxt-users/commit/11ddc20))

### 💅 Refactors

- CLI commands to use environment variables ([3fc6c9f](https://github.com/rrd108/nuxt-users/commit/3fc6c9f))
- Remove unused types ([06b5e9f](https://github.com/rrd108/nuxt-users/commit/06b5e9f))
- Database connection logic ([f5baadf](https://github.com/rrd108/nuxt-users/commit/f5baadf))

### 🏡 Chore

- **release:** V1.1.0 ([bfc24f6](https://github.com/rrd108/nuxt-users/commit/bfc24f6))
- Adds script to deploy documentation to server ([81f7f74](https://github.com/rrd108/nuxt-users/commit/81f7f74))
- Adds script to deploy documentation ([7e2f642](https://github.com/rrd108/nuxt-users/commit/7e2f642))
- **release:** V1.1.1 ([e3bda8a](https://github.com/rrd108/nuxt-users/commit/e3bda8a))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.1

[compare changes](https://github.com/rrd108/nuxt-users/compare/v1.1.0...v1.1.1)

### 🩹 Fixes

- CLI tool for database management ([0a4793f](https://github.com/rrd108/nuxt-users/commit/0a4793f))
- Handling cli commands ([120c396](https://github.com/rrd108/nuxt-users/commit/120c396))

### 💅 Refactors

- CLI commands to use environment variables ([3fc6c9f](https://github.com/rrd108/nuxt-users/commit/3fc6c9f))
- Remove unused types ([06b5e9f](https://github.com/rrd108/nuxt-users/commit/06b5e9f))
- Database connection logic ([f5baadf](https://github.com/rrd108/nuxt-users/commit/f5baadf))

### 🏡 Chore

- **release:** V1.1.0 ([bfc24f6](https://github.com/rrd108/nuxt-users/commit/bfc24f6))
- Adds script to deploy documentation to server ([81f7f74](https://github.com/rrd108/nuxt-users/commit/81f7f74))
- Adds script to deploy documentation ([7e2f642](https://github.com/rrd108/nuxt-users/commit/7e2f642))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

## v1.1.0


### 🚀 Enhancements

- Implement Sanctum-style token authentication ([8b6d1d3](https://github.com/rrd108/nuxt-users/commit/8b6d1d3))
- Create and save token ([063cabf](https://github.com/rrd108/nuxt-users/commit/063cabf))
- Implement password reset functionality ([bf9d2bc](https://github.com/rrd108/nuxt-users/commit/bf9d2bc))
- Implement password reset functionality with FormKit forms ([c025be2](https://github.com/rrd108/nuxt-users/commit/c025be2))
- Make database table names customizable ([6db3c28](https://github.com/rrd108/nuxt-users/commit/6db3c28))

### 🩹 Fixes

- **ci:** Switch to mariadb for mysql tests ([8ddc60b](https://github.com/rrd108/nuxt-users/commit/8ddc60b))
- **deps:** Update nuxtjs monorepo to v3.17.7 ([89e3d3d](https://github.com/rrd108/nuxt-users/commit/89e3d3d))

### ❤️ Contributors

- Rrd108 ([@rrd108](https://github.com/rrd108))

