import { BaseService, DependsOn, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

@Injectable('ErrorReportingService')
@ServicePhase(Phase.BeforeReady)
@DependsOn(['PreferenceService'])
export class ErrorReportingService extends BaseService {
  get enabled(): boolean {
    return false
  }

  protected onInit(): void {}

  filterEvent<T>(_event: T, _hint?: unknown): null {
    return null
  }
}
