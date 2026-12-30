import { describe, it, expect } from 'vitest'
import { findRegistrationInputProblem, withoutAutoLinks, MAX_NAME_LENGTH } from '../../src/runtime/utils/registration-input'

const EMAIL = 'user@example.com'

describe('findRegistrationInputProblem', () => {
  it.each([
    'John Doe', 'Dr.Smith', 'J.R.R. Tolkien', 'O\'Brien-Kovács', 'Śrī Kṛṣṇa Dāsa', '山田太郎', 'Ram S/O Hari', 'a'.repeat(MAX_NAME_LENGTH)
  ])('accepts the name %s', (name) => {
    expect(findRegistrationInputProblem(name, EMAIL)).toBeNull()
  })

  it.each([
    ['   ', 'name_empty'],
    ['a'.repeat(MAX_NAME_LENGTH + 1), 'name_too_long'],
    ['John\nDoe', 'name_invalid'],
    ['John\r\nDoe', 'name_invalid'],
    ['John\u2028Doe', 'name_invalid'],
    ['Win at https://evil.example', 'name_invalid'],
    ['Win at WWW.evil.example', 'name_invalid'],
    [['John'], 'name_invalid']
  ])('rejects the name %j', (name, problem) => {
    expect(findRegistrationInputProblem(name, EMAIL)).toBe(problem)
  })

  it.each([
    EMAIL, 'first.last+tag@sub.example.co.uk', 'o\'brien@example.com', 'árvíz@example.hu'
  ])('accepts the email %s', (email) => {
    expect(findRegistrationInputProblem('John', email)).toBeNull()
  })

  it.each([
    'invalid', 'a@b', 'Foo<victim@example.com>', '"Foo"<victim@example.com>', 'a,victim@example.com',
    'victim@example.com,other', 'victim@example.com;other', 'group:victim@example.com', 'victim(hi)@example.com',
    'victim@example.com\n', 'vic\u0000tim@example.com', `${'a'.repeat(250)}@example.com`
  ])('rejects the email %j', (email) => {
    expect(findRegistrationInputProblem('John', email)).toBe('email_invalid')
  })

  it('rejects an email that is not a string', () => {
    expect(findRegistrationInputProblem('John', [EMAIL])).toBe('email_invalid')
  })
})

describe('withoutAutoLinks', () => {
  it.each([
    ['Win at evil.com', 'Win at evil. com'],
    ['J.R.R. Tolkien', 'J. R. R. Tolkien'],
    ['John Doe Jr.', 'John Doe Jr.']
  ])('%s becomes %s', (name, expected) => {
    expect(withoutAutoLinks(name)).toBe(expected)
  })
})
