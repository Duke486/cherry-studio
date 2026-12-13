import { uniqBy } from 'es-toolkit/compat'
import { useCallback, useEffect, useMemo } from 'react'
import useSWR from 'swr'

import { usePersistCache } from '@data/hooks/useCache'
import {
  useModelSelectorData,
  type ModelSelectorFilter,
  type UseModelSelectorDataOptions
} from '@renderer/components/ModelSelector'
import { getModelDisplayTags, MODEL_DISPLAY_CAPABILITY_TAGS } from '@renderer/components/tags/Model'
import { useCherryCloudModelAvailability } from '@renderer/hooks/useCherryCloudModelAvailability'
import { useCherryCloudPlans } from '@renderer/hooks/useCherryCloudPlans'
import { useProviders } from '@renderer/hooks/useProvider'
import { ipcApi } from '@renderer/ipc'
import { CHERRY_CLOUD_PROVIDER_ID, CHERRYAI_PROVIDER_ID } from '@shared/data/presets/cherryai'
import { createUniqueModelId, MODEL_CAPABILITY, type Model } from '@shared/data/types/model'
import type { Provider } from '@shared/data/types/provider'
import { DEBLOAT, DEBLOAT_HIDDEN_PROVIDER_IDS } from '@shared/debloat'
import type { CherryCloudPlanModel } from '@shared/ipc/schemas/cherryCloud'

export type CherryCloudOfferFilter = (offer: CherryCloudPlanModel) => boolean

export const CHERRY_CLOUD_SELECTOR_PROVIDER_IDS = [CHERRYAI_PROVIDER_ID, CHERRY_CLOUD_PROVIDER_ID] as const
const NON_CHAT_CAPABILITIES = new Set<string>([
  MODEL_CAPABILITY.EMBEDDING,
  MODEL_CAPABILITY.RERANK,
  MODEL_CAPABILITY.IMAGE_GENERATION,
  MODEL_CAPABILITY.VIDEO_GENERATION,
  MODEL_CAPABILITY.AUDIO_GENERATION,
  MODEL_CAPABILITY.AUDIO_TRANSCRIPT
])

export const isCherryCloudChatOffer: CherryCloudOfferFilter = (offer) =>
  !(offer.capabilities ?? []).some((capability) => NON_CHAT_CAPABILITIES.has(capability))

export function useCherryCloudModelSelectorPolicy({
  enabled = true,
  includeAgentOnlyModels = false,
  filter,
  prioritizedProviderIds
}: Pick<UseModelSelectorDataOptions, 'enabled' | 'includeAgentOnlyModels' | 'filter' | 'prioritizedProviderIds'>) {
  const cloudEnabled = enabled && !DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID
  const availability = useCherryCloudModelAvailability(cloudEnabled)
  const [isCherryAIPinned, setCherryAIPinned] = usePersistCache('ui.model_selector.cherryai_pinned')
  const { providers } = useProviders({ enabled: true }, { enabled: cloudEnabled })
  const orderedProviderIds = useMemo(() => {
    if (DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID) return prioritizedProviderIds ?? []
    if (isCherryAIPinned) return [...CHERRY_CLOUD_SELECTOR_PROVIDER_IDS, ...(prioritizedProviderIds ?? [])]

    const otherProviderIds = [...(prioritizedProviderIds ?? []), ...providers.map(({ id }) => id)].filter(
      (id) => !CHERRY_CLOUD_SELECTOR_PROVIDER_IDS.some((cloudId) => cloudId === id)
    )
    return [...otherProviderIds, ...CHERRY_CLOUD_SELECTOR_PROVIDER_IDS]
  }, [isCherryAIPinned, prioritizedProviderIds, providers])
  const { isModelHidden, isModelFree, getModelDescription, isModelUnavailable } = availability
  const modelFilter = useCallback<ModelSelectorFilter>(
    (model, provider) => {
      if (DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID) {
        if (DEBLOAT_HIDDEN_PROVIDER_IDS.has(model.providerId)) return false
        return filter?.(model, provider) ?? true
      }
      return !isModelHidden(model, includeAgentOnlyModels) && (filter?.(model, provider) ?? true)
    },
    [isModelHidden, filter, includeAgentOnlyModels]
  )
  const getModelPresentation = useCallback(
    (model: Model, provider: Provider) => {
      const staticTags = getModelDisplayTags(model, undefined, provider)
      if (DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID) {
        return {
          tags: staticTags,
          description: undefined,
          disabled: false,
          priority: 0
        }
      }
      const tags = isModelFree(model) && !staticTags.includes('free') ? [...staticTags, 'free' as const] : staticTags
      return {
        tags,
        description: getModelDescription(model),
        disabled: isModelUnavailable(model),
        priority: isModelFree(model) ? 1 : 0
      }
    },
    [getModelDescription, isModelFree, isModelUnavailable]
  )
  return {
    availability,
    modelFilter,
    getModelPresentation,
    prioritizedProviderIds: orderedProviderIds,
    isCherryAIPinned,
    setCherryAIPinned
  }
}

/** Cloud-aware resolution for consumers that classify saved selections without rendering a picker. */
export function useCherryCloudModelSelectorData(options: UseModelSelectorDataOptions) {
  const { availability, modelFilter, getModelPresentation, prioritizedProviderIds } =
    useCherryCloudModelSelectorPolicy(options)
  const composition = useMemo(
    () =>
      DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID
        ? { getModelPresentation }
        : {
            getModelPresentation,
            providerGroups: [{ id: CHERRYAI_PROVIDER_ID, providerIds: CHERRY_CLOUD_SELECTOR_PROVIDER_IDS }]
          },
    [getModelPresentation]
  )
  const data = useModelSelectorData({
    ...options,
    filter: modelFilter,
    prioritizedProviderIds,
    composition
  })
  return {
    ...data,
    cloudAvailabilityReady: DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID ? true : availability.isAvailabilityReady,
    cloudAvailabilityError: DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID ? null : availability.availabilityError
  }
}

/** What a locked row asks of the user: sign in for a free model, subscribe, or authorize AMD. */
export type CherryCloudOfferKind = 'sign_in' | 'subscription' | 'amd'

export function useCherryCloudModelSelectorOffers(
  enabled: boolean,
  includeAgentOnlyModels: boolean,
  offerFilter: CherryCloudOfferFilter,
  showOffers: boolean
) {
  const effectiveEnabled = enabled && !DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID
  const effectiveShowOffers = showOffers && !DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID
  const { session, plansQuery, activePaid, upcomingPaid, isPlansReady } = useCherryCloudPlans(effectiveEnabled)
  const { amdActivationRequiredModels, signInRequiredModels } = useCherryCloudModelAvailability(effectiveEnabled)
  const [cachedPlanModels, setCachedPlanModels] = usePersistCache('ui.cherry_cloud.plan_models')
  const livePlanModels = useMemo(
    () =>
      plansQuery.data &&
      uniqBy(
        plansQuery.data.available_plans.filter((plan) => !plan.is_free).flatMap((plan) => plan.models ?? []),
        (model) => model.id
      ),
    [plansQuery.data]
  )
  useEffect(() => {
    if (livePlanModels && isPlansReady) setCachedPlanModels(livePlanModels)
  }, [isPlansReady, livePlanModels, setCachedPlanModels])
  const signedOut = !DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID && session.status?.phase === 'signed-out'
  const { data: publicPlans } = useSWR(
    effectiveEnabled && effectiveShowOffers && signedOut ? 'cherry-cloud/public-plans' : null,
    () => ipcApi.request('cherry_cloud.public_plans.get'),
    { shouldRetryOnError: false }
  )
  const paidPlan = DEBLOAT.DISABLE_CHERRY_ACCOUNT_AND_PAID ? undefined : (activePaid ?? upcomingPaid)
  const canOfferSubscription = effectiveShowOffers && (signedOut || (isPlansReady && !paidPlan))
  const offers = useMemo(() => {
    if (!effectiveShowOffers) return []
    const publicModels = (free: boolean) =>
      publicPlans?.plans.filter((plan) => plan.is_free === free).flatMap((plan) => plan.models)
    const subscriptionModels = canOfferSubscription
      ? signedOut
        ? (publicModels(false) ?? cachedPlanModels)
        : (livePlanModels ?? [])
      : []
    const candidates: { kind: CherryCloudOfferKind; offer: CherryCloudPlanModel }[] = [
      ...[...(signedOut ? (publicModels(true) ?? []) : []), ...signInRequiredModels].map((offer) => ({
        kind: 'sign_in' as const,
        offer
      })),
      ...subscriptionModels.map((offer) => ({ kind: 'subscription' as const, offer })),
      ...amdActivationRequiredModels.map((offer) => ({ kind: 'amd' as const, offer }))
    ]
    // A model in a free plan is offered as free, never as a reason to subscribe.
    return uniqBy(candidates, ({ offer }) => offer.id)
      .filter(({ offer }) => {
        const features = new Set(offer.available_features)
        return (
          (includeAgentOnlyModels ? features.has('agent') : features.has('chat') && features.has('translate')) &&
          isCherryCloudChatOffer(offer) &&
          offerFilter(offer)
        )
      })
      .map(({ kind, offer }) => ({
        kind,
        offer,
        modelId: createUniqueModelId(CHERRY_CLOUD_PROVIDER_ID, offer.id),
        tags: MODEL_DISPLAY_CAPABILITY_TAGS.filter((tag) => offer.capabilities?.includes(tag))
      }))
  }, [
    effectiveShowOffers,
    canOfferSubscription,
    signedOut,
    publicPlans,
    cachedPlanModels,
    livePlanModels,
    amdActivationRequiredModels,
    signInRequiredModels,
    includeAgentOnlyModels,
    offerFilter
  ])
  return { offers, paidPlan, canOfferSubscription, signedOut }
}
