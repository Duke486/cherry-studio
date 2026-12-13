import type { DbType, ISeeder } from '../../types'

export class CherrySupportSeeder implements ISeeder {
  readonly name = 'cherrySupport'
  readonly description = 'Disabled in debloated build'
  readonly executionPolicy = 'run-on-change' as const
  readonly version = '3'

  run(_db: DbType): void {}
}
