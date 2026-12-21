/** Rows touched by a write: db0 passes the driver result through, and every driver names the count differently */
export const affectedRows = (result: unknown): number => {
  const { changes, affectedRows, rowCount } = result as { changes?: number, affectedRows?: number, rowCount?: number }
  return Number(changes ?? affectedRows ?? rowCount ?? 0)
}
