# HTTP API Endpoints

The Nuxt Users module provides REST API endpoints for authentication, user management, and password reset functionality. These endpoints can be used by external applications or frontend clients to interact with the authentication system.

## Authentication Endpoints

### Registration

**Endpoint:** `POST /api/nuxt-users/register`

Register a new user account with email confirmation.

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "securePassword123!"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Registration successful! Please check your email to confirm your account."
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields (email, name, password)
- `400 Bad Request`: Invalid email, with `data.reason: 'email_invalid'`. Only a plain address is accepted, without a display name or a second recipient
- `400 Bad Request`: Invalid name, with `data.reason` `'name_empty'`, `'name_too_long'` (over 100 characters) or `'name_invalid'` (contains a link or a line break)
- `400 Bad Request`: Password validation failed
- `400 Bad Request`: User with this email already exists (not with `auth.hideExistingEmails`)
- `500 Internal Server Error`: `Registration failed`. The cause (for example a database error, or a missing `siteUrl` in production) is only in the server log

**Notes:**
- User account is created in inactive state
- Confirmation email is sent automatically
- An unconfirmed registration whose confirmation link has expired (24 hours) does not count as existing: registering the email again replaces it. The user keeps its `id`
- With `auth.hideExistingEmails: true` a login before the confirmation answers `401` like a wrong password, not `403`
- With `auth.hideExistingEmails: true` the response is only `{ message }`, the same for a new and an existing email, and the owner of an existing email is notified by email
- Password must meet strength requirements
- Requires `/register` to be in the auth whitelist
- Automatically whitelists `/confirm-email` route

### Email Confirmation

**Endpoint:** `GET /api/nuxt-users/confirm-email`

The link in the registration email. It confirms nothing: it redirects to `emailConfirmationUrl` with the `token` and `email` in the query (or with `status=error` when one is missing), where the user enters their password.

**Endpoint:** `POST /api/nuxt-users/confirm-email`

Confirm the user's email address and activate their account.

**Request Body:**
```json
{
  "token": "abc123def456",
  "email": "user@example.com",
  "password": "the password chosen at registration"
}
```

**Response:**
```json
{
  "message": "Email confirmed successfully"
}
```

**Error Responses:**
- `400 Bad Request`: Missing token, email or password
- `400 Bad Request` with `data.reason: 'wrong_password'`: The password is not the one chosen at registration; the link stays usable
- `400 Bad Request` with `data.reason: 'invalid'`: Invalid, expired or already used confirmation token

**Notes:**
- Token expires after 24 hours
- User account becomes active after confirmation
- Token is automatically deleted after successful confirmation
- No authentication required for this endpoint

### Login

**Endpoint:** `POST /api/nuxt-users/session`

Authenticate a user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing email or password
- `401 Unauthorized`: Invalid credentials

**Notes:**
- No authentication required - this is a public endpoint
- Sets an HTTP-only authentication cookie upon successful login

### Logout

**Endpoint:** `DELETE /api/nuxt-users/session`

Logout the current user by removing their authentication token.

**Request:** No request body required

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

**Notes:**
- No authentication required - accessible to everyone
- If a valid token exists, it will be invalidated
- Always clears the authentication cookie
- Returns success even if no token was present

## Public Endpoints Summary

The following endpoints are **public** and do **not require authentication**:

- `POST /api/nuxt-users/session` - Login
- `DELETE /api/nuxt-users/session` - Logout
- `POST /api/nuxt-users/password/forgot` - Request password reset
- `POST /api/nuxt-users/password/reset` - Reset password
- `POST /api/nuxt-users/register` - Register (if `/register` is whitelisted)
- `GET` and `POST /api/nuxt-users/confirm-email` - Email confirmation (if `/register` is whitelisted)

All other endpoints require authentication and proper authorization based on user roles.

## User Management Endpoints

These endpoints require authentication. Include your authentication token in requests.

### Create User

**Endpoint:** `POST /api/nuxt-users`

Create a new user.

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "name": "New User",
  "password": "password123",
  "role": "user"
}
```

**Response:**
```json
{
  "user": {
    "id": 2,
    "email": "newuser@example.com",
    "name": "New User",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields (email, name, password)
- `401 Unauthorized`: No authentication token or invalid token
- `403 Forbidden`: User doesn't have permission to create users
- `409 Conflict`: A user with this email already exists

### Get User

**Endpoint:** `GET /api/nuxt-users/:id`

Get a user by ID. There is no ownership check: every role whose `auth.permissions` covers this path and method can read any user, so grant it only to roles that manage users. A user reads their own profile with `GET /api/nuxt-users/me`, which every signed-in user may call.

**Request:** No request body required

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid user ID
- `401 Unauthorized`: No authentication token or invalid token
- `403 Forbidden`: User doesn't have permission to access this profile
- `404 Not Found`: User not found

### Update User

**Endpoint:** `PATCH /api/nuxt-users/:id`

Update a user's information.

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "updated@example.com",
  "role": "admin",
  "active": false,
  "password": "new-password"
}
```

All fields are optional. A missing or empty `password` keeps the current one. Setting a password logs the user out everywhere and removes their passkeys, as a password reset does.

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "updated@example.com",
    "name": "Updated Name",
    "role": "admin",
    "active": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid user ID, or a password that does not meet the password rules (nothing is changed)
- `401 Unauthorized`: No authentication token or invalid token
- `403 Forbidden`: User doesn't have permission to update users, or is trying to update their own active status or password. Users change their own password with [`PATCH /api/nuxt-users/password`](#update-password).
- `404 Not Found`: User not found
- `409 Conflict`: The new email belongs to another user

### Get Inactive Users

**Endpoint:** `GET /api/nuxt-users/inactive`

Get a list of all inactive users.

**Request:** No request body required

**Response:**
Returns a paginated list of user objects.

### Delete User

**Endpoint:** `DELETE /api/nuxt-users/:id`

Delete a user.

**Request:** No request body required

**Response:**
```json
{
  "success": true
}
```

**Error Responses:**
- `400 Bad Request`: Invalid user ID
- `401 Unauthorized`: No authentication token or invalid token
- `403 Forbidden`: User doesn't have permission to delete users
- `404 Not Found`: User not found

### Get Profile

**Endpoint:** `GET /api/nuxt-users/me`

Get the current user's profile information.

**Request:** No request body required

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized`: No authentication token or invalid token

### Update Profile

**Endpoint:** `PATCH /api/nuxt-users/me`

Update the current user's profile information (e.g., name, email).

**Request Body:**
```json
{
  "name": "Johnathan Doe",
  "email": "john.doe@new-email.com",
  "currentPassword": "the-current-password"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid value, or a missing or wrong `currentPassword`
- `401 Unauthorized`: No authentication token or invalid token
- `409 Conflict`: The new email belongs to another user

**Notes:**
- Users cannot change their own `role` or `active` status using this endpoint.
- Changing the email address needs the user's `currentPassword`; other fields do not. The previous address gets a notice that the email was changed (when a mailer is configured), and the new address is not verified until the user confirms it with a password reset link, so Google login does not link to the account until then.
- When an admin changes a user's email through `PATCH /api/nuxt-users/:id`, the previous address gets the same notice.

**Response:**
Returns the updated user object.

**Error Responses:**
- `400 Bad Request`: Invalid data, such as an email that is already taken, a missing `currentPassword` for an email change, or `Current password is incorrect`.
- `401 Unauthorized`: No authentication token or invalid token

### Update Password

**Endpoint:** `PATCH /api/nuxt-users/password`

Update the current user's password.

**Request Body:**
```json
{
  "currentPassword": "old-password",
  "newPassword": "new-password",
  "newPasswordConfirmation": "new-password"
}
```

**Response:**
```json
{
  "message": "Password updated successfully"
}
```

**Error Responses:**
- `400 Bad Request`: Missing fields, password mismatch, or weak password
- `401 Unauthorized`: No authentication token or invalid token
- `400 Bad Request`: Current password is incorrect

**Notes:**
- Requires current password verification
- New password must be at least 8 characters
- Password confirmation must match new password

## Password Reset Endpoints

### Forgot Password

**Endpoint:** `POST /api/nuxt-users/password/forgot`

Send a password reset link to the user's email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "If a user with that email exists, a password reset link has been sent."
}
```

**Notes:**
- Always returns the same message, without waiting for the email to be sent. Sending failures are only logged on the server
- Token expires after 1 hour

### Reset Password

**Endpoint:** `POST /api/nuxt-users/password/reset`

Reset user password using a valid token.

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "email": "user@example.com",
  "password": "new-password",
  "password_confirmation": "new-password"
}
```

**Response:**
```json
{
  "message": "Password has been reset successfully. You can now log in with your new password."
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields or password validation failed
- `400 Bad Request`: Invalid or expired token, or email mismatch

## Error Handling

All endpoints return consistent error responses:

```json
{
  "statusCode": 400,
  "statusMessage": "Error description"
}
```

## Authentication

For protected endpoints, authentication is handled automatically through cookies when using the module's built-in authentication flow. External API consumers should ensure they include the authentication cookie in their requests.

## Authorization

The API uses role-based access control:

- **Access is decided by path and method only.** A role whose `auth.permissions` covers `/api/nuxt-users/:id` can read, change or delete any user with that method, whatever the id. The handlers do not compare the id with the signed-in user, so grant these paths only to roles that manage users.
- **Every signed-in user** can call `GET` and `PATCH /api/nuxt-users/me`, `PATCH /api/nuxt-users/password` and their own passkey endpoints, without any permission entry. Use these for a user's own account.
- **All users** must be authenticated to access any protected endpoint

For more details on configuring authorization, see the [Authorization Guide](/user-guide/authorization).

## Security Considerations

When using these API endpoints in production:

- Rate limit the login, password and registration endpoints, see [Rate Limiting](/user-guide/authentication#rate-limiting-recommended)
- Use HTTPS for all authentication-related requests
- Ensure proper CORS configuration for cross-origin requests
- Monitor for suspicious authentication patterns

## Related Documentation

- [Authentication Guide](/user-guide/authentication) - Learn about the authentication flow
- [Authorization Guide](/user-guide/authorization) - Understand role-based access control
- [Password Reset Guide](/user-guide/password-reset) - Understand password reset functionality
- [Components](/user-guide/components) - Use the provided Vue components
- [Public Types](/api/types) - TypeScript types for API responses 