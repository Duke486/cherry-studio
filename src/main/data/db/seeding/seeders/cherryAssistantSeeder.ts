import type { DbType, ISeeder } from '../../types'

export class CherryAssistantSeeder implements ISeeder {
  readonly name = 'cherryAssistant'
  readonly description = 'Disabled in debloated build'
  readonly executionPolicy = 'run-on-change' as const
  readonly version = '2'

  run(_db: DbType): void {}
}
