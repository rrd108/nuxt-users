import { describe, it, expect } from 'vitest'
import { logEmail, logErrorMessage, logPath, logValue } from '../../src/runtime/server/utils/log-value'

describe('logValue', () => {
  it('leaves a normal value as it is', () => {
    expect(logValue('árvíz+tag@example.com')).toBe('árvíz+tag@example.com')
  })

  it.each([
    ['a\r\n[Nuxt Users] forged', 'a\\u000d\\u000a[Nuxt Users] forged'],
    ['a\u2028b\u2029c\u0085d', 'a\\u2028b\\u2029c\\u0085d'],
    ['\u001B[2Khidden', '\\u001b[2Khidden'],
    ['abc\u202Edef', 'abc\\u202edef']
  ])('escapes line breaks and control characters: %j', (value, expected) => {
    expect(logValue(value)).toBe(expected)
  })

  it('caps the length', () => {
    expect(logValue('a'.repeat(5000))).toBe(`${'a'.repeat(300)}…`)
  })

  it.each([
    [['x\ny', 'z'], '["x\\ny","z"]'],
    [{ toString: 1 }, '{"toString":1}'],
    [undefined, 'undefined']
  ])('accepts a value that is not a string: %j', (value, expected) => {
    expect(logValue(value)).toBe(expected)
  })
})

describe('logErrorMessage', () => {
  it('gives only the message, on a single line', () => {
    // mysql2 puts the whole query, values included, on its errors
    const error = Object.assign(new Error('550 rejected\n550 no such user'), { sql: 'INSERT INTO users VALUES (\'$2b$10$hash\')' })

    expect(logErrorMessage(error)).toBe('550 rejected\\u000a550 no such user')
  })

  it('accepts something thrown that is not an error', () => {
    expect(logErrorMessage('plain\ntext')).toBe('plain\\u000atext')
  })
})

describe('logEmail', () => {
  it.each([
    ['john.doe@example.com', 'j***@example.com'],
    ['árvíz@example.hu', 'á***@example.hu'],
    ['x@example.com\r\n[Nuxt Users] forged', 'x***@example.com\\u000d\\u000a[Nuxt Users] forged'],
    // Someone can type a password in the email field
    ['MySecret-123', '(not an email)'],
    [{ a: 1 }, '(not an email)']
  ])('%j becomes %s', (value, expected) => {
    expect(logEmail(value)).toBe(expected)
  })
})

describe('logPath', () => {
  it('leaves out the query, which can hold tokens and emails', () => {
    expect(logPath('/reset-password?token=secret&email=a%40example.com')).toBe('/reset-password')
  })
})

describe('emails in error messages', () => {
  it('are masked', () => {
    expect(logErrorMessage(new Error('Duplicate entry \'john@example.com\' for key; 550 <jane@example.com> rejected')))
      .toBe('Duplicate entry \'j***@example.com\' for key; 550 <j***@example.com> rejected')
  })
})
