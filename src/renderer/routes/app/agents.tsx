import { createFileRoute } from '@tanstack/react-router'

export type AgentRouteSearch = {
  agentId?: string
  intent?: 'feedback' | 'skill' | 'task'
  sessionId?: string
  forkReturnSessionId?: string
  skillId?: string
}

export const Route = createFileRoute('/app/agents')({
  validateSearch: (search: Record<string, unknown>): AgentRouteSearch => ({
    agentId: typeof search.agentId === 'string' ? search.agentId : undefined,
    intent:
      search.intent === 'feedback' || search.intent === 'skill' || search.intent === 'task' ? search.intent : undefined,
    sessionId: typeof search.sessionId === 'string' ? search.sessionId : undefined,
    ...(typeof search.forkReturnSessionId === 'string' ? { forkReturnSessionId: search.forkReturnSessionId } : {}),
    ...(typeof search.skillId === 'string' ? { skillId: search.skillId } : {})
  }),
  component: () => null
})
