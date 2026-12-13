import { LOCAL_EMBEDDING_PROVIDER_ID } from '@shared/data/presets/localEmbedding'
import type { Provider } from '@shared/data/types/provider'
import { DEBLOAT, DEBLOAT_HIDDEN_PROVIDER_IDS } from '@shared/debloat'
import { isCherryAIProvider } from '@shared/utils/provider'

export function isProviderSettingsListVisibleProvider(provider: Provider): boolean {
  if (
    DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID &&
    (DEBLOAT_HIDDEN_PROVIDER_IDS.has(provider.id) ||
      (provider.presetProviderId && DEBLOAT_HIDDEN_PROVIDER_IDS.has(provider.presetProviderId)))
  ) {
    return false
  }
  // The local embedding provider is download-managed, so exposing generic
  // edit/disable/delete controls would bypass its weight lifecycle checks.
  return !isCherryAIProvider(provider) && provider.id !== LOCAL_EMBEDDING_PROVIDER_ID
}
