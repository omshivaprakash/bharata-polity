# Methodology {.unnumbered}

All figures in this book come from the open dataset behind polity.page (`src/data/indiaData.ts` in the project repository). The State Atlas in Part IV is generated directly from that file, so the book and the website always agree.

## Seat scenarios

**Webster / Sainte-Laguë apportionment.** Each State starts with a floor of seats: one seat for the "fixed 543" scenario, or its current seats for the "no-loss 848" scenario. Each remaining seat goes, one at a time, to the State with the highest quotient

> Q = Population₂₀₂₆ ÷ (2s + 1)

where *s* is the number of seats that State has so far. Union Territories other than Delhi and Jammu & Kashmir are not given seats above their current count.

**Uniform expansion.** Each State's current seats multiplied by 1.5 and rounded to the nearest whole number.

**Women's reservation.** One-third of a State's seats, rounded down.

## Population

Figures for 1971 and 2011 are census counts. Figures for 2026 are projections from the Ministry of Health & Family Welfare Technical Group on Population Projections (2011–2036). They will be replaced when the next census is published.

## Limits

- Scenario results are illustrations of a method, not predictions of what a Delimitation Commission will do.
- Legislator pay and state finance figures change with each budget and revision. The dates of each figure are given where it is used.

<!-- TODO: add fiscal formulas (Finance Commission, return per rupee) when Part III is drafted. -->
