# Bharata (India) Polity — Detailed Theory, Methodology & Review Documentation

> **Document Purpose:** This is the canonical reference manual explaining the constitutional theory, electoral mechanics, fiscal formulas, taxpayer cost calculations, and data sources behind **https://polity.page/**. It is maintained in-repository so reviewers, researchers, students, and contributors can audit claims, inspect mathematical models, and submit corrections via pull requests.

---

## Table of Contents
1. [Foundational Theory: Equal Citizens vs. Federal States](#1-foundational-theory-equal-citizens-vs-federal-states)
2. [Lok Sabha Apportionment, Delimitation Eras & 543 Constituencies](#2-lok-sabha-apportionment-delimitation-eras--543-constituencies)
3. [Parliament Chambers, Coalitions & Article 368 Federal Veto](#3-parliament-chambers-coalitions--article-368-federal-veto)
4. [State Legislative Assemblies (Vidhan Sabhas) & State Elections](#4-state-legislative-assemblies-vidhan-sabhas--state-elections)
5. [Who Loses Power? Raw Cuts vs. Share Dilution & Party Voting History (1976–2026)](#5-who-loses-power-raw-cuts-vs-share-dilution--party-voting-history-19762026)
6. [Fiscal Federalism: Finance Commissions, Cesses & Vertical Imbalance](#6-fiscal-federalism-finance-commissions-cesses--vertical-imbalance)
7. [Destination GST Mechanics: Pre/Post Settlement & Compensation Cliff](#7-destination-gst-mechanics-prepost-settlement--compensation-cliff)
8. [Taxpayer Cost of Politics: MP/MLA Salaries, MPLADS & Election Spend](#8-taxpayer-cost-of-politics-mpmla-salaries-mplads--election-spend)
9. [Mathematical Models, Assumptions & Correction Log](#9-mathematical-models-assumptions--correction-log)

---

## 1. Foundational Theory: Equal Citizens vs. Federal States

Modern federations must balance two competing democratic principles:
1. **Population Proportionality ("One Person, One Vote, One Value"):** Under **Article 81(2)(a)** of the Constitution of India, the ratio between a state's population and the number of Lok Sabha seats allotted to it should, so far as practicable, be identical across all states.
2. **Federal Equity & Demographic Incentives:** When states invest unevenly in public health, female literacy, and family planning, strict decennial reapportionment rewards states with faster population growth and reduces the legislative share of states that stabilized their populations earlier.

India resolved this tension in **1976 (42nd Constitutional Amendment)** by temporarily suspending **Article 82** inter-state seat reapportionment and locking all Lok Sabha allocations to the **1971 Census** totals (`543` elected seats). Over fifty years of diverging fertility rates (e.g., Total Fertility Rate around `1.6–1.8` in Southern/Western states vs. `2.4–3.0` in parts of North/Central India) have created a widening gap: in **2026**, one MP in Kerala or Tamil Nadu represents roughly **18–20 lakh residents**, whereas one MP in Bihar, Uttar Pradesh, or Rajasthan represents **30–33+ lakh residents**.

The **Compare Two States** section pairs these representation ratios directly alongside economic indicators (GSDP, Per Capita GSDP, GST collected, and 16th Finance Commission devolution return per ₹1), highlighting why India's highest-producing industrial/coastal states simultaneously experience shrinking per-capita political weight and net fiscal outflows.

---

## 2. Lok Sabha Apportionment, Delimitation Eras & 543 Constituencies

The **India Map & State Power** module visualizes both **36 States/Union Territories** and the **543 individual Parliamentary Constituencies** across seven scenarios:

* **1952 (1st Lok Sabha — 489 Seats):** Post-Partition allocation prior to the 1956 States Reorganisation Act (note historical merged units such as undivided Bombay, Madras, Hyderabad, and Madhya Bharat).
* **1967 (4th Lok Sabha — 520 Seats):** Post-linguistic reorganisation allocation prior to Goa/NE statehood completions.
* **Current (`543` Seats — 1971 Freeze):** Today's Parliament under the **84th Amendment Act (2001)**, which extended the 1971 inter-state freeze until the first Census after 2026 (`412` General, `84` SC, `47` ST). While **total seats per state** remain frozen at 1971 levels, the **87th Amendment (2003)** updated internal constituency borders in **2008** using **2001 Census** populations and adjusted SC/ST boundaries accordingly.
* **Post-2026 Population-Based (`Fixed 543`):** Pure demographic reapportionment of 543 seats to 2026 projected populations via the **Webster / Sainte-Laguë** divisor method ($Q = \frac{P}{2s + 1}$). Slow-growing Southern states lose ~24–26 raw seats in zero-sum redistribution while Hindi Heartland states gain ~25–30 seats.
* **No-Loss Expansion (`848` Seats):** Preserves every state's current 1971 seat count as a **constitutional floor**, then apportions additional seats proportionally until every state reaches parity with the least-represented fast-growing state (~848 seats). No state loses a *single raw seat*, yet Southern percentage vote-share falls (`23.8% → ~19%`) because all growth accrues elsewhere.
* **Constitution (132nd Amendment) Bill, 2026 (`+50% · 2051 Freeze`, ~815–850 ceiling):** Passed Lok Sabha `363–166` (1 abstention) on **December 1, 2026**. Enlarges every State/UT proportionally by **50%** while freezing inter-state percentages until **2051**, avoiding immediate Southern share loss while enabling **33% Women's Reservation**.
* **Custom Lok Sabha (`543–888`):** Interactive slider toggling between `preserveCurrentFloor = true` (protecting floors) and `false` (pure proportional reduction).

### Reservations Inside Parliament
* **Scheduled Castes & Scheduled Tribes (Article 330):** Proportional to state SC/ST population (`84 SC + 47 ST = 131` out of 543 currently).
* **Women's Reservation (Article 330A — 106th Constitutional Amendment Act, 2023):** Mandates **33% (one-third)** seat reservation for women across Lok Sabha and State Assemblies (including sub-quotas within SC/ST seats), legally contingent upon completing the post-enactment **Census and Delimitation**.

---

## 3. Parliament Chambers, Coalitions & Article 368 Federal Veto

The **Parliament Chamber** tab models **bicameral legislative power**:
* **Lok Sabha (Lower House):** `543` currently (`272` simple majority; `362` two-thirds special majority), scaling dynamically with whichever delimitation model is active.
* **Rajya Sabha (Council of States — Upper House):** `245` total (`233` elected by state MLAs under the **Fourth Schedule** + `12` nominated by the President; `123` simple majority; `164` two-thirds). Because Rajya Sabha seats are fixed per state in the Fourth Schedule rather than purely equal per state (like the US Senate) or freshly population-updated, switching Rajya Sabha to `2026 Prop.` illustrates how population-reweighted upper house seats would further concentrate majority power.

### Regional Coalition Simulator & Article 368 Constitutional Amendment Test
* **Government Formation:** Only needs >50% in **Lok Sabha** (`272` today). Under population-based `Fixed 543` (`>250` North/Central) or `848`, North & Central India alone approaches single-region governing control without needing Southern support.
* **Federal Amendment Veto (Article 368 Proviso):** Changing federal provisions (Parliament seats under Articles 81/82, Assembly seats under Article 170, GST Council, or Finance Commission powers) requires:
  1. **≥ 2/3rds Special Majority** present and voting in **Lok Sabha**, **AND**
  2. **≥ 2/3rds Special Majority** in **Rajya Sabha**, **AND**
  3. **Ratification by ≥ 50% of State Legislative Assemblies** (at least **14 of 28** States).

This triple-lock is why the April 2026 (131st) pure-population bill failed in Lok Sabha (`298–230`, short of `352`), whereas the Dec 2026 (132nd) uniform `+50%` compromise won `363` votes—and still must clear Rajya Sabha + ≥14 State Assemblies!

---

## 4. State Legislative Assemblies (Vidhan Sabhas) & State Elections

A common citizen misconception is that national delimitation causes slow-growing states like Tamil Nadu, Kerala, or Karnataka to *lose MLAs in their State Legislative Assemblies*. **That is constitutionally false.** Here is how delimitation actually reshapes state elections across **4,123 elected MLAs in 31 legislated assemblies (28 States + Delhi, Puducherry, J&K)**:

1. **Zero Inter-State Loss of MLAs (Article 170):** Unlike Lok Sabha, each state's Vidhan Sabha total is governed separately inside Article 170 (`60` minimum to `500` maximum seats, with special constitutional exceptions for small states like Goa `40`, Mizoram `40`, and Sikkim `32`). Because of the 84th Amendment freeze, UP stays at `403`, Maharashtra `288`, West Bengal `294`, Bihar `243`, Tamil Nadu `234`, and Karnataka `224`—no state's MLAs transfer to another state.
2. **Massive Within-State Rural → Urban Transfers (87th Amendment):** While total seats per state stay frozen, **internal boundaries** shift toward booming metropolitan agglomerations after every internal delimitation. In **2008** (using the 2001 Census), Karnataka kept `224` total seats—yet **Bengaluru Urban jumped from `16 → 28` MLAs**, while rural Karnataka dropped **`194 → 174`**. Unfreezing internal borders on new Census data will trigger similar urban reallocations toward Mumbai MMR/Thane, Pune, Hyderabad, Chennai, Gurugram/NCR, and Ahmedabad/Surat.
3. **SC & ST Seat Recalculation (Article 332):** Even with total MLAs fixed, SC (`614` nationwide) and ST (`568` nationwide) reserved seats track updated Census ratios. For instance, the Election Commission's **August 11, 2023 Assam** delimitation retained `126` total seats while increasing **SC (`8 → 9`)** and **ST (`16 → 19`)**. Separately, **Jammu & Kashmir's 2022 Delimitation Commission** raised elected seats **`83 → 90`** (Jammu `37→43`, Kashmir `46→47`), allocating `7 SC` and J&K's **first-ever `9 ST` reserved seats**.
4. **33% Women's Reservation in State Assemblies (Article 332A) & The 500-Seat Cap:** Post-Census delimitation activates Article 332A, reserving **1,367 seats (`33%`)** across State Assemblies and NCT Delhi. Additionally, expanding states proportionally by `+50%` pushes **Uttar Pradesh (`403 → 605`) past Article 170(1)'s `500`-seat constitutional ceiling** unless Article 170 is amended, while **Andhra Pradesh (`175 → 225`)** and **Telangana (`119 → 153`)** await statutory expansion under **Section 26 of the Andhra Pradesh Reorganisation Act, 2014**. *(5 UTs without assemblies—Andaman & Nicobar, Chandigarh, DNH & DD, Ladakh, Lakshadweep—are governed directly under Articles 239–240.)*

---

## 5. Who Loses Power? Raw Cuts vs. Share Dilution & Party Voting History (1976–2026)

The **Past vs Delimitation** section answers two distinct citizen questions:

### A. Does Any State Lose Power After Delimitation?
Power shifts through **two distinct mechanisms**:
* **Raw Seat Cuts (`Fixed 543` Scenario):** If total Parliament size stays at `543`, states with lower population growth directly lose MPs (e.g., Tamil Nadu, Kerala, Andhra Pradesh, West Bengal, Odisha, Punjab) while Uttar Pradesh, Bihar, Madhya Pradesh, and Rajasthan gain seats.
* **Relative Vote-Share Dilution (`848` Expansion Scenario):** Even if every state's current seats are protected as a floor and Parliament expands to `848`, states whose seat count barely grows see their **percentage voting share** drop significantly (`-15%` to `-22%` relative weight reduction), shifting legislative leverage toward high-growth regions unless the `132nd Amendment` uniform `+50%` model is enacted.

### B. Chronological Party Voting Record (1976–2026)
The explorer discloses recorded party alignments across India's five decisive delimitation votes:
1. **42nd Constitutional Amendment Act (Nov 1976):** Passed Lok Sabha `366–4` during the Emergency; froze inter-state seats at 1971 Census until 2000. Backed by INC and CPI; opposed by 4 dissenting MPs while major opposition leaders were jailed or boycotted.
2. **84th Amendment Act (2001) & 87th Amendment (2003):** Bipartisan special-majority consensus (BJP/NDA incl. DMK & TDP, INC, Left) extending the inter-state freeze post-2026 while updating internal constituency borders to 2001 Census.
3. **106th Constitutional Amendment Act (Sep 2023 — Women's Reservation):** Passed LS `454–2`, RS `214–0` (AIMIM voted against citing missing OBC/Muslim sub-quotas); tied 33% reservation to future Census + Delimitation.
4. **Constitution (131st Amendment) Bill (Apr 17, 2026):** **Defeated in Lok Sabha `298–230`** (short of `352` special majority required). Backed by BJP & core NDA; opposed by INC, DMK, NCP(SP), Left, SP, RJD, TMC, with TDP flagging strong reservations over Southern seat loss.
5. **Constitution (132nd Amendment) Bill (Dec 1, 2026):** **Passed Lok Sabha `363–166` (1 abstention)**. Switched to a **uniform +50% expansion** across every State/UT (~815–850 ceiling) plus a **2051 inter-state freeze**—winning support from BJP/NDA, DMK (`22` MPs), NCP(SP) (`7` MPs), and SAD, while INC, SP, RJD, Left, BRS, BJD, AIMIM, and INDIA-bloc allies opposed. Pending Rajya Sabha 2/3rds & ≥14 State Assemblies.

---

## 6. Fiscal Federalism: Finance Commissions, Cesses & Vertical Imbalance

The **Economy & Tax Share** module examines how India raises and redistributes central tax revenue:

### Vertical & Horizontal Devolution (15th FC → 16th FC)
* **Vertical Share:** **41%** of the Union **Divisible Pool** goes to the States (`1%` adjusted from 14th FC's `42%` for the new J&K and Ladakh UTs).
* **Horizontal Criteria Shifts:**
  * *Income Distance* (gap to top per-capita GSDP state): `45.0%` (15th FC) → `42.5%` (16th FC)
  * *Population (2011 Census)*: `15.0%` → `17.5%`
  * *Area*: `15.0%` → `10.0%`
  * *Demographic Performance* (fertility reward): `12.5%` → `10.0%`
  * *Forest & Ecology*: `10.0%` → `10.0%`
  * *Tax & Fiscal Effort*: `2.5%` → `0.0%`
  * *GDP / Economic Contribution*: `0.0%` → **`10.0%`** (newly introduced to reward economic output)

### The Non-Divisible Cesses & Surcharges Gap (Articles 270 & 271)
Because **cesses and surcharges** levied by the Union (roughly `~16%` of Gross Tax Revenue) + collection costs/UTs (`~6%`) sit **outside the divisible pool (~`78%`)**, states' effective devolution share is **`~32%` of total Gross Tax Revenue** (`41% × 78%`), rather than the headline `41%`. Union transfers also flow outside the FC formula through **Centrally Sponsored Schemes (CSS)** like `MGNREGA`, `Samagra Shiksha`, `Jal Jeevan Mission`, and `NHM` (`60:40`, `50:50`, or `90:10` for NE/Hill states).

### Economic Contribution vs. Political Weight & Return per Rupee
Comparing **GSDP / GST share** against **Lok Sabha share** reveals India's central fiscal-political tension: industrialized net contributors (**Maharashtra `~₹0.12`, Karnataka `~₹0.15`, Haryana `~₹0.18`, Gujarat `~₹0.31`, Tamil Nadu `~₹0.29`** received back per `₹1` of Union direct/indirect taxes contributed) generate a massive share of national GDP/GST while holding shrinking or sub-parity seat weight, whereas lower-income populous states (**Bihar `~₹7.06`, Uttar Pradesh `~₹2.73`, Assam `~₹2.63`**) receive larger net equalizing transfers.

---

## 7. Destination GST Mechanics: Pre/Post Settlement & Compensation Cliff

Because India's **Goods & Services Tax (GST)** is a **destination-based consumption tax**, raw GST collected inside a factory/headquarters hub does **not** remain inside that state:
1. **CGST (`50%`) + SGST (`50%`)** split intra-state sales, whereas inter-state trade pays **IGST** collected by the Union and settled dynamically via the GST clearinghouse to the **final consuming state**.
2. **Producing Hubs vs. Consuming States (FY24):**
   * Exporting/headquarters states retain far less post-settlement SGST than the GST generated within their borders (e.g., **Maharashtra** generates ~₹3.20L Cr GST but receives ~₹1.49L Cr post-settlement SGST; **Karnataka**, **Gujarat**, **Haryana**, **Tamil Nadu**, **Delhi** similarly transfer massive net IGST outward).
   * Net consuming states receive **more** post-settlement SGST than total domestic GST collected locally (**Bihar**, **Rajasthan**, **Uttar Pradesh**, **Kerala**, **Madhya Pradesh**, **Odisha**, **Assam**), exceeding `100%–200%+` of domestic collection once IGST inflows settle!
3. **GST Compensation Cess & The Post-June 2022 Cliff:** From **July 2017 to June 2022**, states were constitutionally guaranteed **14% annual GST revenue growth** funded by the Compensation Cess. Industrial/VAT-heavy states (**Maharashtra, Karnataka, Tamil Nadu, Gujarat, Punjab**) relied heavily on tens of thousands of crores in annual compensation (released across 2017–23), experiencing an immediate revenue cliff when the 5-year guarantee ended in June 2022.

---

## 8. Taxpayer Cost of Politics: MP/MLA Salaries, MPLADS & Election Spend

The **Cost of Politics (MP / MLA Pay)** view separates **personal legislator pay** from **constituency public-works funds** and **election spending**:

### A. Union Parliament & Delimitation Cost Model (April 2025 Notification)
* **Per-MP Fixed Monthly Draw (`₹2,86,000 / month` = `₹34.32 Lakh / year`):**
  * Basic Salary: **`₹1,24,000/mo`** (revised +24% effective April 1, 2025 under the CII-linked 2018 Act amendment)
  * Constituency Allowance: **`₹87,000/mo`**
  * Office Expense Allowance: **`₹75,000/mo`**
  * *Plus:* `₹2,500/day` Session Daily Allowance, rent-free New Delhi accommodation, travel/utility perks, and **Ex-MP Pension (`₹31,000/mo` base + `₹2,500/yr` beyond 5 years)**.
* **Annual Taxpayer Scale:**
  * Current **`788` MPs** (`543 LS + 245 RS`): **`~₹270.4 Cr/year`** in direct fixed pay & regular allowances. Expanding Parliament to **848** (`1,093` MPs) adds `+₹104.7 Cr/yr` in direct MP compensation.
  * **MPLADS (`₹5 Crore / MP / year`):** Totaling **`₹3,940 Cr/yr`** currently (`₹5,465 Cr/yr` at `1,093` MPs). **Crucial distinction:** MPLADS is *not* MP income; funds are released directly to District Authorities (`eSAKSHI`) for local civic infrastructure.
  * **Union Budget Context:** Total Parliament operational allocations (**Lok Sabha `₹903 Cr` + Rajya Sabha `₹413 Cr` = `₹1,316 Cr` in FY25–26**; `₹1,492 Cr` in FY26–27) represent **`~0.03%`** of the Union Budget. By contrast, independent CMS/ADR estimates place total economic expenditure across India's **2024 General Election** (parties + candidates + government logistics) at **`~₹1.35 Lakh Crore`**, with over **`₹10,000+ Crore`** in cash/inducements seized by the ECI.

### B. State MLA Compensation & Local Funds (Article 194)
Under Article 194, each State Legislature sets its own salaries and *MLALADS / Vidhayak Nidhi* allocations, creating wide interstate variation:
* **Highest Tier:** **Odisha (`~₹3.45L/mo` after threefold revision)**, **Maharashtra (`~₹2.50L/mo`)**, **Telangana (`~₹2.50L+/mo`)**, **Jharkhand (`~₹2.20L/mo`)**.
* **Mid Tier:** **Haryana (`~₹1.95L`)**, **Uttar Pradesh (`₹1.87L` × `403` MLAs ≈ `₹90.4 Cr/yr`)**, **Karnataka (`~₹1.75L` after 100% basic hike)**, **Rajasthan (`~₹1.60L`)**, **Bihar (`~₹1.45L`)**, **Andhra Pradesh (`~₹1.28L`)**, **West Bengal (`₹1.21L`)**, **Tamil Nadu (`~₹1.15L`)**, **Gujarat & Delhi (`~₹1.10L`)**.
* **Frugal Tier:** **Punjab (`~₹1.00L`)**, **Kerala (`₹0.98L` revised from `₹70k`)**, **Assam (`~₹0.95L`)**.
* *Local Development Funds (`MLALADS`):* Typically `₹0.7–5 Crore / MLA / year` paid into district-executed community works.

---

## 9. Mathematical Models, Assumptions & Correction Log

### Apportionment Formulas Used
1. **Webster / Sainte-Laguë Seat Apportionment:** Allocates each state either a minimum floor (`1` seat in unconstrained `Fixed 543`, or `lsCurrent` in `No-Loss Expansion`), then iteratively assigns the next seat to the state maximizing the quotient $Q = \frac{\text{Pop}_{2026}}{2s + 1}$, where $s$ is the state's currently allocated seats.
2. **Uniform +50% Expansion (`132nd Amendment` Model):** Computes `Math.round(lsCurrent * 1.5)` per State/UT (`~815` total across 36 units), locking inter-state percentage shares at current proportions.
3. **33% Women's Reservation:** Computed as `Math.floor(seats / 3)` per unit under Articles `330A` and `332A`.

### Caveats & Editorial Review Guidelines
* **2026 Population Projections:** Based on the **Ministry of Health & Family Welfare Technical Group on Population Projections (2011–2036)** since India's 2021 Census remained delayed prior to 2026 legislative planning. Once official 2026/2027 Census figures are published by the Registrar General of India, update `pop2026K` inside [`src/data/indiaData.ts`](../src/data/indiaData.ts).
* **State MLA Compensation:** Monthly packages combine statutory basic pay + regular constituency/secretarial/fixed allowances as reported in PRS Legislative Research and State Legislature Acts; actual draw varies with session sitting days (`DA`) and Dearness Allowance indexing.

### Review & Correction Log
* **2026-12-03 (Initial Canonical Release):** Verified and consolidated Parliamentary (`1952–2026`), Vidhan Sabha (`31` assemblies / `4,123` MLAs), 15th/16th Finance Commission, FY24 GST settlement & compensation, 2025 MP Pay (`₹2.86L/mo`), Union Budget FY25–27 Parliament figures, and 17-state MLA compensation benchmarks.
