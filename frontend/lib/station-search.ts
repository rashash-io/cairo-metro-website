/**
 * Spelling-tolerant station search for Arabic and English (PLAN.md §5:
 * "tolerant of spelling variants"), e.g. "shohada" / "Al-Shohadaa" / "الشهداء" / "الشهدا".
 */
export function normalizeForSearch(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '') // Latin accents
      .replace(/[\u064b-\u065f\u0670\u0640]/g, '') // Arabic diacritics and tatweel
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[ؤئء]/g, '')
      // Common English transliteration variants
      .replace(/\b(el|al)[\s-]+/g, '')
      .replace(/(.)\1+/g, '$1') // "shohadaa" → "shohada", "mekki" → "meki"
      .replace(/ou/g, 'u')
      .replace(/q/g, 'k') // ق is written both ways: "Qobaa" / "Kobba"
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  )
}

/** cmdk filter: 1 = match, 0 = hidden. Matches every search word against the item's names. */
export function stationFilter(_value: string, search: string, keywords: string[] = []): number {
  const haystack = normalizeForSearch(keywords.join(' '))
  const words = normalizeForSearch(search).split(' ').filter(Boolean)
  return words.every((w) => haystack.includes(w)) ? 1 : 0
}
