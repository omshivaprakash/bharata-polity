# Bharata (India) Polity: Ideas, Law & Official Sources

This document explains the constitutional rules, political history, tax arithmetic, and data sources behind **https://polity.page/**. It is kept in the repository so readers, researchers, and contributors can check every claim against primary documents and propose corrections.

---

## Contents
1. [One Citizen vs. One State: Why India Froze Its Seats](#1-one-citizen-vs-one-state-why-india-froze-its-seats)
2. [Mapping Lok Sabha: 1952 to 2026](#2-mapping-lok-sabha-1952-to-2026)
3. [Lok Sabha, Rajya Sabha & the Article 368 Lock](#3-lok-sabha-rajya-sabha--the-article-368-lock)
4. [What Happens to State Assemblies & State Elections?](#4-what-happens-to-state-assemblies--state-elections)
5. [Who Loses Power & How Parties Actually Voted (1976–2026)](#5-who-loses-power--how-parties-actually-voted-19762026)
6. [How Central Taxes Are Split (15th vs. 16th Finance Commission)](#6-how-central-taxes-are-split-15th-vs-16th-finance-commission)
7. [GST on the Move: Producing Hubs, Consuming States & the 2022 Cliff](#7-gst-on-the-move-producing-hubs-consuming-states--the-2022-cliff)
8. [Citizen Money in Politics: MP/MLA Salaries, MPLADS & Elections](#8-citizen-money-in-politics-mpmla-salaries-mplads--elections)
9. [Math Notes, Limits & Revision Log](#9-math-notes-limits--revision-log)

---

## 1. One Citizen vs. One State: Why India Froze Its Seats

How do you divide seats in Parliament when one part of the country slows its population growth decades before another?

India's Constitution makes two promises that pull against each other:
* **Equal weight per voter:** Article 81(2)(a) says every MP should represent roughly the same number of citizens across every state.
* **Updating seats after each census:** Article 82 expects Parliament to readjust seats every ten years.

That arrangement held until the 1970s. Once southern and western states brought family sizes down toward replacement fertility (`1.6–1.8` children per woman) ahead of northern and central states (`2.4+` longer), strict census updates would have shifted parliamentary seats away from states whose growth slowed early toward faster-growing states.

During the Emergency in **1976**, Parliament passed the [42nd Constitutional Amendment](https://www.eci.gov.in/) to freeze inter-state seat totals at the **1971 Census**. Fifty years later, that freeze leaves a wide representation gap: by 2026 population estimates, one Lok Sabha MP in Kerala or Tamil Nadu speaks for about **18–20 lakh residents**, while one MP in Uttar Pradesh, Bihar, or Rajasthan speaks for **30–33 lakh+ residents**.

The **Compare Two States** tab lets you place any two states side by side to see this tension clearly: faster-growing states carry heavier populations per MP, while slower-growing industrial states generate much larger shares of GDP and GST.

**Official references:** [Constitution of India / ECI Delimitation](https://www.eci.gov.in/) · [Carnegie Endowment: Vaishnav & Hintson (2019)](https://carnegieendowment.org/research/2019/03/indias-emerging-crisis-of-representation)

---

## 2. Mapping Lok Sabha: 1952 to 2026

The **India Map & State Power** screen maps both **36 States/Union Territories** and the **543 Parliamentary Constituencies** across seven snapshots:

* **1952 (489 seats) & 1967 (520 seats):** Early Parliaments before and after the 1956 linguistic reorganization of states (when states such as undivided Bombay, Madras, Hyderabad, and Madhya Bharat still existed).
* **Current 543-seat freeze:** Extended past 2000 by the [84th Constitutional Amendment Act, 2001](https://prsindia.org/billtrack/prs-products/prs-bill-summary-1776322465), locking state totals until the first census after 2026 (`412 General`, `84 SC`, `47 ST`). Notice an important nuance: under the **87th Amendment (2003)**, internal constituency lines were freshly redrawn in **2008** using the **2001 Census**, even though state seat totals did not budge.
* **Fixed 543 on 2026 populations:** Runs the same 543 seats through 2026 population projections using the Webster / Sainte-Laguë formula. Southern states lose around 24–26 raw seats in a zero-sum shift toward Uttar Pradesh, Bihar, Madhya Pradesh, and Rajasthan.
* **Expanded 848 (No-Loss Floor):** Guarantees that no state drops below its current 1971 count, then adds seats until representation ratios even out around 848 seats. No state loses an MP on paper, yet southern vote-share still shrinks from `23.8%` to roughly `19%` because new seats go mostly to northern and central states.
* **132nd Amendment Bill, 2026 (+50% Expansion & 2051 Freeze):** Passed by the Lok Sabha (`363 For`, `166 Against`, `1 Abstained`) on December 1, 2026 ([PRS Bill Track](https://prsindia.org/billtrack/the-delimitation-second-bill-2026)). It enlarges every state and UT proportionally by 50% (within an 850-seat ceiling, ~815 state/UT seats), keeping inter-state voting percentages intact until **2051** while allowing women's reservation to proceed.

### SC, ST & Women's Reservations
Under Article 330, `84` Lok Sabha seats are reserved for Scheduled Castes and `47` for Scheduled Tribes. Under the [106th Constitutional Amendment Act, 2023 (e-Gazette PDF)](https://egazette.gov.in/WriteReadData/2023/249053.pdf), **Article 330A** mandates **33% reservation for women** (including within SC/ST quotas), taking effect only after a new Census and Delimitation exercise.

---

## 3. Lok Sabha, Rajya Sabha & the Article 368 Lock

India divides national legislative power between two houses with very different rules:
* **Forming a government** depends strictly on the **Lok Sabha** (`272` of `543` today, or `425` of `848`). Under 2026 population weights without an inter-state freeze, northern and central states alone move close to a standalone governing majority.
* **The Rajya Sabha** (`245` total: `233` elected by state MLAs under the Fourth Schedule plus `12` nominated members; `123` for a simple majority, `164` for two-thirds) represents the states. Toggling it to `2026 Prop.` in the simulator shows how re-weighting upper-house seats strictly by population would reduce smaller states' cushion.

Changing India's federal rules is much harder than winning a normal election. Under the **proviso to Article 368**, any constitutional amendment affecting Parliament seats, state assembly structures, GST, or tax devolution needs all three hurdles cleared:
1. At least **two-thirds** present and voting in the **Lok Sabha**
2. At least **two-thirds** present and voting in the **Rajya Sabha**
3. Formal ratification by **at least half of India's State Assemblies** (`14` or more out of `28` States)

That triple lock explains why April 2026's population-only bill fell 54 votes short in Lok Sabha (`298–230`), forcing the December 2026 uniform `+50%` compromise—which still requires Rajya Sabha and state assembly approval.

---

## 4. What Happens to State Assemblies & State Elections?

A frequent worry is that national delimitation will cut MLAs in southern or eastern State Assemblies. **It does not.**

1. **States keep their own total MLA counts (Article 170):** Each Vidhan Sabha (`4,123` elected MLAs across `28 States + Delhi, Puducherry, and J&K`: `2,941 General`, `614 SC`, `568 ST`) is capped separately between `60` and `500` members (with special constitutional minimums for small states such as Goa `40`, Mizoram `40`, and Sikkim `32`). Tamil Nadu (`234`) never loses MLAs to Uttar Pradesh (`403`).
2. **Urban corridors gain seats from rural districts *inside* each state:** Under the 87th Amendment, redrawing boundaries inside a state shifts seats from stagnant rural areas to fast-growing cities. During the 2008 delimitation (2001 Census), Karnataka stayed at `224` MLAs—yet **Bengaluru Urban jumped from 16 to 28 seats**, while rural Karnataka dropped from `194` to `174`. A fresh census exercise will shift assembly seats similarly inside Maharashtra (Mumbai MMR, Thane, Pune), Telangana (Hyderabad), Tamil Nadu (Chennai), and NCR.
3. **SC and ST seat counts rotate with updated Census data (Article 332):** In [ECI's August 11, 2023 Assam Final Order (PIB Release)](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1947865), total MLAs remained `126` while **SC seats rose from 8 to 9** and **ST seats rose from 16 to 19**. Earlier, the [J&K Delimitation Commission Order (May 2022)](https://hindi.eci.gov.in/files/file/11284-delimitation-commission-finalises-the-delimitation-order-today/) increased elected seats from `83` to `90` (Jammu `37→43`, Kashmir `46→47`), reserving `7 SC` seats and J&K's first `9 ST` seats.
4. **33% Women MLAs (Article 332A) & the 500-Seat Cap:** Once post-Census delimitation happens, [Article 332A](https://egazette.gov.in/WriteReadData/2023/249053.pdf) reserves **1,367 seats (`33%`)** across State Assemblies and Delhi. Meanwhile, **Section 26 of the Andhra Pradesh Reorganisation Act, 2014** still awaits implementation to raise Andhra Pradesh (`175→225`) and Telangana (`119→153`), and any 50% expansion of UP (`403→605`) would breach Article 170(1)'s **500-seat constitutional ceiling** unless amended. *(Five UTs—Andaman & Nicobar, Chandigarh, Dadra & Nagar Haveli and Daman & Diu, Ladakh, and Lakshadweep—have no Vidhan Sabha and are administered under Articles 239–240.)*

---

## 5. Seat Shifts, Percentage Share & Recorded Party Votes (1976–2026)

"Reduced parliamentary influence" can occur in two distinct mathematical ways depending on the rules used:
* **Lower raw seat counts (`Fixed 543`):** Slower-growing states see direct MP reductions when total seats stay capped at `543`.
* **Lower percentage vote share (`Expanded 848`):** Even when existing seat counts are protected by adding seats elsewhere, states receiving fewer added seats see their percentage of Parliament fall by `15%–22%`.

### Five Major Parliamentary Votes Disclosed in the App
1. **42nd Amendment Act (Nov 1976):** Passed Lok Sabha `366–4` during the Emergency; froze seats at 1971 levels until 2000. Backed by INC and CPI; opposed by 4 dissenting MPs while most opposition leaders were imprisoned or absent.
2. **84th Amendment Act (2001) & 87th Amendment (2003):** Passed by broad cross-party consensus (BJP/NDA incl. DMK and TDP, INC, Left) extending the freeze beyond 2026 ([PRS Summary](https://prsindia.org/billtrack/prs-products/prs-bill-summary-1776322465)).
3. **106th Amendment Act (Sep 2023 — Women's Reservation):** Passed Lok Sabha `454–2`, Rajya Sabha `214–0` ([e-Gazette Act PDF](https://egazette.gov.in/WriteReadData/2023/249053.pdf)). AIMIM (2 MPs) voted against over missing OBC and Muslim women sub-quotas.
4. **131st Amendment Bill (Apr 17, 2026):** Proposed lifting the freeze using 2011 Census counts; **defeated in Lok Sabha `298–230`** (short of the 352 special majority). Backed by BJP & core NDA; opposed by INC, DMK, NCP(SP), Left, SP, RJD, TMC, with TDP flagging strong concern over southern share losses.
5. **132nd Amendment Bill (Dec 1, 2026):** Replaced pure population shifts with a **uniform `+50%` seat expansion** and **2051 freeze** ([PRS Bill Track](https://prsindia.org/billtrack/the-delimitation-second-bill-2026)); **passed Lok Sabha `363–166` (1 abstention)** after DMK (`22` MPs) and NCP(SP) (`7` MPs) backed it alongside NDA, while INC, SP, RJD, Left, BRS, BJD, AIMIM, and INDIA allies voted against. Now faces Rajya Sabha and state assembly ratification under Article 368.

---

## 6. How Central Taxes Are Split (15th vs. 16th Finance Commission)

Every five years, the [Finance Commission of India](https://fincomindia.nic.in/) decides how central tax revenue is divided.
* **Vertical Devolution:** States receive **41%** of the Union's **Divisible Pool** (adjusted down by 1 percentage point from the 14th FC's 42% for Jammu & Kashmir and Ladakh after their reorganization into UTs).
* **Horizontal Formula Shift (15th FC → 16th FC):**
  * *Income Distance* (gap to the richest state): `45.0% → 42.5%`
  * *Population (2011 Census)*: `15.0% → 17.5%`
  * *Area*: `15.0% → 10.0%`
  * *Demographic Performance*: `12.5% → 10.0%`
  * *Forest & Ecology*: `10.0% → 10.0%`
  * *Tax Effort*: `2.5% → 0.0%`
  * *GDP / Economic Contribution*: newly added at **`10.0%`** under the 16th FC

### Why States Receive ~₹32 of Gross Taxes Instead of ₹41
Under **Articles 270 and 271**, special **cesses and surcharges** go exclusively to the Union Treasury before the 41% state split is calculated. With cesses/surcharges (~`16%` of Gross Tax Revenue) plus collection costs and UTs (~`6%`) excluded, the divisible pool represents roughly `78%` of total central taxes. `41%` of `78%` leaves states receiving **~`32%` of Gross Tax Revenue** directly via tax devolution, while the rest moves through discretionary Union spending and **Centrally Sponsored Schemes** (such as MGNREGA, Samagra Shiksha, Jal Jeevan Mission, and NHM).

Because devolution intentionally equalizes poorer and more populous regions, industrialized states receive back less than a rupee per rupee contributed in direct/indirect central taxes (Maharashtra `~₹0.12`, Karnataka `~₹0.15`, Haryana `~₹0.18`, Tamil Nadu `~₹0.29`, Gujarat `~₹0.31`), while Bihar (`~₹7.06`), Uttar Pradesh (`~₹2.73`), and Assam (`~₹2.63`) receive net transfers above `₹1`.

---

## 7. GST on the Move: Producing Hubs, Consuming States & the 2022 Cliff

Under the [GST Council](https://gstcouncil.gov.in/) framework, GST is taxed where goods and services are **consumed**, not where factories or corporate headquarters file returns:
1. Sales within a state split evenly between **CGST** and **SGST**.
2. Sales across state borders carry **IGST**, collected by the Centre and settled through the GST clearinghouse to the **destination state**.

In FY24, major manufacturing and service-exporting hubs (Maharashtra, Karnataka, Gujarat, Tamil Nadu, Haryana, Delhi) transferred huge net IGST outflows to final consuming states—retaining far less post-settlement SGST than the gross domestic GST collected inside them. Consuming states such as Bihar, Rajasthan, Uttar Pradesh, Kerala, Madhya Pradesh, Odisha, and Assam ended up keeping **more** post-settlement SGST than total GST collected within their borders (`100%–200%+`).

To cushion producing states from that revenue shift, the GST regime guaranteed **14% annual GST growth** for five years (July 2017–June 2022) using the **GST Compensation Cess**. Industrial and previously high-VAT states (`MH`, `KA`, `GJ`, `TN`, `PB`) received the largest compensation payouts across 2017–23—and felt the sharpest revenue drop when the compensation guarantee ended in June 2022.

---

## 8. Citizen Money in Politics: MP/MLA Salaries, MPLADS & Elections

Public debates often mix up three completely different pots of money: personal legislator pay, district public-works funds (`MPLADS`/`MLALADS`), and campaign spending.

### A. Parliament MPs (2025 Gazette Revision)
Through Gazette notifications **G.S.R. 188(E)** (March 21, 2025) and [G.S.R. 204(E) / 205(E) (March 27, 2025 PDF)](https://egazette.gov.in/WriteReadData/2025/262026.pdf) under the *Salary, Allowances and Pension of Members of Parliament Act, 1954*, pay was indexed by **+24% retrospectively from April 1, 2023** ([Digital Sansad Portal](https://sansad.in/rs/members/for-members?2)):
* **Monthly Fixed Draw (`₹2,86,000/month` = `₹34.32L/year`):** `₹1,24,000` Basic Salary + `₹87,000` Constituency Allowance + `₹75,000` Office Expense Allowance.
* **Session & Post-Term Benefits:** `₹2,500/day` Daily Allowance during sessions, rent-free Delhi housing, travel quotas, and a base Ex-MP Pension of `₹31,000/month` (plus `₹2,500/month` per year served beyond 5 years).
* **How Much Taxes Actually Pay:**
  * Across `788` MPs today (`543 LS + 245 RS`), fixed direct MP pay totals **`~₹270.4 Cr/year`**. Expanding Lok Sabha to `848` adds **`~₹104.7 Cr/year`** in direct MP salaries and regular allowances.
  * **Union Budget Parliament Allocation:** In the Union Budget 2025–26, Lok Sabha (`~₹903 Cr`) and [Rajya Sabha Demand No. 82 (`₹413 Cr` PDF)](https://www.indiabudget.gov.in/doc/eb/sbe82.pdf) totaled **`₹1,316 Cr`** (rising to `₹1,492 Cr` in FY26–27)—roughly **`0.03%`** of the Union Budget.
  * **MPLADS (`₹5 Crore / MP / year`):** Totaling `₹3,940 Cr/year` today (`₹5,465 Cr/year` at `1,093` MPs). This is **not take-home pay**; it is wired directly to District Authorities (`eSAKSHI`) for local roads, water, and public infrastructure.
  * **Election Reality Check:** Independent CMS / ADR estimates put combined 2024 General Election expenditure (parties, candidates, and public logistics) at **`~₹1.35 Lakh Crore`**, with over **`₹10,000+ Crore`** in cash and inducements seized by the ECI—hundreds of times larger than annual MP salaries.

### B. State MLAs (Article 194)
Under **Article 194**, every state assembly votes its own pay and local area development fund (*MLALADS* / *Vidhayak Nidhi*, commonly `₹0.7–5 Cr/year` paid to district works):
* **Highest Monthly Packages:** **Odisha (`~₹3.45L/mo` after threefold revision)**, **Maharashtra (`~₹2.50L/mo`)**, **Telangana (`~₹2.50L+/mo`)**, **Jharkhand (`~₹2.20L/mo`)**.
* **Middle Tier:** Haryana (`~₹1.95L`), Uttar Pradesh (`₹1.87L` across `403` MLAs ≈ `₹90.4 Cr/yr`), Karnataka (`~₹1.75L` after doubling basic to `₹80k`), Rajasthan (`~₹1.60L`), Bihar (`~₹1.45L`), Andhra Pradesh (`~₹1.28L`), West Bengal (`₹1.21L`), Tamil Nadu (`~₹1.15L`), Gujarat & Delhi (`~₹1.10L`).
* **Lower Tier:** Punjab (`~₹1.00L`), Kerala (`₹0.98L`), Assam (`~₹0.95L`).

---

## 9. Math Notes, Limits & Revision Log

### Formulas Used in the Explorer
* **Webster / Sainte-Laguë Seat Apportionment:** Sets each unit's floor (`1` for pure proportionality; `lsCurrent` for No-Loss Expansion), then gives each extra seat to the state maximizing $Q = \frac{\text{Pop}_{2026}}{2s + 1}$.
* **Uniform +50% (`132nd Bill`):** `Math.round(lsCurrent * 1.5)` per unit.
* **33% Women's Reservation:** `Math.floor(seats / 3)` per State/UT under Articles `330A` and `332A`.

### Known Limits & Update Guide
* **2026 Population Figures:** Derived from the Ministry of Health & Family Welfare Technical Group Population Projections (2011–2036). When final post-2026 Census tables are published by the Registrar General of India, update `pop2026K` in `src/data/indiaData.ts`.
* **MLA Packages:** Reflect reported combined basic pay and fixed allowances from PRS Legislative Research and State Legislature Acts; exact gross pay varies with Dearness Allowance indexing and assembly sitting days.

### Change Log
* **2026-12-03 (Rev 2):** Rewritten in plain narrative prose; added direct official citations & URLs for e-Gazette G.S.R. 188(E)/204(E)/205(E) (retrospective eff. Apr 1, 2023), 106th Amendment Act e-Gazette PDF, Digital Sansad, Union Budget Demand No. 82 PDF, PIB Assam 2023 Order, ECI J&K 2022 Order, PRS 2026 Delimitation & 84th Amendment trackers, and FinCom/GST Council portals.
* **2026-12-03 (Rev 1):** Initial canonical release covering Parliament, State Assemblies, FC15/16, GST, and MP/MLA compensation.
