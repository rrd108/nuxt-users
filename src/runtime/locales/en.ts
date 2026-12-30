import type { LocaleMessages } from '../../types'

export const en: LocaleMessages = {
  common: {
    email: 'Email',
    password: 'Password',
    name: 'Name',
    fullName: 'Full Name',
    role: 'Role',
    active: 'Active',
    yes: 'Yes',
    no: 'No',
    id: 'ID',
    created: 'Created',
    updated: 'Updated',
    lastLogin: 'Last Login',
    registered: 'Registered',
    lastUpdated: 'Last updated',
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading...',
    error: 'Error',
    showPassword: 'Show password',
    hidePassword: 'Hide password'
  },
  login: {
    title: 'Welcome Back',
    subtitle: 'Sign in to your account',
    emailPlaceholder: 'Enter your email',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    rememberMe: 'Remember me',
    submit: 'Sign In',
    submitting: 'Signing in...',
    forgotPassword: 'Forgot your password?',
    forgotPasswordSending: 'Sending...',
    emailRequiredForForgotPassword: 'Please enter your email address first',
    loginFailed: 'Login failed',
    forgotPasswordFailed: 'Failed to send password reset email'
  },
  register: {
    title: 'Create Account',
    subtitle: 'Sign up for a new account',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your full name',
    emailPlaceholder: 'Enter your email',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordPlaceholder: 'Confirm your password',
    passwordMismatch: 'Passwords do not match',
    submit: 'Create Account',
    submitting: 'Creating Account...',
    alreadyHaveAccount: 'Already have an account?',
    signInLink: 'Sign in here',
    nameEmpty: 'Name cannot be empty',
    nameTooLong: 'Name cannot be longer than {0} characters',
    nameInvalid: 'Name cannot contain links or line breaks',
    emailInvalid: 'Please provide a valid email address'
  },
  resetPassword: {
    titleReset: 'Reset Password',
    titleChange: 'Change Password',
    currentPasswordLabel: 'Current Password',
    newPasswordLabel: 'New Password',
    confirmPasswordLabel: 'Confirm New Password',
    submitReset: 'Reset Password',
    submitUpdate: 'Update Password',
    submittingReset: 'Resetting...',
    submittingUpdate: 'Updating...',
    passwordHelpText: 'Password must contain at least',
    secureResetInfo: 'You are resetting your password using a secure link.'
  },
  passwordStrength: {
    label: 'Password Requirements',
    strength: {
      weak: 'Weak',
      medium: 'Medium',
      strong: 'Strong',
      veryStrong: 'Very Strong',
      unknown: 'Unknown'
    },
    requirements: {
      minLength: 'At least {0} characters',
      uppercase: 'Contains uppercase letter',
      lowercase: 'Contains lowercase letter',
      numbers: 'Contains number',
      specialChars: 'Contains special character'
    },
    errors: {
      minLength: 'Password must be at least {0} characters long',
      uppercase: 'Password must contain at least one uppercase letter',
      lowercase: 'Password must contain at least one lowercase letter',
      numbers: 'Password must contain at least one number',
      specialChars: 'Password must contain at least one special character',
      common: 'Password is too common. Please choose a more unique password'
    },
    hints: {
      minLength: 'Use at least {0} characters',
      length12: 'Use 12 or more characters for extra security',
      uppercase: 'Add an uppercase letter (A-Z)',
      lowercase: 'Add a lowercase letter (a-z)',
      numbers: 'Add a number (0-9)',
      specialChars: 'Add a special character (e.g. !@#$%)',
      common: 'Avoid common passwords or names',
      mix: 'Use a mix of uppercase, lowercase, numbers, and special characters'
    },
    hintsTitle: 'How to make your password stronger?'
  },
  profile: {
    title: 'Profile Information',
    name: 'Name',
    email: 'Email',
    role: 'Role',
    registered: 'Registered',
    lastUpdated: 'Last updated',
    active: 'Active',
    id: 'ID'
  },
  emailConfirmation: {
    successTitle: 'Email Confirmed!',
    errorTitle: 'Confirmation Failed',
    loginButton: 'Continue to Login',
    backToLogin: 'Back to Login',
    processing: 'Processing...',
    processingMessage: 'Please wait while we process your email confirmation.',
    successMessage: 'Your email has been confirmed and your account is now active.',
    errorMessage: 'The confirmation link is invalid or has expired. Please try registering again or contact support.',
    passwordTitle: 'Confirm your email',
    passwordPrompt: 'Enter the password you chose when you registered to activate your account.',
    passwordLabel: 'Password',
    confirmButton: 'Confirm and activate',
    wrongPassword: 'The password is incorrect.'
  },
  logout: {
    linkText: 'Logout',
    loggingOut: 'Logging out...',
    confirmMessage: 'Are you sure you want to logout?',
    failed: 'Logout failed, you are still logged in. Please try again.'
  },
  userCard: {
    edit: 'Edit',
    delete: 'Delete',
    deleteConfirm: 'Are you sure you want to delete user {0}?'
  },
  googleLogin: {
    buttonText: 'Continue with Google',
    redirecting: 'Redirecting...'
  },
  passkey: {
    loginButton: 'Sign in with a passkey',
    loggingIn: 'Waiting for your device...',
    loginFailed: 'Passkey sign-in failed',
    cancelled: 'The passkey request was cancelled or timed out',
    unknownCredential: 'This passkey was removed. Delete it from your device and add a new one after signing in another way.',
    manager: {
      title: 'Passkeys',
      description: 'Sign in without a password, using your fingerprint, face, screen lock or a security key.',
      loading: 'Loading passkeys...',
      empty: 'No passkeys yet',
      nameLabel: 'Passkey name',
      namePlaceholder: 'e.g. My laptop',
      add: 'Add a passkey',
      adding: 'Waiting for your device...',
      created: 'Added',
      lastUsed: 'Last used',
      neverUsed: 'Never',
      synced: 'Synced',
      remove: 'Remove',
      removeConfirm: 'Remove the passkey {0}? You will no longer be able to sign in with it.',
      unsupported: 'This browser does not support passkeys',
      loadFailed: 'Could not load your passkeys',
      alreadyRegistered: 'This device already has a passkey for your account',
      addFailed: 'Could not add the passkey',
      removeFailed: 'Could not remove the passkey'
    }
  },
  usersList: {
    title: 'Users List',
    loading: 'Loading users...',
    noUsers: 'No users found',
    error: 'Error',
    page: 'Page',
    of: 'of',
    total: 'Total',
    users: 'users',
    previous: 'Previous',
    next: 'Next'
  },
  userForm: {
    customRoleOption: 'Custom…',
    customRolePlaceholder: 'Enter custom role'
  }
}
