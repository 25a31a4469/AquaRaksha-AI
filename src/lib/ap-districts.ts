import { DistrictInfo, FarmingStage, SpeciesId, MultilingualText } from '@/types/aquaraksha';

export const AP_DISTRICTS: DistrictInfo[] = [
  {
    id: 'konaseema',
    nameEn: 'Konaseema',
    nameTe: 'కోనసీమ',
    nameHi: 'कोनसीमा',
    lat: 16.5775,
    lon: 82.0061,
    villages: [
      { nameEn: 'Mummidivaram', nameTe: 'ముమ్మిడివరం', nameHi: 'मुम्मिडिवरम' },
      { nameEn: 'Amalapuram', nameTe: 'అమలాపురం', nameHi: 'अमलापुरम' },
      { nameEn: 'Uppalaguptam', nameTe: 'ఉప్పలగుప్తం', nameHi: 'उप्पलगुप्तम' },
    ],
  },
  {
    id: 'west-godavari',
    nameEn: 'West Godavari',
    nameTe: 'పశ్చిమ గోదావరి',
    nameHi: 'पश्चिम गोदावरी',
    lat: 16.5449,
    lon: 81.5212,
    villages: [
      { nameEn: 'Bhimavaram', nameTe: 'భీమవరం', nameHi: 'भीमवरम' },
      { nameEn: 'Akividu', nameTe: 'ఆకివీడు', nameHi: 'आकीवीडु' },
      { nameEn: 'Undi', nameTe: 'ఉండి', nameHi: 'उंडी' },
    ],
  },
  {
    id: 'east-godavari',
    nameEn: 'East Godavari',
    nameTe: 'తూర్పు గోదావరి',
    nameHi: 'पूर्वी गोदावरी',
    lat: 17.0005,
    lon: 81.804,
    villages: [
      { nameEn: 'Kadiam', nameTe: 'కడియం', nameHi: 'कडियम' },
      { nameEn: 'Nidadavole', nameTe: 'నిడదవోలు', nameHi: 'निडदवोलु' },
      { nameEn: 'Kovvur', nameTe: 'కొవ్వూరు', nameHi: 'कोव्वुर' },
    ],
  },
  {
    id: 'krishna',
    nameEn: 'Krishna',
    nameTe: 'కృష్ణా',
    nameHi: 'कृष्णा',
    lat: 16.1875,
    lon: 81.1389,
    villages: [
      { nameEn: 'Kaikaluru', nameTe: 'కైకలూరు', nameHi: 'कैकलूरु' },
      { nameEn: 'Bantumilli', nameTe: 'బంటుమిల్లి', nameHi: 'बंटुमिल्ली' },
      { nameEn: 'Machilipatnam', nameTe: 'మచిలీపట్నం', nameHi: 'मचिलीपट्टनम' },
    ],
  },
  {
    id: 'eluru',
    nameEn: 'Eluru',
    nameTe: 'ఏలూరు',
    nameHi: 'एलूरु',
    lat: 16.7107,
    lon: 81.0952,
    villages: [
      { nameEn: 'Kalidindi', nameTe: 'కలిదిండి', nameHi: 'कलिदिंडी' },
      { nameEn: 'Mandavalli', nameTe: 'మండవల్లి', nameHi: 'मंडवल्ली' },
      { nameEn: 'Bhimadole', nameTe: 'భీమడోలు', nameHi: 'भीमडोलु' },
    ],
  },
  {
    id: 'bapatla',
    nameEn: 'Bapatla',
    nameTe: 'బాపట్ల',
    nameHi: 'बापटला',
    lat: 15.9044,
    lon: 80.4675,
    villages: [
      { nameEn: 'Nizampatnam', nameTe: 'నిజాంపట్నం', nameHi: 'निजामपट्टनम' },
      { nameEn: 'Repalle', nameTe: 'రేపల్లె', nameHi: 'रेपल्ले' },
      { nameEn: 'Chirala', nameTe: 'చీరాల', nameHi: 'चीराला' },
    ],
  },
  {
    id: 'nellore',
    nameEn: 'Nellore',
    nameTe: 'నెల్లూరు',
    nameHi: 'नेल्लोर',
    lat: 14.4426,
    lon: 79.9865,
    villages: [
      { nameEn: 'Gudur', nameTe: 'గూడూరు', nameHi: 'गूडूर' },
      { nameEn: 'Kavali', nameTe: 'కావలి', nameHi: 'कावली' },
      { nameEn: 'Allur', nameTe: 'అల్లూరు', nameHi: 'अल्लूर' },
    ],
  },
  {
    id: 'prakasam',
    nameEn: 'Prakasam',
    nameTe: 'ప్రకాశం',
    nameHi: 'प्रकाशम',
    lat: 15.5057,
    lon: 80.0499,
    villages: [
      { nameEn: 'Ongole', nameTe: 'ఒంగోలు', nameHi: 'ओंगोल' },
      { nameEn: 'Kothapatnam', nameTe: 'కొత్తపట్నం', nameHi: 'कोत्तपट्टनम' },
      { nameEn: 'Singarayakonda', nameTe: 'సింగరాయకొండ', nameHi: 'सिंगरायकोंडा' },
    ],
  },
];

export const SPECIES_META: Record<
  SpeciesId,
  {
    category: 'shrimp' | 'fish';
    label: MultilingualText;
    scientificName: string;
  }
> = {
  vannamei: {
    category: 'shrimp',
    scientificName: 'Litopenaeus vannamei',
    label: {
      te: 'వనామీ రొయ్యలు',
      en: 'Vannamei Shrimp',
      hi: 'वनामी झींगा',
    },
  },
  tiger_shrimp: {
    category: 'shrimp',
    scientificName: 'Penaeus monodon',
    label: {
      te: 'టైగర్ రొయ్యలు',
      en: 'Black Tiger Shrimp',
      hi: 'टाइगर झींगा',
    },
  },
  rohu: {
    category: 'fish',
    scientificName: 'Labeo rohita',
    label: {
      te: 'రోహు చేపలు',
      en: 'Rohu Fish',
      hi: 'रोहू मछली',
    },
  },
  catla: {
    category: 'fish',
    scientificName: 'Catla catla',
    label: {
      te: 'కట్ల చేపలు',
      en: 'Catla Fish',
      hi: 'कतला मछली',
    },
  },
  pangasius: {
    category: 'fish',
    scientificName: 'Pangasianodon hypophthalmus',
    label: {
      te: 'పంగాసియస్ చేపలు',
      en: 'Pangasius Fish',
      hi: 'पंगासियस मछली',
    },
  },
};

export const STAGE_META: Record<FarmingStage, { label: MultilingualText; docRange: string }> = {
  stocking: {
    docRange: 'DOC 1–30',
    label: {
      te: 'పిల్లలు వదిలిన దశ (నర్సరీ)',
      en: 'Stocking / Nursery (DOC 1–30)',
      hi: 'बीज डालने की अवस्था (1–30 दिन)',
    },
  },
  early_growout: {
    docRange: 'DOC 31–60',
    label: {
      te: 'ప్రారంభ పెరుగుదల దశ (31–60 రోజులు)',
      en: 'Early Grow-out (DOC 31–60)',
      hi: 'शुरुआती बढ़वार (31–60 दिन)',
    },
  },
  mid_growout: {
    docRange: 'DOC 61–90',
    label: {
      te: 'మధ్య పెరుగుదల దశ (61–90 రోజులు)',
      en: 'Mid Grow-out (DOC 61–90)',
      hi: 'मध्य बढ़वार (61–90 दिन)',
    },
  },
  pre_harvest: {
    docRange: 'DOC 90+',
    label: {
      te: 'పంట పట్టే దశ (90+ రోజులు)',
      en: 'Pre-Harvest (DOC 90+)',
      hi: 'कटाई से पहले (90+ दिन)',
    },
  },
};

export function getDistrictById(id: string): DistrictInfo {
  return AP_DISTRICTS.find((d) => d.id === id) || AP_DISTRICTS[0];
}
