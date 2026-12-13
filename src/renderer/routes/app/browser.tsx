import { createFileRoute } from '@tanstack/react-router'

import { normalizeBrowserEntryUrl } from '@shared/utils/browserUrl'

export const Route = createFileRoute('/app/browser')({
  validateSearch: (search): { url?: string } => {
    if (typeof search.url !== 'string' || !search.url.trim()) return { url: undefined }
    return {
      url: search.url === 'about:blank' ? 'about:blank' : normalizeBrowserEntryUrl(search.url)
    }
  },
  component: () => null
})
