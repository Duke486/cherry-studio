import type { DbType, ISeeder } from '../../types'

export class CherryDoctorRuntimeUpgradeSeeder implements ISeeder {
  readonly name = 'cherryDoctorRuntimeUpgrade'
  readonly description = 'Disabled in debloated build'
  readonly version = 'disabled'

  run(_db: DbType): void {}
}
