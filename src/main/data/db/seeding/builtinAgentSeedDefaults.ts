import type { parseBuiltinAgentDefaults } from '@data/services/builtinAgentDefaults'
import { BUILTIN_AGENT_ROLE } from '@shared/ai/builtinAgent'

type BuiltinSeedRole = typeof BUILTIN_AGENT_ROLE.ASSISTANT | typeof BUILTIN_AGENT_ROLE.SUPPORT

export function loadBuiltinAgentSeedDefaults(
  _role: BuiltinSeedRole,
  _locale: 'en-US' | 'zh-CN' = 'en-US'
): ReturnType<typeof parseBuiltinAgentDefaults> {
  throw new Error('Builtin Cherry WorkAgents are disabled in this build')
}
