export type TheorySectionTab =
  | 'map'
  | 'parliament'
  | 'assemblies'
  | 'history'
  | 'compare'
  | 'fiscal'
  | 'guide'
  | 'table';

export interface OfficialLink {
  label: string;
  url: string;
}

export interface TheoryChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  articles: string;
  targetTab: TheorySectionTab;
  targetLabel: string;
  paragraphs: string[];
  keyTakeaways: string[];
  officialSources: OfficialLink[];
}

export const THEORY_CHAPTERS: TheoryChapter[] = [
  {
    id: 'foundations',
    number: '01',
    title: 'One Citizen vs. One State: Why India Froze Its Seats',
    subtitle: 'How diverging fertility rates turned a 1976 temporary pause into a fifty-year dilemma',
    articles: 'Articles 81, 82 & 330',
    targetTab: 'compare',
    targetLabel: 'Open State Comparator',
    paragraphs: [
      'How do you divide seats in Parliament when one half of the country slows its population growth decades before the other? India’s Constitution makes two promises that pull in opposite directions: Article 81(2)(a) asks for roughly equal voters behind every MP, while Article 82 expects seats to be updated after every ten-year census.',
      'That worked smoothly until the 1970s. Once southern and coastal states brought fertility down toward replacement levels (1.6–1.8 children per woman) far ahead of northern and central states (2.4+ for much longer), regular census updates would have rewarded slower family-planning progress with extra MPs and penalized states that controlled population early.',
      'In 1976, the 42nd Constitutional Amendment suspended inter-state seat changes and locked Lok Sabha allocations to the 1971 Census. Fifty years later, one MP in Kerala or Tamil Nadu speaks for about 18–20 lakh residents, whereas one MP in Bihar, Uttar Pradesh, or Rajasthan speaks for 30–33 lakh or more.',
    ],
    keyTakeaways: [
      'Article 81(2)(a) seeks equal voter weight; Article 82 mandates census-based readjustment.',
      'The 1976 freeze avoided punishing early population stabilization, at the cost of growing per-MP inequality.',
      'Use the State Comparator to weigh each state’s voter count against its GSDP and GST contribution.',
    ],
    officialSources: [
      { label: 'Election Commission — Delimitation Overview', url: 'https://www.eci.gov.in/' },
      { label: 'Carnegie: India’s Representation Crisis (2019)', url: 'https://carnegieendowment.org/research/2019/03/indias-emerging-crisis-of-representation' },
    ],
  },
  {
    id: 'lok-sabha-map',
    number: '02',
    title: 'Mapping Lok Sabha: 1952 to 2026',
    subtitle: 'Inside the 36-state map, 543 constituencies, and four future seat formulas',
    articles: '84th & 87th Amendments · Art. 330A',
    targetTab: 'map',
    targetLabel: 'Explore India Map',
    paragraphs: [
      'The India Map lets you inspect all 36 States/UTs alongside all 543 Parliamentary Constituencies across seven benchmarks: 1952 (489 seats prior to the States Reorganisation Act), 1967 (520 seats), today’s 543-seat freeze (412 General, 84 SC, 47 ST), and four prospective formulas.',
      'Under the 84th Amendment (2001), state seat totals remain frozen at 1971 numbers until the first census after 2026. Wait for the distinction in the 87th Amendment (2003): internal constituency borders were freshly redrawn in 2008 using the 2001 Census, even though state totals stayed untouched.',
      'Looking ahead, a Fixed-543 reapportionment using 2026 population projections shifts ~24–26 raw seats out of South India. A No-Loss Expansion (~848 seats) keeps every state’s current floor yet still shrinks southern share from 23.8% toward ~19%. By contrast, the 132nd Amendment Bill (passed Lok Sabha 363–166 on Dec 1, 2026) expands every state uniformly by +50% and freezes inter-state shares until 2051 while enabling 33% Women’s Reservation (Art. 330A).',
    ],
    keyTakeaways: [
      'Today’s 543 seats break down into 412 General, 84 SC, and 47 ST constituencies.',
      'Webster / Sainte-Laguë apportionment assigns seats iteratively using Q = Pop / (2s + 1).',
      'Article 330A (106th Amendment, 2023) reserves one-third of Lok Sabha seats for women once Census and delimitation finish.',
    ],
    officialSources: [
      { label: '106th Amendment Act 2023 (e-Gazette PDF)', url: 'https://egazette.gov.in/WriteReadData/2023/249053.pdf' },
      { label: 'PRS: Delimitation (Second) Bill, 2026', url: 'https://prsindia.org/billtrack/the-delimitation-second-bill-2026' },
      { label: 'PRS: 84th Amendment Summary', url: 'https://prsindia.org/billtrack/prs-products/prs-bill-summary-1776322465' },
    ],
  },
  {
    id: 'parliament-veto',
    number: '03',
    title: 'Lok Sabha, Rajya Sabha & the Article 368 Lock',
    subtitle: 'Why winning a national majority is not enough to rewrite India’s federal rules',
    articles: 'Article 79, Fourth Schedule & Article 368',
    targetTab: 'parliament',
    targetLabel: 'Open Parliament Hemicycles',
    paragraphs: [
      'A Union government survives on a simple majority (>50%) in the Lok Sabha alone (272 seats out of 543 today, or 425 out of 848). If seats are redistributed purely by 2026 populations, North and Central India together come close to forming a governing majority on their own.',
      'The Rajya Sabha (245 seats: 233 elected by state MLAs under the Fourth Schedule plus 12 Presidential nominees; 123 simple majority, 164 two-thirds) represents the states rather than single constituencies. Switching the simulator to 2026 Prop. shows how re-weighting upper-house seats by population would further erode smaller states’ leverage.',
      'Amending federal provisions of the Constitution is deliberately difficult. Under Article 368, changing parliamentary representation, State Assembly limits, GST powers, or Finance Commission rules requires three approvals at once: a 2/3rds special majority in Lok Sabha, a 2/3rds special majority in Rajya Sabha, and ratification by at least half of all State Assemblies (14 or more of 28 states).',
    ],
    keyTakeaways: [
      'Lok Sabha simple majority decides who governs; Article 368 guards the federal compact.',
      'Triple-lock amendments require 2/3rds LS + 2/3rds RS + at least 14 State Legislatures.',
    ],
    officialSources: [
      { label: 'Digital Sansad (Parliament of India)', url: 'https://sansad.in/' },
      { label: 'ECI Constitutional & Legal Frame', url: 'https://www.eci.gov.in/' },
    ],
  },
  {
    id: 'state-assemblies',
    number: '04',
    title: 'What Happens to State Assemblies & State Elections?',
    subtitle: 'States do not lose MLAs to other states, but boundaries shift sharply from villages to cities',
    articles: 'Articles 170, 332 & 332A · AP Reorg Act Sec. 26',
    targetTab: 'assemblies',
    targetLabel: 'Open State Assemblies',
    paragraphs: [
      'A common worry is that slow-growing states will lose seats in their own State Legislative Assemblies (Vidhan Sabhas). That does not happen. Across 4,123 elected MLAs in 31 legislated assemblies (28 states plus Delhi, Puducherry, and J&K: 2,941 General, 614 SC, 568 ST), Article 170 fixes total assembly sizes per state independently between 60 and 500 seats (with special lower numbers for small states like Goa 40, Mizoram 40, and Sikkim 32).',
      'What does change state politics is boundary movement inside each state. In 2008, Karnataka kept 224 MLAs total, yet Bengaluru Urban jumped from 16 to 28 seats while rural Karnataka shrank from 194 to 174. The next delimitation will shift MLA seats similarly inside Maharashtra (Mumbai MMR, Thane, Pune), Telangana (Hyderabad), Tamil Nadu (Chennai), and NCR.',
      'SC/ST reservations also update inside frozen totals: in Assam’s August 2023 ECI order, total MLAs stayed 126 while SC seats rose (8→9) and ST seats rose (16→19); in May 2022, J&K’s Commission raised elected seats 83→90 with 7 SC and its first 9 ST seats. Post-Census delimitation will also activate Article 332A (33% Women’s Reservation: 1,367 seats), bump UP’s 403 seats against Article 170(1)’s 500-MLA ceiling if expanded +50%, and unlock AP (175→225) and Telangana (119→153) under Section 26 of the AP Reorganisation Act, 2014.',
    ],
    keyTakeaways: [
      'Article 170 protects each state’s total MLA count from cross-state shifts, while urbanization redraws seats within states.',
      'UP (403 MLAs) hits the 500-seat constitutional ceiling under any +50% assembly expansion unless Article 170 is amended.',
      'Article 332A reserves 1,367 women MLAs (33%) once Census + Delimitation takes effect.',
    ],
    officialSources: [
      { label: 'PIB: ECI Final Order for Assam (Aug 11, 2023)', url: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1947865' },
      { label: 'ECI: J&K Delimitation Commission Final Order (May 2022)', url: 'https://hindi.eci.gov.in/files/file/11284-delimitation-commission-finalises-the-delimitation-order-today/' },
      { label: '106th Amendment Act 2023 (e-Gazette PDF)', url: 'https://egazette.gov.in/WriteReadData/2023/249053.pdf' },
    ],
  },
  {
    id: 'losers-and-votes',
    number: '05',
    title: 'Vote Share Shifts, Both Viewpoints & Party Votes (1976–2026)',
    subtitle: 'Why reduced seat share feels like lost influence to low-fertility states, while equal-weight advocates seek one-citizen-one-vote parity',
    articles: '42nd, 84th, 106th, 131st & 132nd Bills',
    targetTab: 'history',
    targetLabel: 'View Voting History',
    paragraphs: [
      'Why do people say certain states "lose power" after delimitation? In Parliament, bills, budgets, and confidence motions are decided by majority vote. If Parliament stays fixed at 543 seats, slower-growing states lose physical MPs directly (-8 in Tamil Nadu, -6 in Andhra Pradesh). Even if Parliament expands to 848 seats so no state loses an existing seat, adding ~200 extra MPs mostly to high-growth northern states reduces a southern state\'s percentage slice of every floor vote by 15%–22%—meaning less coalition bargaining leverage on federal taxes and national legislation.',
      'At the same time, supporters of population-based reapportionment frame the issue around equal citizenship: under the 1971 freeze, one Lok Sabha MP in Uttar Pradesh or Bihar represents roughly 30–33 lakh residents compared to 18–20 lakh in Kerala or Tamil Nadu. From that perspective, updating seat counts corrects decades of growing per-voter disparity rather than penalizing anyone.',
      'Parliament’s voting record shows shifting coalitions across five decades. In November 1976, the 42nd Amendment passed 366–4 (INC and CPI supporting during the Emergency). In 2001–03, the 84th and 87th Amendments passed with broad multi-party agreement across NDA, INC, and the Left. In September 2023, the 106th Women’s Reservation Act passed Lok Sabha 454–2 (only AIMIM opposed, asking for OBC and Muslim sub-quotas).',
      'In April 2026, the Constitution (131st Amendment) Bill proposing 2011-census reapportionment was defeated in Lok Sabha 298–230 (short of the 352 special majority required). On December 1, 2026, the revised 132nd Amendment Bill (+50% uniform expansion across every unit + 2051 freeze) cleared Lok Sabha 363–166 (1 abstention), with DMK (22 MPs) and NCP(SP) (7 MPs) voting in favor alongside NDA while INC, SP, RJD, Left, BRS, BJD, and allies opposed.',
    ],
    keyTakeaways: [
      'Share dilution (-15% to -22%) happens even under "no-loss" seat floors unless expansion is uniform.',
      '131st Bill fell 54 votes short in April 2026; the +50% / 2051 freeze formula passed Lok Sabha in December 2026.',
    ],
    officialSources: [
      { label: 'PRS: Delimitation (Second) Bill, 2026', url: 'https://prsindia.org/billtrack/the-delimitation-second-bill-2026' },
      { label: 'PRS: 84th Constitutional Amendment (2001)', url: 'https://prsindia.org/billtrack/prs-products/prs-bill-summary-1776322465' },
      { label: 'Digital Sansad — Parliamentary Debates', url: 'https://sansad.in/' },
    ],
  },
  {
    id: 'fiscal-federalism',
    number: '06',
    title: 'How Central Taxes Are Split (15th vs. 16th FC)',
    subtitle: 'Why states see ~₹32 out of ₹100 in gross taxes despite a headline 41% devolution formula',
    articles: 'Articles 270, 271 & 280 · Finance Commissions',
    targetTab: 'fiscal',
    targetLabel: 'Open Fiscal Federalism',
    paragraphs: [
      'Every five years, the Finance Commission recommends how central tax revenue is shared. Both the 15th (2021–26) and 16th (2026–31) Finance Commissions fixed vertical devolution at 41% of the Divisible Pool (down 1% from 14th FC’s 42% solely to fund Jammu & Kashmir and Ladakh as Union Territories).',
      'Between the 15th and 16th Commissions, the horizontal criteria that split that pool among states shifted meaningfully: Income Distance moved from 45.0% to 42.5%, Area dropped from 15.0% to 10.0%, 2011 Population increased from 15.0% to 17.5%, Demographic Performance moved 12.5% to 10.0%, Tax Effort went 2.5% to 0.0%, and a new 10.0% weight for GDP Contribution was introduced.',
      'Cesses and surcharges sit outside that shared pool. Because the Union collects roughly 16% of gross taxes through cesses and surcharges (Articles 270–271) and retains ~6% for UT expenses and collection costs, states effectively receive around ₹32 out of every ₹100 in Gross Tax Revenue via devolution—while industrialized states (Maharashtra ~₹0.12, Karnataka ~₹0.15, Haryana ~₹0.18, Tamil Nadu ~₹0.29, Gujarat ~₹0.31 returned per ₹1 contributed) subsidize equalizing transfers to poorer, populous states.',
    ],
    keyTakeaways: [
      'Cesses and surcharges keep ~16% of gross Union taxes outside the divisible pool.',
      '16th FC adds a 10% GDP Contribution criterion alongside 42.5% Income Distance.',
    ],
    officialSources: [
      { label: 'Finance Commission of India — Official Portal', url: 'https://fincomindia.nic.in/' },
      { label: 'PRS Legislative Research — FC Reports', url: 'https://prsindia.org/' },
    ],
  },
  {
    id: 'gst-destination',
    number: '07',
    title: 'Destination GST: Producing Hubs vs. Consuming States',
    subtitle: 'Why GST collected at factories settles elsewhere via IGST—and what ended in June 2022',
    articles: '101st Amendment Act (Art. 246A & 279A)',
    targetTab: 'fiscal',
    targetLabel: 'Inspect GST Gains & Losses',
    paragraphs: [
      'Because GST is a destination tax, revenue follows the buyer rather than the factory. Within a state, sales split evenly into Central GST (CGST) and State GST (SGST). Across state lines, trade collects Integrated GST (IGST), which the Union clears onward to whichever state consumes the goods or services.',
      'In FY24, major manufacturing and corporate hubs—Maharashtra, Karnataka, Gujarat, Tamil Nadu, Haryana, and Delhi—exported huge net IGST balances outward. Meanwhile, net consuming states such as Bihar, Rajasthan, Uttar Pradesh, Kerala, Madhya Pradesh, Odisha, and Assam ended up retaining more post-settlement SGST than the gross GST collected inside their own borders (often 100% to 200%+).',
      'To cushion industrial states during the rollout, Parliament guaranteed 14% annual GST revenue growth for five years (July 2017–June 2022) funded by the Compensation Cess. VAT-heavy producing states drew tens of thousands of crores in compensation across 2017–23, then faced a sharp fiscal cliff once that 14% guarantee expired in June 2022.',
    ],
    keyTakeaways: [
      'IGST clearing moves tax revenue from producing centers to final consumption states.',
      'The June 2022 end of the 14% compensation guarantee hit industrial states hardest.',
    ],
    officialSources: [
      { label: 'GST Council — Official Portal', url: 'https://gstcouncil.gov.in/' },
      { label: 'MoSPI — State GSDP & Fiscal Statistics', url: 'https://mospi.gov.in/' },
    ],
  },
  {
    id: 'taxpayer-cost',
    number: '08',
    title: 'Citizen Money in Politics: MP/MLA Salaries, MPLADS & Elections',
    subtitle: 'What taxpayers pay elected representatives versus development funds and campaign costs',
    articles: '1954 MP Salary Act (G.S.R. 188/204E) · Art. 194',
    targetTab: 'fiscal',
    targetLabel: 'Inspect MP & MLA Pay',
    paragraphs: [
      'Through Gazette notifications G.S.R. 188(E) (March 21, 2025) and G.S.R. 204(E)/205(E) (March 27, 2025), Union MP compensation was indexed by +24% retrospectively from April 1, 2023. Each MP draws ₹2,86,000/month in fixed pay and regular allowances (₹1.24L Basic Salary + ₹87k Constituency + ₹75k Office = ₹34.32L/year), plus ₹2,500/day session allowance, Delhi accommodation, travel perks, and ₹31,000+/month minimum ex-MP pension.',
      'Across all 788 current MPs (543 LS + 245 RS), direct fixed pay comes to ~₹270.4 Cr/year; expanding Lok Sabha to 848 adds ~₹104.7 Cr/year. Total Union Budget spending to run Parliament—Lok Sabha ₹903 Cr plus Rajya Sabha Demand No. 82 at ₹413 Cr (₹1,316 Cr in FY25–26; ₹1,492 Cr in FY26–27)—is about 0.03% of the Union Budget. By contrast, MPLADS (₹5 Cr/MP/year = ₹3,940 Cr/year today) goes straight to District Authorities for local civic projects, not MP pockets.',
      'State MLA packages vary sharply under Article 194: Odisha (~₹3.45L/mo), Maharashtra (~₹2.50L/mo), Telangana (~₹2.50L+/mo), and Jharkhand (~₹2.20L/mo) sit near the top; UP (₹1.87L across 403 MLAs) and Karnataka (~₹1.75L) sit in the middle; Kerala (₹0.98L) and Assam (~₹0.95L) stay much lower. Putting all of that in perspective, CMS and ADR estimate total 2024 General Election spending across parties, candidates, and logistics reached ~₹1.35 Lakh Crore, with over ₹10,000 Cr seized by the ECI.',
    ],
    keyTakeaways: [
      'Gazette G.S.R. 188(E) & 204(E) (Mar 2025, eff. Apr 1, 2023) set MP fixed monthly draw at ₹2.86L.',
      'Running Parliament costs ~0.03% of the Union Budget; MPLADS & election spending dwarf direct salaries.',
    ],
    officialSources: [
      { label: 'e-Gazette: MP Allowance Revision (G.S.R. 204E PDF)', url: 'https://egazette.gov.in/WriteReadData/2025/262026.pdf' },
      { label: 'Digital Sansad — MP Pay, Allowances & Perks', url: 'https://sansad.in/rs/members/for-members?2' },
      { label: 'Union Budget — Demand No. 82 (Rajya Sabha PDF)', url: 'https://www.indiabudget.gov.in/doc/eb/sbe82.pdf' },
    ],
  },
];
