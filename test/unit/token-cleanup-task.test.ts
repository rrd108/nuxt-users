import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { configureTokenCleanup, resolveCleanupSchedule } from '../../src/token-cleanup-task'

const TASK = 'nuxt-users:cleanup-tokens'
type NitroConfig = Parameters<typeof configureTokenCleanup>[0]
const resolvePath = (path: string) => fileURLToPath(new URL(`../../src/${path}`, import.meta.url))

const configure = (nitroConfig: NitroConfig, schedule: string | false | null) => {
  configureTokenCleanup(nitroConfig, schedule, resolvePath)
  return nitroConfig
}

describe('token cleanup task in the Nitro config', () => {
  it('registers the task it schedules, so Nitro does not drop it', () => {
    const { scheduledTasks, tasks } = configure({}, '0 2 * * *')

    expect(scheduledTasks).toEqual({ '0 2 * * *': [TASK] })
    expect(tasks).toHaveProperty([TASK])
  })

  it('points the task at a handler file that exists', () => {
    const { tasks } = configure({}, '0 2 * * *')

    expect(existsSync(`${tasks![TASK]!.handler}.ts`)).toBe(true)
  })

  it.each([false, null] as const)('keeps the task runnable by hand when the schedule is %s', (schedule) => {
    const { scheduledTasks, tasks } = configure({}, schedule)

    expect(scheduledTasks).toBeUndefined()
    expect(tasks).toHaveProperty([TASK])
  })

  it('keeps the tasks and schedules the application defines', () => {
    const own = { handler: '/app/server/tasks/report.ts', description: 'Report' }
    const { scheduledTasks, tasks } = configure({
      tasks: { report: own },
      // Nitro accepts a single name as well as a list
      scheduledTasks: { '0 2 * * *': 'report', '0 5 * * *': ['report'] }
    }, '0 2 * * *')

    expect(tasks!.report).toEqual(own)
    expect(scheduledTasks).toEqual({ '0 2 * * *': ['report', TASK], '0 5 * * *': ['report'] })
  })
})

describe('token cleanup schedule', () => {
  const DEFAULT = '0 2 * * *'

  it('is disabled by null, which merging with the defaults would drop', () => {
    expect(resolveCleanupSchedule(DEFAULT, undefined, { tokenCleanupSchedule: null })).toBeNull()
    expect(resolveCleanupSchedule(DEFAULT, { tokenCleanupSchedule: null }, { tokenCleanupSchedule: '0 5 * * *' })).toBeNull()
  })

  it('uses the merged value when null is not the strongest setting', () => {
    expect(resolveCleanupSchedule(DEFAULT, undefined, {})).toBe(DEFAULT)
    expect(resolveCleanupSchedule(false, undefined, { tokenCleanupSchedule: false })).toBe(false)
    expect(resolveCleanupSchedule('0 5 * * *', { tokenCleanupSchedule: '0 5 * * *' }, { tokenCleanupSchedule: null })).toBe('0 5 * * *')
  })
})
