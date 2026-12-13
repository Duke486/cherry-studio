import type { TokenUsageData } from '@cherrystudio/analytics-client'

import { type Activatable, BaseService, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

@Injectable('AnalyticsService')
@ServicePhase(Phase.WhenReady)
export class AnalyticsService extends BaseService implements Activatable {
  protected async onInit(): Promise<void> {}

  protected async onReady(): Promise<void> {}

  async onActivate(): Promise<void> {}

  async onDeactivate(): Promise<void> {}

  public trackTokenUsage(_data: TokenUsageData): void {}

  public async trackAppUpdate(): Promise<void> {}
}
