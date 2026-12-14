import { useTranslation } from 'react-i18next'

import scanZh from '@renderer/assets/images/deviceConnections/scan-zh.webp'

// Debloat fork: dropped 1.56 MB of promotional PNG slides (mobile-image/agent/chat)
// and scan-en.webp while keeping the Chinese QR scan helper for Device Connections.
export function MobileAppShowcase({ isScanning }: { isScanning: boolean }) {
  const { t } = useTranslation()

  if (!isScanning) return null

  return (
    <img
      className="mx-auto w-full max-w-51 rounded-3xl border border-border"
      width={828}
      height={1800}
      src={scanZh}
      alt={t('deviceConnections.setup.scan')}
    />
  )
}
