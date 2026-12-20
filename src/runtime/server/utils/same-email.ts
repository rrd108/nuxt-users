/**
 * Whether a row found by `WHERE email = ?` really has the address that was asked for.
 * MySQL compares with the column's collation, which can treat different addresses as equal
 * (for example `josé@example.com` and `jose@example.com`). Callers that pick a user by email keep
 * only rows that pass this check. Case is ignored, as in every collation the module supports.
 */
export const sameEmail = (stored: string, requested: string): boolean =>
  stored.normalize('NFC').toLowerCase() === requested.normalize('NFC').toLowerCase()
