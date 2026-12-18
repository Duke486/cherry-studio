import type { ReasoningEffort } from '../schemas/enums'
import { defineProvider } from './types'
import { EFFORT, modeWire } from './wires'

const deepInfraEffortWire = modeWire('reasoning_effort', { off: 'none', effort: EFFORT })

const deepSeekV41FlashPricing = {
  cacheRead: { currency: 'USD' as const, perMillionTokens: 0.006 },
  input: { currency: 'USD' as const, perMillionTokens: 0.2 },
  output: { currency: 'USD' as const, perMillionTokens: 0.6 }
}

const deepSeekV41FlashReasoning = {
  'openai-chat-completions': {
    support: {
      controls: [
        {
          kind: 'effort' as const,
          values: ['none', 'low', 'medium', 'high'] as ReasoningEffort[],
          default: 'low' as const
        }
      ],
      defaultEffort: 'low' as const
    },
    wire: deepInfraEffortWire
  }
}

export default defineProvider({
  id: 'deepinfra',
  name: 'DeepInfra',
  availableInEditions: ['global', 'cn'],
  defaultChatEndpoint: 'openai-chat-completions',
  endpointConfigs: {
    'openai-chat-completions': {
      adapterFamily: 'openai-compatible',
      baseUrl: 'https://api.deepinfra.com/v1/openai',
      modelsApiUrls: { default: 'https://api.deepinfra.com/v1/openai/models' },
      reasoningFormat: {
        type: 'openai-chat',
        wire: deepInfraEffortWire
      }
    }
  },
  metadata: {
    website: {
      apiKey: 'https://deepinfra.com/dash/api_keys',
      docs: 'https://deepinfra.com/docs',
      models: 'https://deepinfra.com/models',
      official: 'https://deepinfra.com'
    }
  },
  supplementModelsFromRegistry: true,
  overrides: [
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1214',
      modelId: 'deepseek-v4-1-flash',
      pricing: deepSeekV41FlashPricing,
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4.1-Flash',
      modelId: 'deepseek-v4-1-flash',
      pricing: deepSeekV41FlashPricing,
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
      modelId: 'deepseek-v4-1-flash',
      pricing: deepSeekV41FlashPricing,
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4-Flash',
      modelId: 'deepseek-v4-flash',
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4-Flash-Vision-Exp',
      modelId: 'deepseek-v4-flash-vision-exp',
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'deepseek-ai/DeepSeek-V4-Pro',
      modelId: 'deepseek-v4-pro',
      reasoningContracts: deepSeekV41FlashReasoning
    },
    {
      apiModelId: 'Qwen/Qwen3.8-Flash',
      modelId: 'qwen3-8-flash'
    },
    {
      apiModelId: 'zai-org/GLM-5.3-Flash',
      modelId: 'glm-5-3-flash'
    }
  ]
})
