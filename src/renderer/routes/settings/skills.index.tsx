import { createFileRoute } from '@tanstack/react-router'
import * as z from 'zod'

const skillsIndexSearchSchema = z.object({
  scope: z.enum(['all', 'system', 'builtin']).optional()
})

export const Route = createFileRoute('/settings/skills/')({
  validateSearch: (search: Record<string, unknown>) => {
    const parsed = skillsIndexSearchSchema.safeParse(search)
    return parsed.success ? parsed.data : { scope: 'all' as const }
  },
  component: () => null
})
