import { useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@cherrystudio/ui'
import { useDoctorController } from '@renderer/hooks/doctor'
import { openSettingsTab } from '@renderer/services/mainWindowNavigation'
import { POPUP_EXIT_MS, type PopupInjectedProps } from '@renderer/services/popup'
import type { DoctorNavigateTarget, DoctorRunTier } from '@shared/types/doctor'
import type { DoctorAgentIncident } from '@shared/types/doctorAgent'
import type { DoctorPanel } from '@shared/utils/doctor'

import { DoctorChecksPanel } from './DoctorChecksPanel'

export interface DoctorDialogParams {
  readonly initialPanel: DoctorPanel
  readonly initialDescription?: string
  readonly incident?: DoctorAgentIncident
  readonly initialRunTier?: DoctorRunTier
  readonly settingsLayout?: boolean
}

type DoctorDialogProps = DoctorDialogParams & PopupInjectedProps<Record<string, never>>

export function DoctorDialog({
  initialDescription,
  initialRunTier,
  open,
  resolve
}: DoctorDialogProps) {
  const { t } = useTranslation()
  const panelHeadingRef = useRef<HTMLDivElement>(null)

  const finishHandoff = useCallback(
    (action: () => void) => {
      resolve({})
      window.setTimeout(action, POPUP_EXIT_MS)
    },
    [resolve]
  )

  const navigate = useCallback(
    (target: DoctorNavigateTarget) => finishHandoff(() => openSettingsTab(target)),
    [finishHandoff]
  )
  const controller = useDoctorController({
    subject: { kind: 'global' },
    initialDescription,
    initialPanel: 'checks',
    initialRunTier,
    onNavigate: navigate
  })

  const close = useCallback(() => {
    if (controller.isCloseBlocked) return
    resolve({})
  }, [controller.isCloseBlocked, resolve])

  useEffect(() => {
    panelHeadingRef.current?.focus()
  }, [])

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <DialogContent
        aria-describedby={undefined}
        size="xl"
        closeLabel={t('common.close')}
        closeOnOverlayClick={!controller.isCloseBlocked}
        showCloseButton={!controller.isCloseBlocked}
        className="grid max-h-[calc(100vh-100px)] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0"
        onEscapeKeyDown={(event) => {
          if (controller.isCloseBlocked) event.preventDefault()
        }}>
        <DialogHeader className="flex-row items-start gap-3 px-6 pt-6 pr-12 pb-4">
          <div ref={panelHeadingRef} tabIndex={-1} className="min-w-0 flex-1 space-y-1">
            <DialogTitle>{t('settings.doctor.title')}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="contents">
          <DoctorChecksPanel controller={controller} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
