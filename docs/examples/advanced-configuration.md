# Advanced Configuration Examples

This guide covers complex configuration scenarios for the Nuxt Users module, including production deployments, role-based access control and email integration.

Every `nuxtUsers` option shown here is a real module option. Where an example needs something the module does not provide (analytics, audit logs, IP filtering), it is marked as code your app must build itself. The full list of options is in the [Configuration guide](/user-guide/configuration).

## Production Deployment Configurations

### Full Production Setup with PostgreSQL

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    // Production database
    connector: {
      name: 'postgresql',
      options: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      }
    },
    
    // Production email configuration
    mailer: {
      host: process.env.MAILER_HOST,
      port: Number(process.env.MAILER_PORT) || 587,
      secure: process.env.MAILER_SECURE === 'true',
      requireTLS: true, // Never send without TLS
      auth: {
        user: process.env.MAILER_USER,
        pass: process.env.MAILER_PASS
      },
      defaults: {
        from: process.env.MAILER_FROM || '"MyApp" <noreply@myapp.com>'
      }
    },
    
    // Public app URL used for links in emails (required in production)
    siteUrl: process.env.SITE_URL,

    // Password reset page path
    passwordResetUrl: process.env.PASSWORD_RESET_URL || '/reset-password',
    
    // Security settings
    auth: {
      tokenExpiration: Number(process.env.TOKEN_EXPIRATION) || 1440, // minutes (24 hours)
      rememberMeExpiration: 30, // days
      whitelist: [
        '/',
        '/about',
        '/contact',
        '/pricing',
        '/terms',
        '/privacy'
      ]
    },
    
    // Strong password policy for production
    passwordValidation: {
      minLength: 12,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      preventCommonPasswords: true
    }
  }
})
```

### Environment Variables for Production

```bash
# .env.production
NODE_ENV=production

# Database
DB_HOST=your-postgres-host.com
DB_PORT=5432
DB_USER=myapp_user
DB_PASSWORD=secure_random_password_here
DB_NAME=myapp_production

# Email (SendGrid example)
MAILER_HOST=smtp.sendgrid.net
MAILER_PORT=587
MAILER_SECURE=false
MAILER_USER=apikey
MAILER_PASS=SG.your_sendgrid_api_key_here
MAILER_FROM="MyApp <noreply@myapp.com>"

# Public app URL for links in emails
SITE_URL=https://myapp.com

# Session token lifetime in minutes
TOKEN_EXPIRATION=1440
```

These variable names are read by the `nuxt.config.ts` above, at build time. To set options at runtime instead, use Nuxt's runtime config variables such as `NUXT_NUXT_USERS_SITE_URL` and `NUXT_NUXT_USERS_CONNECTOR_OPTIONS_HOST`; see [Environment Variables](/user-guide/configuration#environment-variables-env).

The module needs no JWT or session secret: session tokens are random values stored in the `personal_access_tokens` table.

### Docker Compose Production Setup

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - DB_USER=myapp
      - DB_PASSWORD=secure_password
      - DB_NAME=myapp_prod
    depends_on:
      - postgres
    
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: myapp_prod
      POSTGRES_USER: myapp
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

The module keeps sessions in the database, so it needs no Redis or other session store.

## Role-Based Access Control (RBAC)

### Complex Permission System

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    auth: {
      permissions: {
        // Super admin - full access
        'super-admin': ['*'],
        
        // Admin - most access except system settings
        'admin': [
          '/admin/*',
          '/api/nuxt-users/*', // the module's user management API: every user, whatever the id
          '/api/users/*',
          '/api/content/*',
          '/api/analytics/*',
          { path: '/api/system/*', methods: ['GET'] } // Read-only system access
        ],
        
        // Manager - user and content management
        'manager': [
          '/admin/users',
          '/admin/content',
          '/api/users/*',
          '/api/content/*',
          { path: '/api/analytics/*', methods: ['GET'] }
        ],
        
        // Editor - content management only
        'editor': [
          '/admin/content',
          '/api/content/*',
          { path: '/api/users/me', methods: ['GET', 'PATCH'] } // Own profile only
        ],
        
        // User - basic access
        'user': [
          '/profile',
          '/settings',
          '/dashboard',
          { path: '/api/users/me', methods: ['GET', 'PATCH'] },
          { path: '/api/content/*', methods: ['GET'] } // Read-only content
        ],
        
        // Guest - very limited access
        'guest': [
          { path: '/api/content/public/*', methods: ['GET'] }
        ]
      }
    }
  }
})
```

In this example, paths such as `/api/users/*` and `/api/content/*` are your app's own API routes. The module checks them against the role's permissions on every request; `/api/nuxt-users/*` is the module's own API (under the default `apiBasePath`). Because `auth.permissions` defines the roles, a user's role must be one of its keys unless you set `auth.allowCustomRoles: true`. See [Authorization](/user-guide/authorization) for the permission syntax.

### Dynamic Role Assignment

```vue
<!-- pages/admin/users/[id].vue -->
<script setup>
import { ref, computed } from 'vue'
import { useAuthentication, useRoute } from '#imports'

const route = useRoute()
const { user: currentUser } = useAuthentication()

// Check if current user can manage roles
const canManageRoles = computed(() => {
  return ['super-admin', 'admin'].includes(currentUser.value?.role)
})

const availableRoles = computed(() => {
  if (currentUser.value?.role === 'super-admin') {
    return ['super-admin', 'admin', 'manager', 'editor', 'user', 'guest']
  } else if (currentUser.value?.role === 'admin') {
    return ['manager', 'editor', 'user', 'guest']
  }
  return []
})

const user = ref((await $fetch(`/api/nuxt-users/${route.params.id}`)).user)

const updateUserRole = async (newRole) => {
  try {
    await $fetch(`/api/nuxt-users/${route.params.id}`, {
      method: 'PATCH',
      body: { role: newRole }
    })
    
    user.value.role = newRole
    console.log('Role updated successfully')
  } catch (error) {
    console.error('Failed to update role:', error)
  }
}
</script>

<template>
  <div class="user-management">
    <h1>Manage User: {{ user.name }}</h1>
    
    <div class="user-details">
      <p><strong>Email:</strong> {{ user.email }}</p>
      <p><strong>Current Role:</strong> {{ user.role }}</p>
      <p><strong>Created:</strong> {{ new Date(user.created_at).toLocaleDateString() }}</p>
    </div>
    
    <div v-if="canManageRoles" class="role-management">
      <h2>Change Role</h2>
      <select @change="updateUserRole($event.target.value)" :value="user.role">
        <option v-for="role in availableRoles" :key="role" :value="role">
          {{ role.replace('-', ' ').toUpperCase() }}
        </option>
      </select>
    </div>
    
    <div v-else class="no-permission">
      <p>You don't have permission to manage user roles.</p>
    </div>
  </div>
</template>
```

### Middleware for Role-Based Routes

```ts
// middleware/role.ts
import { useAuthentication } from '#imports'

export default defineNuxtRouteMiddleware((to) => {
  // User is automatically initialized on app startup
  const { user } = useAuthentication()
  
  if (!user.value) {
    return navigateTo('/login')
  }
  
  // Define role requirements for different route patterns
  const roleRequirements = {
    '/admin/system': ['super-admin'],
    '/admin/users': ['super-admin', 'admin', 'manager'],
    '/admin/content': ['super-admin', 'admin', 'manager', 'editor'],
    '/admin': ['super-admin', 'admin', 'manager', 'editor']
  }
  
  // Check if user has required role for this route
  for (const [pattern, requiredRoles] of Object.entries(roleRequirements)) {
    if (to.path.startsWith(pattern)) {
      if (!requiredRoles.includes(user.value.role)) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Access Denied: Insufficient permissions'
        })
      }
      break
    }
  }
})
```

## Email Integration Examples

### Gmail with an App Password

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    mailer: {
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD // Use an App Password, not your regular password
      },
      defaults: {
        from: '"MyApp Support" <support@myapp.com>'
      }
    },

    // Links in the emails point to these pages of your app
    siteUrl: 'https://myapp.com',
    passwordResetUrl: '/reset-password',
    emailConfirmationUrl: '/email-confirmation'
  }
})
```

The module sends two emails: the password reset link and the registration confirmation link. Their subject and HTML body are built into the module and cannot be changed through options. `mailer` only sets the SMTP transport and the sender address. If you need branded emails, send them from your own server code with your own mailer.

### Multiple Email Provider Setup

```ts
// nuxt.config.ts - Environment-based email providers
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    mailer: (() => {
      const env = process.env.NODE_ENV
      
      if (env === 'production') {
        // SendGrid for production
        return {
          host: 'smtp.sendgrid.net',
          port: 587,
          auth: {
            user: 'apikey',
            pass: process.env.SENDGRID_API_KEY
          }
        }
      } else if (env === 'staging') {
        // Mailgun for staging
        return {
          host: 'smtp.mailgun.org',
          port: 587,
          auth: {
            user: process.env.MAILGUN_SMTP_LOGIN,
            pass: process.env.MAILGUN_SMTP_PASSWORD
          }
        }
      } else {
        // Ethereal for development
        return {
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: process.env.ETHEREAL_USER,
            pass: process.env.ETHEREAL_PASS
          }
        }
      }
    })()
  }
})
```

## Database Connection Options

`connector.options` accepts only these keys: `path` (SQLite), and `host`, `port`, `user`, `password` and `database` (MySQL and PostgreSQL). Connection pools, SSL settings and read replicas cannot be configured through the module.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    connector: {
      name: 'mysql', // or 'postgresql' or 'sqlite'
      options: {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      }
    }
  }
})
```

To share this connection in your own server code, use [`useNuxtUsersDatabase()`](/user-guide/configuration#database-sharing-with-consumer-apps).

## Security Hardening

### Enhanced Security Configuration

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-users'],
  
  nuxtUsers: {
    // Strong password requirements
    passwordValidation: {
      minLength: 14,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      preventCommonPasswords: true
    },
    
    auth: {
      tokenExpiration: 480, // minutes: 8 hours for high-security applications
      rememberMeExpiration: 1, // days: keep "remember me" sessions short
      allowCustomRoles: false, // roles must be keys of auth.permissions
      permissions: {
        admin: ['*'],
        user: ['/profile']
      },

      // Passwordless, phishing-resistant sign-in
      passkey: {
        rpName: 'MyApp',
        rpId: 'myapp.com',
        origins: ['https://myapp.com'],
        userVerification: 'required'
      }
    },

    // Remove expired tokens every night at 2:00
    tokenCleanupSchedule: '0 2 * * *'
  }
})
```

What the module already does without extra options:

- New accounts stay inactive until the user confirms the email address sent to them at registration.
- Session tokens are random, stored in an HTTP-only cookie and expire after `tokenExpiration`.
- Passwords are hashed with bcrypt.

What the module does **not** provide, so your app must build it if needed:

- **Rate limiting and login lockout**: use [nuxt-api-shield](/user-guide/authentication#rate-limiting-recommended).
- **Idle timeout**: sessions last for `tokenExpiration` from login, not from the last activity.
- **IP allow and block lists**: use a server middleware, your reverse proxy or a firewall.
- **Audit logging**: record the events you need in your own server middleware or API routes, for example with [`useNuxtUsersDatabase()`](/user-guide/configuration#database-sharing-with-consumer-apps).
- **Two-factor authentication (TOTP codes)**: the module has no 2FA endpoints. [Passkeys](/user-guide/authentication#passkey-authentication) are the built-in stronger alternative to passwords.

## Sessions and Scaling

Sessions are rows in the `personal_access_tokens` table, so every app instance that uses the same database sees the same sessions. Running several instances behind a load balancer needs no shared session store such as Redis, and no sticky sessions. The module has no session store, user cache or query cache options.

## Monitoring and Analytics

### User Activity Tracking

The module does not track user activity. This is an example composable for your app: it posts to an `/api/analytics/track` endpoint that you must create yourself.

```ts
// composables/useUserAnalytics.ts (your app's code)
export const useUserAnalytics = () => {
  const trackUserAction = async (action: string, metadata: Record<string, unknown> = {}) => {
    try {
      await $fetch('/api/analytics/track', {
        method: 'POST',
        body: {
          action,
          metadata,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href
        }
      })
    } catch (error) {
      console.error('Failed to track user action:', error)
    }
  }
  
  const trackPageView = (page: string) => {
    trackUserAction('page_view', { page })
  }
  
  const trackLogin = (method = 'password') => {
    trackUserAction('login', { method })
  }
  
  const trackLogout = () => {
    trackUserAction('logout')
  }
  
  return {
    trackUserAction,
    trackPageView,
    trackLogin,
    trackLogout
  }
}
```

If the endpoint is not public, remember that `/api/analytics/track` must be allowed for the user's role in `auth.permissions`.

## Next Steps

With these advanced configurations, you can:

- **[Basic Setup](/examples/basic-setup)** - Review fundamental patterns
- **[Custom Components](/examples/custom-components)** - Customize the UI
- **[User Guide](/user-guide/)** - Explore all features
- **[Developer Guide](/developer-guide/)** - Contribute to the module

## Configuration Checklist

✅ **Production Ready**
- [ ] Environment variables configured
- [ ] `siteUrl` set to the public app URL
- [ ] Database credentials kept out of the repository
- [ ] Email provider set up (`mailer.defaults.from` included)
- [ ] `mailer.requireTLS: true` set, unless `mailer.secure` is `true`

✅ **Security Hardened**
- [ ] Strong password policies (`passwordValidation`)
- [ ] Roles and paths defined in `auth.permissions`
- [ ] Rate limiting enabled ([nuxt-api-shield](/user-guide/authentication#rate-limiting-recommended))
- [ ] Passkeys enabled (optional, `auth.passkey`)
- [ ] Audit logging built in your app (optional, not provided by the module)

✅ **Operations**
- [ ] Expired token cleanup scheduled (`tokenCleanupSchedule`)
- [ ] Migrations run on deploy (`autoMigrate` or `npx nuxt-users migrate`)
- [ ] CDN or proxy does not cache pages for signed-in users

Remember to test all configurations in a staging environment before deploying to production!