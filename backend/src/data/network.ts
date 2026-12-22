// COPY of frontend/lib/metro-lines.ts — keep the two in sync until packages/shared exists
// (PLAN.md Phase 1 monorepo). Phase 2 replaces both with the official data in PostgreSQL.

/**
 * Cairo Metro network data for the lines map.
 *
 * PLACEHOLDER: station order follows the public network map, but coordinates are
 * approximate (hand-entered, accurate to roughly 100–300 m). Replace with the
 * official dataset in Phase 2, when this moves to the API (`GET /api/v1/lines`).
 */

export type Station = {
  slug: string
  nameEn: string
  nameAr: string
  /** [latitude, longitude] */
  coords: [number, number]
}

export type MetroLine = {
  slug: string
  number: number
  colorHex: string
  nameEn: string
  nameAr: string
  stations: Station[]
}

// Stations are defined once and shared, so interchanges are the same object on every line.
const S = {
  // Line 1
  helwan: { slug: 'helwan', nameEn: 'Helwan', nameAr: 'حلوان', coords: [29.8489, 31.3342] },
  ainHelwan: { slug: 'ain-helwan', nameEn: 'Ain Helwan', nameAr: 'عين حلوان', coords: [29.8626, 31.3247] },
  helwanUniversity: { slug: 'helwan-university', nameEn: 'Helwan University', nameAr: 'جامعة حلوان', coords: [29.8694, 31.32] },
  wadiHof: { slug: 'wadi-hof', nameEn: 'Wadi Hof', nameAr: 'وادي حوف', coords: [29.8794, 31.3135] },
  hadayekHelwan: { slug: 'hadayek-helwan', nameEn: 'Hadayek Helwan', nameAr: 'حدائق حلوان', coords: [29.8971, 31.304] },
  elMaasara: { slug: 'el-maasara', nameEn: 'El-Maasara', nameAr: 'المعصرة', coords: [29.9061, 31.2995] },
  toraElAsmant: { slug: 'tora-el-asmant', nameEn: 'Tora El-Asmant', nameAr: 'طرة الأسمنت', coords: [29.9259, 31.2878] },
  kozzika: { slug: 'kozzika', nameEn: 'Kozzika', nameAr: 'كوتسيكا', coords: [29.9361, 31.2817] },
  toraElBalad: { slug: 'tora-el-balad', nameEn: 'Tora El-Balad', nameAr: 'طرة البلد', coords: [29.9467, 31.273] },
  thakanatElMaadi: { slug: 'thakanat-el-maadi', nameEn: 'Thakanat El-Maadi', nameAr: 'ثكنات المعادي', coords: [29.953, 31.2629] },
  maadi: { slug: 'maadi', nameEn: 'Maadi', nameAr: 'المعادي', coords: [29.9603, 31.2577] },
  hadayekElMaadi: { slug: 'hadayek-el-maadi', nameEn: 'Hadayek El-Maadi', nameAr: 'حدائق المعادي', coords: [29.9702, 31.2505] },
  darElSalam: { slug: 'dar-el-salam', nameEn: 'Dar El-Salam', nameAr: 'دار السلام', coords: [29.9821, 31.2422] },
  elZahraa: { slug: 'el-zahraa', nameEn: 'El-Zahraa', nameAr: 'الزهراء', coords: [29.9953, 31.2312] },
  marGirgis: { slug: 'mar-girgis', nameEn: 'Mar Girgis', nameAr: 'مار جرجس', coords: [30.0061, 31.2296] },
  elMalekElSaleh: { slug: 'el-malek-el-saleh', nameEn: 'El-Malek El-Saleh', nameAr: 'الملك الصالح', coords: [30.0177, 31.2311] },
  sayedaZeinab: { slug: 'al-sayeda-zeinab', nameEn: 'Al-Sayeda Zeinab', nameAr: 'السيدة زينب', coords: [30.0293, 31.2353] },
  saadZaghloul: { slug: 'saad-zaghloul', nameEn: 'Saad Zaghloul', nameAr: 'سعد زغلول', coords: [30.0369, 31.2384] },
  sadat: { slug: 'sadat', nameEn: 'Sadat', nameAr: 'السادات', coords: [30.0444, 31.2357] },
  nasser: { slug: 'nasser', nameEn: 'Nasser', nameAr: 'جمال عبد الناصر', coords: [30.0535, 31.2387] },
  orabi: { slug: 'orabi', nameEn: 'Orabi', nameAr: 'عرابي', coords: [30.0573, 31.2421] },
  shohadaa: { slug: 'al-shohadaa', nameEn: 'Al-Shohadaa', nameAr: 'الشهداء', coords: [30.0617, 31.2461] },
  ghamra: { slug: 'ghamra', nameEn: 'Ghamra', nameAr: 'غمرة', coords: [30.0688, 31.2647] },
  elDemerdash: { slug: 'el-demerdash', nameEn: 'El-Demerdash', nameAr: 'الدمرداش', coords: [30.0773, 31.2779] },
  manshietElSadr: { slug: 'manshiet-el-sadr', nameEn: 'Manshiet El-Sadr', nameAr: 'منشية الصدر', coords: [30.082, 31.2876] },
  kobriElQobba: { slug: 'kobri-el-qobba', nameEn: 'Kobri El-Qobba', nameAr: 'كوبري القبة', coords: [30.0871, 31.2941] },
  hammamatElQobba: { slug: 'hammamat-el-qobba', nameEn: 'Hammamat El-Qobba', nameAr: 'حمامات القبة', coords: [30.0912, 31.299] },
  sarayElQobba: { slug: 'saray-el-qobba', nameEn: 'Saray El-Qobba', nameAr: 'سراي القبة', coords: [30.098, 31.3045] },
  hadayekElZaitoun: { slug: 'hadayek-el-zaitoun', nameEn: 'Hadayek El-Zaitoun', nameAr: 'حدائق الزيتون', coords: [30.1055, 31.3101] },
  helmeyetElZaitoun: { slug: 'helmeyet-el-zaitoun', nameEn: 'Helmeyet El-Zaitoun', nameAr: 'حلمية الزيتون', coords: [30.1138, 31.3138] },
  elMatareyya: { slug: 'el-matareyya', nameEn: 'El-Matareyya', nameAr: 'المطرية', coords: [30.1214, 31.3138] },
  ainShams: { slug: 'ain-shams', nameEn: 'Ain Shams', nameAr: 'عين شمس', coords: [30.1311, 31.319] },
  ezbetElNakhl: { slug: 'ezbet-el-nakhl', nameEn: 'Ezbet El-Nakhl', nameAr: 'عزبة النخل', coords: [30.1393, 31.3244] },
  elMarg: { slug: 'el-marg', nameEn: 'El-Marg', nameAr: 'المرج', coords: [30.1521, 31.3357] },
  newElMarg: { slug: 'new-el-marg', nameEn: 'New El-Marg', nameAr: 'المرج الجديدة', coords: [30.1635, 31.3383] },

  // Line 2
  shubraElKheima: { slug: 'shubra-el-kheima', nameEn: 'Shubra El-Kheima', nameAr: 'شبرا الخيمة', coords: [30.1225, 31.2446] },
  kolietElZeraa: { slug: 'koliet-el-zeraa', nameEn: 'Koliet El-Zeraa', nameAr: 'كلية الزراعة', coords: [30.1139, 31.2486] },
  mezallat: { slug: 'mezallat', nameEn: 'Mezallat', nameAr: 'المظلات', coords: [30.1046, 31.2459] },
  khalafawy: { slug: 'khalafawy', nameEn: 'Khalafawy', nameAr: 'الخلفاوي', coords: [30.0981, 31.2453] },
  stTeresa: { slug: 'st-teresa', nameEn: 'St. Teresa', nameAr: 'سانت تريزا', coords: [30.0884, 31.2455] },
  rodElFarag: { slug: 'rod-el-farag', nameEn: 'Rod El-Farag', nameAr: 'روض الفرج', coords: [30.0806, 31.2454] },
  massara: { slug: 'massara', nameEn: 'Massara', nameAr: 'مسرة', coords: [30.071, 31.245] },
  attaba: { slug: 'attaba', nameEn: 'Attaba', nameAr: 'العتبة', coords: [30.0526, 31.2468] },
  mohamedNaguib: { slug: 'mohamed-naguib', nameEn: 'Mohamed Naguib', nameAr: 'محمد نجيب', coords: [30.0453, 31.2443] },
  opera: { slug: 'opera', nameEn: 'Opera', nameAr: 'الأوبرا', coords: [30.042, 31.2249] },
  dokki: { slug: 'dokki', nameEn: 'Dokki', nameAr: 'الدقي', coords: [30.0384, 31.212] },
  elBohoth: { slug: 'el-bohoth', nameEn: 'El-Bohoth', nameAr: 'البحوث', coords: [30.0358, 31.2003] },
  cairoUniversity: { slug: 'cairo-university', nameEn: 'Cairo University', nameAr: 'جامعة القاهرة', coords: [30.0261, 31.2011] },
  faisal: { slug: 'faisal', nameEn: 'Faisal', nameAr: 'فيصل', coords: [30.0174, 31.204] },
  giza: { slug: 'giza', nameEn: 'Giza', nameAr: 'الجيزة', coords: [30.0106, 31.207] },
  ommElMasryeen: { slug: 'omm-el-masryeen', nameEn: 'Omm El-Masryeen', nameAr: 'أم المصريين', coords: [30.0053, 31.2081] },
  sakiatMekki: { slug: 'sakiat-mekki', nameEn: 'Sakiat Mekki', nameAr: 'ساقية مكي', coords: [29.9955, 31.2085] },
  elMounib: { slug: 'el-mounib', nameEn: 'El-Mounib', nameAr: 'المنيب', coords: [29.9817, 31.2121] },

  // Line 3 (main line, Adly Mansour ↔ Kit Kat)
  adlyMansour: { slug: 'adly-mansour', nameEn: 'Adly Mansour', nameAr: 'عدلي منصور', coords: [30.1466, 31.4213] },
  elHaykestep: { slug: 'el-haykestep', nameEn: 'El-Haykestep', nameAr: 'الهايكستب', coords: [30.144, 31.4044] },
  omarIbnElKhattab: { slug: 'omar-ibn-el-khattab', nameEn: 'Omar Ibn El-Khattab', nameAr: 'عمر بن الخطاب', coords: [30.1405, 31.3946] },
  qobaa: { slug: 'qobaa', nameEn: 'Qobaa', nameAr: 'قباء', coords: [30.1347, 31.3839] },
  heshamBarakat: { slug: 'hesham-barakat', nameEn: 'Hesham Barakat', nameAr: 'هشام بركات', coords: [30.131, 31.3729] },
  elNozha: { slug: 'el-nozha', nameEn: 'El-Nozha', nameAr: 'النزهة', coords: [30.1283, 31.36] },
  nadiElShams: { slug: 'nadi-el-shams', nameEn: 'Nadi El-Shams', nameAr: 'نادي الشمس', coords: [30.1225, 31.3439] },
  alfMaskan: { slug: 'alf-maskan', nameEn: 'Alf Maskan', nameAr: 'ألف مسكن', coords: [30.118, 31.3399] },
  heliopolisSquare: { slug: 'heliopolis-square', nameEn: 'Heliopolis Square', nameAr: 'ميدان هليوبوليس', coords: [30.108, 31.3381] },
  haroun: { slug: 'haroun', nameEn: 'Haroun', nameAr: 'هارون', coords: [30.101, 31.3329] },
  alAhram: { slug: 'al-ahram', nameEn: 'Al-Ahram', nameAr: 'الأهرام', coords: [30.0915, 31.3263] },
  koleyetElBanat: { slug: 'koleyet-el-banat', nameEn: 'Koleyet El-Banat', nameAr: 'كلية البنات', coords: [30.0838, 31.3289] },
  stadium: { slug: 'stadium', nameEn: 'Stadium', nameAr: 'الاستاد', coords: [30.0731, 31.3172] },
  fairZone: { slug: 'fair-zone', nameEn: 'Fair Zone', nameAr: 'أرض المعارض', coords: [30.0734, 31.301] },
  abbassia: { slug: 'abbassia', nameEn: 'Abbassia', nameAr: 'العباسية', coords: [30.0698, 31.2809] },
  abdouPasha: { slug: 'abdou-pasha', nameEn: 'Abdou Pasha', nameAr: 'عبده باشا', coords: [30.0647, 31.2748] },
  elGeish: { slug: 'el-geish', nameEn: 'El-Geish', nameAr: 'الجيش', coords: [30.0617, 31.2669] },
  babElShaariya: { slug: 'bab-el-shaariya', nameEn: 'Bab El-Shaariya', nameAr: 'باب الشعرية', coords: [30.0539, 31.2561] },
  maspero: { slug: 'maspero', nameEn: 'Maspero', nameAr: 'ماسبيرو', coords: [30.0556, 31.2321] },
  safaaHegazy: { slug: 'safaa-hegazy', nameEn: 'Safaa Hegazy', nameAr: 'صفاء حجازي', coords: [30.0626, 31.2229] },
  kitKat: { slug: 'kit-kat', nameEn: 'Kit Kat', nameAr: 'الكيت كات', coords: [30.0668, 31.213] },
} satisfies Record<string, Station>

export const METRO_LINES: MetroLine[] = [
  {
    slug: 'line-1',
    number: 1,
    colorHex: '#E2231A',
    nameEn: 'Line 1',
    nameAr: 'الخط الأول',
    stations: [
      S.helwan, S.ainHelwan, S.helwanUniversity, S.wadiHof, S.hadayekHelwan, S.elMaasara,
      S.toraElAsmant, S.kozzika, S.toraElBalad, S.thakanatElMaadi, S.maadi, S.hadayekElMaadi,
      S.darElSalam, S.elZahraa, S.marGirgis, S.elMalekElSaleh, S.sayedaZeinab, S.saadZaghloul,
      S.sadat, S.nasser, S.orabi, S.shohadaa, S.ghamra, S.elDemerdash, S.manshietElSadr,
      S.kobriElQobba, S.hammamatElQobba, S.sarayElQobba, S.hadayekElZaitoun,
      S.helmeyetElZaitoun, S.elMatareyya, S.ainShams, S.ezbetElNakhl, S.elMarg, S.newElMarg,
    ],
  },
  {
    slug: 'line-2',
    number: 2,
    colorHex: '#0057A8',
    nameEn: 'Line 2',
    nameAr: 'الخط الثاني',
    stations: [
      S.shubraElKheima, S.kolietElZeraa, S.mezallat, S.khalafawy, S.stTeresa, S.rodElFarag,
      S.massara, S.shohadaa, S.attaba, S.mohamedNaguib, S.sadat, S.opera, S.dokki, S.elBohoth,
      S.cairoUniversity, S.faisal, S.giza, S.ommElMasryeen, S.sakiatMekki, S.elMounib,
    ],
  },
  {
    slug: 'line-3',
    number: 3,
    colorHex: '#009D44',
    nameEn: 'Line 3',
    nameAr: 'الخط الثالث',
    stations: [
      S.adlyMansour, S.elHaykestep, S.omarIbnElKhattab, S.qobaa, S.heshamBarakat, S.elNozha,
      S.nadiElShams, S.alfMaskan, S.heliopolisSquare, S.haroun, S.alAhram, S.koleyetElBanat,
      S.stadium, S.fairZone, S.abbassia, S.abdouPasha, S.elGeish, S.babElShaariya, S.attaba,
      S.nasser, S.maspero, S.safaaHegazy, S.kitKat,
    ],
  },
]

/** Lines that serve a station, for marking interchanges. */
export function linesAtStation(stationSlug: string): MetroLine[] {
  return METRO_LINES.filter((line) => line.stations.some((s) => s.slug === stationSlug))
}

export function getLine(slug: string | null | undefined): MetroLine | undefined {
  return METRO_LINES.find((line) => line.slug === slug)
}
