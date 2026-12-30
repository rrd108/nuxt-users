import { describe, it, expect } from 'vitest'
import { logErrorMessage, logValue } from '../../src/runtime/server/utils/log-value'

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
