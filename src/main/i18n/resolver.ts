import type { LanguageVarious } from '@shared/data/preference/preferenceTypes'

import ZhCn from './locales/zh-cn.json'

// Debloat fork: ship only Simplified Chinese in main process (~33 KB instead of 18 packs / 750 KB).
const zhCatalog = { translation: ZhCn as Record<string, string> }

const locales: Partial<Record<LanguageVarious, { translation: Record<string, string> }>> = {
  'zh-CN': zhCatalog
}

/** Every language main carries a catalog for — the source of truth other modules should key off of. */
export const SUPPORTED_LANGUAGES: LanguageVarious[] = ['zh-CN']

export const resolveSystemLanguage = (_locale: string): LanguageVarious => 'zh-CN'

export const getAppLanguage = (): LanguageVarious => 'zh-CN'

/**
 * Get translation by key (e.g., 'dialog.save_file')
 * Flat catalog lookup with {{var}} interpolation.
 */
export const t = (key: string, params?: Record<string, string | number>, language?: LanguageVarious): string => {
  const resolve = (translation: Record<string, string>): string | undefined => {
    const result = translation[key]
    return typeof result === 'string' && !result.startsWith('[to be translated]') ? result : undefined
  }

  const catalog = (language ? locales[language]?.translation : undefined) ?? zhCatalog.translation
  const value = resolve(catalog)
  if (value === undefined) {
    return key
  }
  if (!params) {
    return value
  }
  return value.replace(/\{\{\s*(\w+)\s*\}\}/g, (match: string, name: string) =>
    name in params ? String(params[name]) : match
  )
}
