import { BaseService, DependsOn, Injectable, Phase, ServicePhase } from '@main/core/lifecycle'

@Injectable('OfficialRelayAccessService')
@ServicePhase(Phase.WhenReady)
@DependsOn(['CherryCloudService', 'RemoteAccessService'])
export class OfficialRelayAccessService extends BaseService {
  protected async onInit(): Promise<void> {}
}
