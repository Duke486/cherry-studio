// Debloat fork: ship only the Simplified Chinese Emoji CLDR dataset (~420 KB instead of 12 locales / 5.2 MB).
import dataZH from 'emoji-picker-element-data/zh/cldr/data.json?url'
import { Categories, type Props as EmojiPickerReactProps } from 'emoji-picker-react'

import type { LanguageVarious } from '@shared/data/preference/preferenceTypes'

export type EmojiData = NonNullable<EmojiPickerReactProps['emojiData']>

interface EmojiSkinRecord {
  emoji: string
}

export interface EmojiRecord {
  annotation: string
  emoji: string
  group: number
  order: number
  shortcodes?: string[]
  skins?: EmojiSkinRecord[]
  tags?: string[]
  version: number
}

const DATA_URL_MAP: Record<LanguageVarious, string> = {
  'en-US': dataZH,
  'zh-CN': dataZH,
  'zh-TW': dataZH,
  'cs-CZ': dataZH,
  'de-DE': dataZH,
  'el-GR': dataZH,
  'es-ES': dataZH,
  'fr-FR': dataZH,
  'it-IT': dataZH,
  'ja-JP': dataZH,
  'ko-KR': dataZH,
  'pl-PL': dataZH,
  'pt-PT': dataZH,
  'ro-RO': dataZH,
  'ru-RU': dataZH,
  'th-TH': dataZH,
  'vi-VN': dataZH,
  'tr-TR': dataZH
}

const GROUP_TO_CATEGORY: Partial<Record<number, Categories>> = {
  0: Categories.SMILEYS_PEOPLE,
  1: Categories.SMILEYS_PEOPLE,
  3: Categories.ANIMALS_NATURE,
  4: Categories.FOOD_DRINK,
  5: Categories.TRAVEL_PLACES,
  6: Categories.ACTIVITIES,
  7: Categories.OBJECTS,
  8: Categories.SYMBOLS,
  9: Categories.FLAGS
}

const dataCache = new Map<string, Promise<EmojiData>>()

const nativeEmojiToUnified = (emoji: string): string =>
  Array.from(emoji)
    .map((codePoint) => codePoint.codePointAt(0)?.toString(16).padStart(4, '0'))
    .filter(Boolean)
    .join('-')

const getEmojiNames = (record: EmojiRecord): string[] => {
  const names = [
    ...(record.shortcodes ?? []).map((shortcode) => shortcode.replaceAll(/[_-]+/g, ' ')),
    ...(record.tags ?? []),
    record.annotation
  ]

  return [...new Set(names.map((name) => name.trim().toLowerCase()).filter(Boolean))]
}

export const convertEmojiRecords = (records: EmojiRecord[]): EmojiData => {
  const emojis: EmojiData['emojis'] = {
    [Categories.CUSTOM]: [],
    [Categories.SMILEYS_PEOPLE]: [],
    [Categories.ANIMALS_NATURE]: [],
    [Categories.FOOD_DRINK]: [],
    [Categories.TRAVEL_PLACES]: [],
    [Categories.ACTIVITIES]: [],
    [Categories.OBJECTS]: [],
    [Categories.SYMBOLS]: [],
    [Categories.FLAGS]: []
  }

  for (const record of [...records].sort((left, right) => left.order - right.order)) {
    const category = GROUP_TO_CATEGORY[record.group]
    if (!category) continue

    const variations = record.skins?.map((skin) => nativeEmojiToUnified(skin.emoji))
    emojis[category].push({
      n: getEmojiNames(record),
      u: nativeEmojiToUnified(record.emoji),
      a: String(record.version),
      ...(variations?.length ? { v: variations } : {})
    })
  }

  return { categories: {}, emojis }
}

const loadEmojiDataUrl = (url: string): Promise<EmojiData> => {
  const cached = dataCache.get(url)
  if (cached) return cached

  const promise = fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to load emoji data from ${url}: ${response.status} ${response.statusText}`)
      }

      return response.json() as Promise<EmojiRecord[]>
    })
    .then(convertEmojiRecords)
    .catch((error) => {
      dataCache.delete(url)
      throw error
    })

  dataCache.set(url, promise)
  return promise
}

export const loadEmojiData = async (locale: LanguageVarious): Promise<EmojiData> => {
  const url = DATA_URL_MAP[locale] ?? dataZH
  return await loadEmojiDataUrl(url)
}
