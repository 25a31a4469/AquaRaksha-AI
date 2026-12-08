import { LanguageCode, MultilingualText } from '@/types/aquaraksha';

export function t(text: MultilingualText, lang: LanguageCode): string {
  return text[lang] || text.te || text.en;
}

export const UI_STRINGS = {
  appName: {
    te: 'ఆక్వారక్ష AI',
    en: 'AquaRaksha AI',
    hi: 'एक्वारक्षा AI',
  },
  tagline: {
    te: 'మీ చెరువుకు స్మార్ట్ రక్షణ మిత్రుడు',
    en: "Your Farm's Smart Guardian",
    hi: 'आपके तालाब का स्मार्ट रक्षक',
  },
  demoBadge: {
    te: 'నమూనా డేటా (DEMO DATA)',
    en: 'DEMO DATA',
    hi: 'डेमो डेटा',
  },
  manualBadge: {
    te: 'రైతు నమోదు చేసిన డేటా',
    en: 'Farmer Manual Entry',
    hi: 'किसान द्वारा दर्ज डेटा',
  },
  safeLabel: {
    te: 'సురక్షితం',
    en: 'Safe',
    hi: 'सुरक्षित',
  },
  warningLabel: {
    te: 'జాగ్రత్త అవసరం',
    en: 'Be Careful',
    hi: 'सावधान रहें',
  },
  criticalLabel: {
    te: 'ప్రమాదం!',
    en: 'Danger!',
    hi: 'खतरा!',
  },
  lowRisk: {
    te: 'తక్కువ ప్రమాదం (సురక్షితం)',
    en: 'LOW RISK',
    hi: 'कम जोखिम',
  },
  moderateRisk: {
    te: 'మధ్యస్థ ప్రమాదం (జాగ్రత్త)',
    en: 'MODERATE RISK',
    hi: 'मध्यम जोखिम',
  },
  highRisk: {
    te: 'అధిక ప్రమాదం (తక్షణ చర్య)',
    en: 'HIGH RISK',
    hi: 'उच्च जोखिम',
  },
  listenButton: {
    te: 'వినండి',
    en: 'Listen',
    hi: 'सुनें',
  },
  stopListenButton: {
    te: 'ఆపండి',
    en: 'Stop',
    hi: 'रोकें',
  },
  askByVoice: {
    te: 'మాట్లాడి అడగండి',
    en: 'Ask by Voice',
    hi: 'बोलकर पूछें',
  },
  navHome: { te: 'హోమ్', en: 'Home', hi: 'होम' },
  navPonds: { te: 'చెరువులు', en: 'Ponds', hi: 'तालाब' },
  navWater: { te: 'నీటి పరీక్ష', en: 'Water', hi: 'पानी जांच' },
  navRisk: { te: 'AI ప్రమాదం', en: 'AI Risk', hi: 'AI जोखिम' },
  navWeather: { te: 'వాతావరణం', en: 'Weather', hi: 'मौसम' },
  navDisease: { te: 'వ్యాధి నివేదిక', en: 'Health', hi: 'रोग रिपोर्ट' },
  navAssistant: { te: 'వాయిస్ సహాయం', en: 'Voice AI', hi: 'वॉइस AI' },
  navAlerts: { te: 'హెచ్చరికలు', en: 'Alerts', hi: 'अलर्ट' },
  navReports: { te: 'నివేదికలు', en: 'Reports', hi: 'रिपोर्ट' },
  navSettings: { te: 'సెట్టింగ్స్', en: 'Profile', hi: 'सेटिंग्स' },
  navAdmin: { te: 'అడ్మిన్', en: 'Admin', hi: 'एडमिन' },
};

export const VOICE_PRESET_QUESTIONS: MultilingualText[] = [
  {
    te: 'నా చెరువులో నీటి పరిస్థితి ఎలా ఉంది?',
    en: 'How is the water condition in my pond?',
    hi: 'मेरे तालाब के पानी की स्थिति कैसी है?',
  },
  {
    te: 'రొయ్యలు చనిపోతున్నాయి, ఏం చేయాలి?',
    en: 'Shrimp are dying, what should I do?',
    hi: 'झींगा मर रहे हैं, मुझे क्या करना चाहिए?',
  },
  {
    te: 'ఈరోజు చెరువుకు ప్రమాదం ఉందా?',
    en: 'Is there any danger to my pond today?',
    hi: 'क्या आज मेरे तालाब को कोई खतरा है?',
  },
  {
    te: 'నీటిలో ఆక్సిజన్ తక్కువగా ఉందా?',
    en: 'Is oxygen low in the water?',
    hi: 'क्या पानी में ऑक्सीजन कम है?',
  },
];
