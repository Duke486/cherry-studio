import type * as NodeScreenshotsModule from 'node-screenshots'

import { ScreenCaptureError } from './types'

export function loadNativeCaptureBackend(): typeof NodeScreenshotsModule {
  throw new ScreenCaptureError('Screen capture backend is disabled in this build')
}

export function nativeCaptureBackendPath(): string {
  throw new ScreenCaptureError('Screen capture backend is disabled in this build')
}
