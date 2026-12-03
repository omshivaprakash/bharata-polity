export type TheorySectionTab =
  | 'map'
  | 'parliament'
  | 'assemblies'
  | 'history'
  | 'compare'
  | 'fiscal'
  | 'guide'
  | 'table';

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
}

export const THEORY_CHAPTERS: TheoryChapter[] = [
  {
    id: 'foundations',
    number: '01',
    title: 'Equal Citizens vs. Federal States',
    subtitle: 'Why representation in a heterogeneous union creates a constitutional dilemma',
    articles: 'Articles 81, 82 & 330',
    targetTab: 'compare',
    targetLabel: 'Open State Comparator',
    paragraphs: [
      'Every large democracy faces a core institutional trade-off between two competing ideals: equal weight for every individual vote ("One Person, One Vote, One Value" under Article 81(2)(a)) and fair protection for states in a federation. When all regions grow at similar demographic speeds, periodic census reapportionment satisfies both.',
      'In India, however, fertility rates diverged sharply after 1971. Southern and coastal states invested heavily in primary healthcare, women’s education, and family planning, bringing their Total Fertility Rate (TFR) down to 1.6–1.8. Meanwhile, several North and Central Indian states retained higher growth trajectories longer. Reapportioning Parliament strictly on current headcounts shifts seats rapidly away from low-fertility states.',
      'To protect family-planning incentives without breaking federalism, the 42nd Constitutional Amendment (1976) suspended decennial inter-state reallocation under Article 82 and locked Lok Sabha totals to the 1971 Census—creating today’s gap where one MP represents ~18–20 lakh people in Kerala or Tamil Nadu versus ~30–33+ lakh in Bihar, Uttar Pradesh, or Rajasthan.',
    ],
    keyTakeaways: [
      'Art. 81(2)(a) seeks uniform population-to-seat ratios across states; Art. 82 mandates post-Census readjustment.',
      'Diverging TFRs since 1971 make fixed-seat apportionment a trade-off between voter parity and federal stability.',
      'High-GSDP industrial states subsidize national taxes while carrying smaller per-capita demographic representation.',
    ],
  },
  {
    id: 'lok-sabha-map',
    number: '02',
    title: 'Lok Sabha Apportionment & 543 Constituencies',
    subtitle: 'How India maps 1952 → 1967 → 1971 Freeze → Post-2026 & 132nd Bill models',
    articles: '84th & 87th Amendments · Art. 330A',
    targetTab: 'map',
    targetLabel: 'Explore India Map',
    paragraphs: [
      'The India Map & State Power explorer tracks both all 36 States/Union Territories and the 543 individual Parliamentary Constituencies across historical eras and modern reform models: 1952 (489 seats prior to the 1956 States Reorganisation), 1967 (520 seats), the Current 543-seat freeze (412 General, 84 SC, 47 ST), and four prospective formulas.',
      'Under the 84th Amendment (2001) and 87th Amendment (2003), total Lok Sabha seats per state stay locked to 1971 levels until post-2026, yet internal constituency borders were freshly redrawn in 2008 using the 2001 Census. By contrast, a pure Fixed-543 population reapportionment via Webster / Sainte-Laguë (Q = Pop / (2s + 1)) strips ~24–26 raw seats from South India and shifts them to the Hindi Heartland.',
      'Two alternative compromises avoid raw seat losses: (a) No-Loss Expansion to ~848 seats raises fast-growing states while keeping every state’s 1971 count as a floor (though Southern vote-share still falls from 23.8% toward ~19%); or (b) the Constitution (132nd Amendment) Bill, 2026 (passed Lok Sabha 363–166 on Dec 1, 2026), which enlarges every state proportionally by +50% (~815–850 ceiling) and freezes inter-state shares until 2051 while enabling 33% Women’s Reservation (Article 330A / 106th Amendment).',
    ],
    keyTakeaways: [
      'Current 543 split: 412 General, 84 SC (15.5%), 47 ST (8.7%).',
      'Webster/Sainte-Laguë Q = P/(2s+1) avoids large-state bias when apportioning whole-number seats.',
      'Women’s 33% reservation (Art. 330A) activates only after the post-2026 Census and Delimitation.',
    ],
  },
  {
    id: 'parliament-veto',
    number: '03',
    title: 'Bicameral Chambers & Article 368 Federal Veto',
    subtitle: 'Why government formation and constitutional amendments follow very different rules',
    articles: 'Article 79, Fourth Schedule & Article 368',
    targetTab: 'parliament',
    targetLabel: 'Open Parliament Hemicycles',
    paragraphs: [
      'Indian national legislation runs through two unequal but interdependent chambers. Forming or unseating the Union Council of Ministers depends solely on securing a simple majority (>50%) in the Lok Sabha (272 of 543 currently; 425 of 848 if expanded). Under unadjusted 2026 population weights, North and Central Indian states alone approach single-region Lok Sabha governing dominance.',
      'The Rajya Sabha (245 seats: 233 indirectly elected by State MLAs under the Fourth Schedule + 12 Presidential nominees; 123 simple majority, 164 two-thirds) acts as the Council of States. Switching the chamber view to "2026 Prop." shows how re-weighting Rajya Sabha strictly by 2026 populations would further diminish smaller/Southern state insulation.',
      'Crucially, amending federal clauses—including Parliament apportionment (Articles 81–82), State Assembly rules (Article 170), GST structures, or Finance Commission authority—triggers the triple lock of Article 368: at least two-thirds present and voting in BOTH Lok Sabha and Rajya Sabha, PLUS ratification by at least half of all State Legislative Assemblies (≥14 of 28 States).',
    ],
    keyTakeaways: [
      'Lok Sabha governs executive survival (>50%); Art. 368 protects federalism via 2/3 LS + 2/3 RS + ≥14 States.',
      'No single region can rewrite India’s federal compact without broad cross-regional legislative ratification.',
    ],
  },
  {
    id: 'state-assemblies',
    number: '04',
    title: 'State Assemblies (Vidhan Sabhas) & Local Elections',
    subtitle: 'Why states don’t lose MLAs to other states—but face huge rural-to-urban shifts inside',
    articles: 'Articles 170, 332 & 332A · AP Reorg Act Sec. 26',
    targetTab: 'assemblies',
    targetLabel: 'Open State Assemblies',
    paragraphs: [
      'Delimitation affects State Legislative Assemblies (4,123 elected MLAs across 28 States + Delhi, Puducherry, and J&K: 2,941 General, 614 SC, 568 ST) very differently from Parliament. Because Article 170 freezes total assembly seats within each state independently, a slow-growing state like Tamil Nadu (234 MLAs) or Kerala (140 MLAs) does NOT surrender MLA seats to Uttar Pradesh (403 MLAs) or Bihar (243 MLAs).',
      'What DOES transform state politics is within-state boundary redrawing (enabled by the 87th Amendment). In Karnataka’s 2008 delimitation on the 2001 Census, total MLAs stayed 224—yet Bengaluru Urban surged from 16 to 28 MLAs while rural districts dropped from 194 to 174. Post-2026 delimitation will drive similar urban gains across Bengaluru, Mumbai MMR, Thane, Pune, Hyderabad, Chennai, and NCR.',
      'Reservation lines shift too: ECI’s August 2023 Assam delimitation kept 126 total seats while increasing SC (8→9) and ST (16→19), and J&K’s 2022 Commission expanded seats 83→90 adding its first 9 ST seats. Post-Census delimitation also triggers Article 332A (reserving 1,367 women MLAs—33% of every assembly), puts UP’s 403 seats up against Article 170(1)’s 500-MLA ceiling if expanded +50% (605), and awaits AP Reorganisation Act Section 26 expansion for Andhra Pradesh (175→225) and Telangana (119→153).',
    ],
    keyTakeaways: [
      'Inter-state freeze protects state assembly totals, but internal urban growth reshapes rural vs. metro MLA coalitions.',
      'Article 170(1) caps any State Assembly at 500 seats (constraining a +50% UP expansion unless amended).',
      'Article 332A reserves 1/3rd of every Vidhan Sabha (1,367 seats nationwide) upon delimitation.',
    ],
  },
  {
    id: 'losers-and-votes',
    number: '05',
    title: 'Power Loss Analysis & Party Voting Record (1976–2026)',
    subtitle: 'Distinguishing raw MP cuts from percentage dilution alongside parliamentary vote tallies',
    articles: '42nd, 84th, 106th, 131st & 132nd Bills',
    targetTab: 'history',
    targetLabel: 'View Voting History',
    paragraphs: [
      'Evaluating whether a state "loses power" requires measuring two metrics together: (1) Raw Seat Change under a Fixed 543 cap (direct loss of MPs from slower-growing states), and (2) Relative Percentage Share Change under an 848-seat no-loss expansion (percentage power dilution from -15% to -22% even when zero raw seats are cut).',
      'Recorded parliamentary votes show striking historical shifts in party coalitions across five landmarks: the 1976 42nd Amendment passed 366–4 under Emergency rule (INC & CPI for; 4 dissenting MPs against); the 2001–03 84th/87th Amendments commanded near-unanimous bipartisan consensus extending the freeze post-2026; and the Sep 2023 106th Women’s Reservation Act passed 454–2 (only AIMIM opposed over OBC/Muslim sub-quotas).',
      'In April 2026, the Constitution (131st Amendment) Bill proposing 2011-census reapportionment was defeated in Lok Sabha 298–230 (short of the 352 special majority). Seven months later on December 1, 2026, the 132nd Amendment Bill switched to a uniform +50% expansion across every State/UT with a 2051 inter-state freeze—passing Lok Sabha 363–166 (1 abstention) as DMK (22) and NCP(SP) (7) crossed into support while INC, SP, RJD, Left, BRS, BJD, and allies opposed.',
    ],
    keyTakeaways: [
      'Power loss occurs both via raw seat reductions (at 543) and vote-share dilution (at 848).',
      '131st Bill (Apr 2026) failed 298–230; 132nd Bill (+50% + 2051 Freeze) cleared Lok Sabha 363–166 in Dec 2026.',
    ],
  },
  {
    id: 'fiscal-federalism',
    number: '06',
    title: 'Fiscal Federalism: 15th vs. 16th FC & Cesses',
    subtitle: 'How India collects central taxes and redistributes the divisible pool',
    articles: 'Articles 270, 271 & 280 · Finance Commissions',
    targetTab: 'fiscal',
    targetLabel: 'Open Fiscal Federalism',
    paragraphs: [
      'Vertical devolution transfers 41% of the Union’s Divisible Pool to the 28 States (down 1 point from 14th FC’s 42% solely to account for J&K and Ladakh UTs). Horizontal shares then distribute that pool across states using weighted equity criteria.',
      'Between the 15th Finance Commission and 16th Finance Commission framework, Income Distance shifted from 45.0% to 42.5%, Area narrowed from 15.0% to 10.0%, Population (2011) edged up 15.0% to 17.5%, Demographic Performance adjusted 12.5% to 10.0%, Tax Effort moved 2.5% to 0.0%, and a new 10.0% weight for GDP / Economic Contribution was introduced.',
      'Equally important is the non-divisible wedge: Cesses and Surcharges levied under Articles 270–271 (~16% of Union Gross Tax Revenue) plus UT/collection costs (~6%) are retained 100% by the Union before the 41% split. Consequently, States effectively receive ~32% of Gross Tax Revenue rather than 41%. Net contributors like Maharashtra (~₹0.12 returned per ₹1), Karnataka (~₹0.15), Haryana (~₹0.18), Gujarat (~₹0.31), and Tamil Nadu (~₹0.29) underwrite larger per-rupee equalizing transfers to Bihar (~₹7.06) and UP (~₹2.73).',
    ],
    keyTakeaways: [
      'Non-shareable cesses/surcharges compress states’ effective GTR share from 41% nominal to ~32%.',
      '16th FC introduces a 10% GDP Contribution weight alongside 42.5% Income Distance.',
    ],
  },
  {
    id: 'gst-destination',
    number: '07',
    title: 'Destination GST & The 2022 Compensation Cliff',
    subtitle: 'Why GST generated inside industrial states settles to consuming states via IGST',
    articles: '101st Amendment Act (Art. 246A & 279A)',
    targetTab: 'fiscal',
    targetLabel: 'Inspect GST Gains & Losses',
    paragraphs: [
      'Because GST replaced origin-based sales taxes with a destination-based consumption tax, looking only at gross GST collected inside a state misstates who actually retains the revenue. Intra-state commerce splits 50:50 between Central GST (CGST) and State GST (SGST), while inter-state trade pays Integrated GST (IGST) cleared dynamically to the final consuming state.',
      'In FY24, manufacturing and corporate-headquarters hubs (Maharashtra, Karnataka, Gujarat, Tamil Nadu, Haryana, Delhi) exported vast net IGST balances—meaning post-settlement SGST retained inside these states was well below gross domestic collection. Conversely, net consuming states (Bihar, Rajasthan, Uttar Pradesh, Kerala, Madhya Pradesh, Odisha, Assam) received net IGST inflows exceeding 100%–200%+ of locally collected GST.',
      'During the initial 5-year transition (July 2017–June 2022), states were guaranteed 14% compounded annual GST revenue growth via the Compensation Cess. VAT-rich industrial states (MH, KA, GJ, TN, PB) depended most heavily on those compensation releases (2017–23), creating a steep revenue adjustment cliff once the 14% guarantee expired in June 2022.',
    ],
    keyTakeaways: [
      'IGST clearing transfers tax revenue from producing hubs toward final consumption states.',
      'Ending the 14% compensation guarantee in June 2022 disproportionately squeezed industrial states.',
    ],
  },
  {
    id: 'taxpayer-cost',
    number: '08',
    title: 'Citizen Money in Politics: Salaries, MPLADS & Elections',
    subtitle: 'Separating personal MP/MLA pay from district civic funds and total election outlays',
    articles: '1954 MP Salary Act (2025 Rev.) · Art. 194',
    targetTab: 'fiscal',
    targetLabel: 'Inspect MP & MLA Cost',
    paragraphs: [
      'Effective April 1, 2025 (+24% CII-linked Gazette notification), each Indian MP draws ₹2,86,000/month in fixed pay & regular allowances (₹1.24L Basic Salary + ₹0.87L Constituency + ₹0.75L Office = ₹34.32L/year), plus ₹2,500/day session DA, Delhi accommodation, travel perks, and ₹31,000+/month minimum ex-MP pension. Across all 788 current MPs (543 LS + 245 RS), direct fixed MP pay is ~₹270.4 Cr/year; expanding Lok Sabha to 848 seats adds ~₹104.7 Cr/year in direct pay.',
      'Crucially, citizens often conflate personal salaries with MPLADS (₹5 Crore/MP/year = ₹3,940 Cr/year currently, rising to ₹5,465 Cr/year at 1,093 MPs) and State MLALADS (₹0.7–5 Cr/MLA/year). Those development funds are NOT personal income—they are disbursed directly to District Collectors for public infrastructure works. Combined Union Budget allocations for operating both Houses of Parliament (₹1,316 Cr in FY25–26; ₹1,492 Cr in FY26–27) represent roughly 0.03% of the Union Budget.',
      'At the state level (Article 194), each Assembly sets its own MLA package—ranging from ~₹3.45L/month in Odisha and ~₹2.50L/month in Maharashtra/Telangana down to ~₹0.98L in Kerala and ~₹0.95L in Assam. Meanwhile, CMS/ADR estimates place total economic expenditure across India’s 2024 General Election (parties, candidates, and logistics) at ~₹1.35 Lakh Crore—hundreds of times larger than annual MP salaries.',
    ],
    keyTakeaways: [
      'Direct MP fixed pay (~₹270 Cr/yr) and full Parliament running cost (~0.03% of Union Budget) are tiny relative to MPLADS & election spend.',
      'MPLADS (₹5 Cr/MP) and MLALADS are district civic-work funds, not legislator take-home pay.',
    ],
  },
];
