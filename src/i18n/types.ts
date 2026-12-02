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
  | 'as';

export interface LanguageOption {
  code: LangCode;
  nativeName: string;
  englishName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese' },
];

export interface TranslationPack {
  appTitle: string;
  appSubtitle: string;
  skipToContent: string;
  languageLabel: string;
  themeToggleLight: string;
  themeToggleDark: string;

  // Navigation Tabs
  tabMapPower: string;
  tabParliament: string;
  tabHistoryCompare: string;
  tabFiscalEconomy: string;
  tabCitizenGuide: string;
  tabAllStatesTable: string;

  // Delimitation Scenario Controls
  scenarioLabel: string;
  era1952: string;
  era1967: string;
  eraCurrent: string;
  eraProj543: string;
  eraProj848: string;
  eraCustom: string;
  customSeatsLabel: string;
  protectFloorLabel: string;

  // Map Metrics
  mapMetricLabel: string;
  metricLokSabha: string;
  metricSeatChange: string;
  metricRajyaSabha: string;
  metricCitizensPerMp: string;
  metricGsdp: string;
  metricGst: string;
  metricReturnPerRupee: string;
  metricFc16Share: string;

  // Regions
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

  // Common Labels & Stats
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

  // Power Politics / Coalition Lab
  coalitionTitle: string;
  coalitionDesc: string;
  canFormGovt: string;
  cannotFormGovt: string;
  nominatedNote: string;
  southVsNorthTitle: string;
  southVsNorthDesc: string;

  // Historical Comparison
  historyTitle: string;
  historyDesc: string;
  eraNote1952: string;
  eraNote1967: string;
  eraNoteCurrent: string;
  eraNoteProj543: string;
  eraNoteProj848: string;
  eraNoteCustom: string;

  // Fiscal Federalism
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

  // Citizen Guide (Plain Language)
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

  // Units & Misc
  unitCrore: string;
  unitLakh: string;
  unitLakhCr: string;
  unitMillion: string;
  dataSourcesNote: string;
  sourcesBtnLabel: string;
  methodologyNote: string;
}
