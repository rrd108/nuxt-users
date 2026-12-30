const MAX_LENGTH = 300

// Line breaks, other control characters (terminal escapes too), and invisible ones that reorder the text
const UNSAFE_CHARACTERS = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu

/**
 * Prepares a value from a request (or stored from one) for a log line: it stays on one line,
 * so it cannot forge further log entries, and cannot flood the log.
 */
export const logValue = (value: unknown): string => {
  // A request body can hold any JSON, and String() can throw on an object with its own `toString`
  const text = typeof value === 'string' ? value : JSON.stringify(value) ?? String(value)
  const capped = text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text
  return capped.replace(UNSAFE_CHARACTERS, character => `\\u${character.codePointAt(0)!.toString(16).padStart(4, '0')}`)
}

/**
 * The message of an error for a log line. Log this instead of the error itself wherever the error can carry
 * request data: mysql2 errors hold the whole query with its values, password hashes included.
 */
export const logErrorMessage = (error: unknown): string => logValue(error instanceof Error ? error.message : error)
