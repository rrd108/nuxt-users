import type { NitroConfig } from 'nitropack'
import type { ModuleOptions } from './types'

type CleanupSchedule = ModuleOptions['tokenCleanupSchedule']

const TASK_NAME = 'nuxt-users:cleanup-tokens'

/**
 * The merged schedule, unless the strongest source that sets it says `null`. Merging skips `null` and
 * falls back to the default schedule, which would run the cleanup in an app that turned it off.
 */
export const resolveCleanupSchedule = (
  merged: CleanupSchedule,
  ...sources: Array<{ tokenCleanupSchedule?: CleanupSchedule } | undefined>
): CleanupSchedule => {
  const strongest = sources.find(source => source?.tokenCleanupSchedule !== undefined)
  return strongest?.tokenCleanupSchedule === null ? null : merged
}

/**
 * Registers the token cleanup task and, when a schedule is set, schedules it. Nitro drops a scheduled
 * name that is missing from `tasks` with only a build warning, so both are set in one place. Without
 * a schedule the task is still registered, so it can be run by hand.
 */
export const configureTokenCleanup = (
  nitroConfig: Pick<NitroConfig, 'tasks' | 'scheduledTasks'>,
  schedule: CleanupSchedule,
  resolvePath: (path: string) => string
): void => {
  nitroConfig.tasks = {
    [TASK_NAME]: {
      handler: resolvePath('./runtime/server/tasks/cleanup-tokens'),
      description: 'Clean up expired session tokens, tokens without expiration, expired email tokens and passkey challenges'
    },
    ...nitroConfig.tasks
  }

  if (schedule) {
    nitroConfig.scheduledTasks = {
      ...nitroConfig.scheduledTasks,
      [schedule]: [nitroConfig.scheduledTasks?.[schedule] ?? [], TASK_NAME].flat()
    }
  }
}
