export type LangCode =
  | 'en'
  | 'hi'
  | 'kn'
  | 'ta'
  | 'te'
  | 'ml'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'or'
  | 'pa'
  | 'as'
  | 'ur'
  | 'ks'
  | 'sd'
  | 'kok'
  | 'mai'
  | 'doi'
  | 'ne'
  | 'mni'
  | 'sat'
  | 'brx'
  | 'sa';

export interface LanguageOption {
  code: LangCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  speechLang: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', speechLang: 'en-IN' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr', speechLang: 'hi-IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr', speechLang: 'kn-IN' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr', speechLang: 'ta-IN' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr', speechLang: 'te-IN' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', dir: 'ltr', speechLang: 'ml-IN' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr', speechLang: 'bn-IN' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', dir: 'ltr', speechLang: 'mr-IN' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', dir: 'ltr', speechLang: 'gu-IN' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', dir: 'ltr', speechLang: 'or-IN' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', dir: 'ltr', speechLang: 'pa-IN' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', dir: 'ltr', speechLang: 'as-IN' },
  { code: 'ur', nativeName: 'اُردُو', englishName: 'Urdu', dir: 'rtl', speechLang: 'ur-IN' },
  { code: 'ks', nativeName: 'کٲشُر', englishName: 'Kashmiri', dir: 'rtl', speechLang: 'ks-IN' },
  { code: 'sd', nativeName: 'سنڌي', englishName: 'Sindhi', dir: 'rtl', speechLang: 'sd-IN' },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', dir: 'ltr', speechLang: 'kok-IN' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', dir: 'ltr', speechLang: 'mai-IN' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', dir: 'ltr', speechLang: 'doi-IN' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', dir: 'ltr', speechLang: 'ne-IN' },
  { code: 'mni', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', englishName: 'Manipuri', dir: 'ltr', speechLang: 'mni-IN' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', dir: 'ltr', speechLang: 'sat-IN' },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo', dir: 'ltr', speechLang: 'brx-IN' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', dir: 'ltr', speechLang: 'sa-IN' },
];

export interface BaseTranslationPack {
  appTitle: string;
  appSubtitle: string;
  skipToContent: string;
  languageLabel: string;
  themeToggleLight: string;
  themeToggleDark: string;

  tabMapPower: string;
  tabParliament: string;
  tabHistoryCompare: string;
  tabFiscalEconomy: string;
  tabCitizenGuide: string;
  tabAllStatesTable: string;

  scenarioLabel: string;
  era1952: string;
  era1967: string;
  eraCurrent: string;
  eraProj543: string;
  eraProj848: string;
  eraCustom: string;
  customSeatsLabel: string;
  protectFloorLabel: string;

  mapMetricLabel: string;
  metricLokSabha: string;
  metricSeatChange: string;
  metricRajyaSabha: string;
  metricCitizensPerMp: string;
  metricGsdp: string;
  metricGst: string;
  metricReturnPerRupee: string;
  metricFc16Share: string;

  regionNorth: string;
  regionSouth: string;
  regionWest: string;
  regionEast: string;
  regionNortheast: string;
  regionIslands: string;
  allIndia: string;
  hindiBeltLabel: string;
  southIndiaLabel: string;
  restOfIndiaLabel: string;

  lokSabha: string;
  rajyaSabha: string;
  seats: string;
  majorityMark: string;
  twoThirdsMark: string;
  population1971: string;
  population2011: string;
  population2026: string;
  citizensPerMp: string;
  fertilityRate: string;
  gsdpLabel: string;
  perCapitaGsdp: string;
  gstCollection: string;
  fc15Label: string;
  fc16Label: string;
  returnPerRupeeLabel: string;
  changeVsCurrent: string;
  stateTypeState: string;
  stateTypeUt: string;
  selectStatePrompt: string;
  searchStatePlaceholder: string;
  filterRegionLabel: string;
  allRegions: string;

  coalitionTitle: string;
  coalitionDesc: string;
  canFormGovt: string;
  cannotFormGovt: string;
  nominatedNote: string;
  southVsNorthTitle: string;
  southVsNorthDesc: string;

  historyTitle: string;
  historyDesc: string;
  eraNote1952: string;
  eraNote1967: string;
  eraNoteCurrent: string;
  eraNoteProj543: string;
  eraNoteProj848: string;
  eraNoteCustom: string;

  fiscalTitle: string;
  fiscalDesc: string;
  fcFormulaTitle: string;
  fcVerticalNote: string;
  criteriaIncomeDistance: string;
  criteriaPopulation2011: string;
  criteriaArea: string;
  criteriaDemographicPerf: string;
  criteriaForestEcology: string;
  criteriaTaxEffort: string;
  criteriaGdpContribution: string;
  powerVsEconomyTitle: string;
  powerVsEconomyDesc: string;
  perRupeeExplainer: string;

  guideHeroTitle: string;
  guideHeroSubtitle: string;
  guideQ1Title: string;
  guideQ1Body: string;
  guideQ2Title: string;
  guideQ2Body: string;
  guideQ3Title: string;
  guideQ3Body: string;
  guideQ4Title: string;
  guideQ4Body: string;
  guideQ5Title: string;
  guideQ5Body: string;

  unitCrore: string;
  unitLakh: string;
  unitLakhCr: string;
  unitMillion: string;
  dataSourcesNote: string;
  sourcesBtnLabel: string;
  methodologyNote: string;
}

export interface ExtensionTranslationPack {
  tabCompareStates: string;
  womenQuotaLabel: string;
  womenSeatsLabel: string;
  openSeatsLabel: string;
  stateMapBtn: string;
  pcDrilldownBtn: string;
  pcCountLabel: string;
  generalSeats: string;
  scSeats: string;
  stSeats: string;
  art368Title: string;
  art368Desc: string;
  stateAssembliesLabel: string;
  ratificationMet: string;
  ratificationShort: string;
  stateCompareTitle: string;
  stateCompareDesc: string;
  stateALabel: string;
  stateBLabel: string;
  cessSurchargeTitle: string;
  cessSurchargeDesc: string;
  cssSchemesTitle: string;
  readAloud: string;
  stopReading: string;
  copyShareLink: string;
  copiedLink: string;
}

export type TranslationPack = BaseTranslationPack & ExtensionTranslationPack;
