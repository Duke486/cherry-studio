import 'dayjs/locale/zh-cn'
import dayjs from 'dayjs'
import i18n from 'i18next'
import resourcesToBackend from 'i18next-resources-to-backend'
import { initReactI18next } from 'react-i18next'

import { loggerService } from '@logger'
import type { LanguageVarious } from '@shared/data/preference/preferenceTypes'
import { defaultLanguage } from '@shared/utils/languages'

const logger = loggerService.withContext('I18N')

// Debloat fork: ship only the Simplified Chinese locale pack (~0.5 MB instead of 18 packs / 11 MB).
// Map all LanguageVarious keys to zh-CN so persisted preferences and typed lookups stay valid.
const loadZhCn = () => import('./locales/zh-cn.json')

const localeLoaders = {
  'en-US': loadZhCn,
  'zh-CN': loadZhCn,
  'zh-TW': loadZhCn,
  'cs-CZ': loadZhCn,
  'de-DE': loadZhCn,
  'el-GR': loadZhCn,
  'es-ES': loadZhCn,
  'fr-FR': loadZhCn,
  'it-IT': loadZhCn,
  'ja-JP': loadZhCn,
  'ko-KR': loadZhCn,
  'pl-PL': loadZhCn,
  'pt-PT': loadZhCn,
  'ro-RO': loadZhCn,
  'ru-RU': loadZhCn,
  'th-TH': loadZhCn,
  'vi-VN': loadZhCn,
  'tr-TR': loadZhCn
} satisfies Record<LanguageVarious, () => Promise<unknown>>

export const getLanguage = async (): Promise<LanguageVarious> => {
  return 'zh-CN'
}

export const getLanguageCode = async () => {
  return (await getLanguage()).split('-')[0]
}

export const setDayjsLocale = (_language: string) => {
  dayjs.locale('zh-cn')
}

let initPromise: Promise<void> | null = null

const doInit = async (): Promise<void> => {
  const lng = await getLanguage().catch(() => defaultLanguage)

  await i18n
    .use(
      resourcesToBackend((language: string, namespace: string) => {
        if (namespace !== 'translation') return Promise.resolve({})
        const loader = localeLoaders[language as LanguageVarious] ?? loadZhCn
        return loader()
      })
    )
    .use(initReactI18next)
    .init({
      lng,
      fallbackLng: 'zh-CN',
      load: 'currentOnly',
      keySeparator: false,
      initImmediate: false,
      interpolation: {
        escapeValue: false
      },
      saveMissing: true,
      missingKeyHandler: (_1, _2, key) => {
        logger.error(`Missing key: ${key}`)
      }
    })
}

/**
 * Initialize i18next once, lazily. Idempotent: concurrent and repeat callers all
 * await the same in-flight promise. Every window entry must `await initI18n()`
 * before rendering, because translation packs now load asynchronously.
 */
export const initI18n = (): Promise<void> => (initPromise ??= doInit())

export default i18n
