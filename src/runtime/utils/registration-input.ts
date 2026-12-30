export const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254

export type RegistrationInputProblem = 'name_empty' | 'name_too_long' | 'name_invalid' | 'email_invalid'

// Line breaks and other control characters
const CONTROL_CHARACTERS = /[\p{Cc}\p{Zl}\p{Zp}]/u
const URL_IN_TEXT = /:\/\/|\bwww\./i
// Only a plain address: no display name, no comment and no second recipient
const PLAIN_EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@.<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/

/**
 * Checks the name and email of a registration. Both end up in a mail to an address
 * that anyone can type in, so they must not carry a message or add recipients.
 */
export const findRegistrationInputProblem = (name: unknown, email: unknown): RegistrationInputProblem | null => {
  if (typeof email !== 'string' || email.length > MAX_EMAIL_LENGTH || CONTROL_CHARACTERS.test(email) || !PLAIN_EMAIL.test(email)) {
    return 'email_invalid'
  }
  if (typeof name !== 'string') {
    return 'name_invalid'
  }
  if (name.trim() === '') {
    return 'name_empty'
  }
  if (name.trim().length > MAX_NAME_LENGTH) {
    return 'name_too_long'
  }
  if (CONTROL_CHARACTERS.test(name) || URL_IN_TEXT.test(name)) {
    return 'name_invalid'
  }
  return null
}

/**
 * Mail clients turn a bare domain like `example.com` into a link. A space after the dots prevents that,
 * and leaves names such as `Dr.Smith` readable, which a check that rejects domains would refuse.
 */
export const withoutAutoLinks = (name: string): string => name.replace(/\.(?=\S)/g, '. ')
