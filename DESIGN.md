# Design notes

**Idea.** Talha's projects share one thing: they handle numbers that have to be right (quotations, pizza bills, payments, trades). The site is a pad of carbonless copy paper, the kind quotations used to be written on.

**Signature moment.** The visitor signs the top sheet. The same strokes show up, fainter each time, on every sheet beneath it.

**Proof, not pictures.** The three main projects each have a small working model: a markup ladder with exact decimals, a half-and-half pizza with a live bill, and the real results of 71 trading strategies.

**Motion verb.** Paper: sheets lift away, buttons press down into the pad. Nothing fades up on scroll.

## Tokens

| Role | Value |
| --- | --- |
| Ink (all text) | `#16206E` |
| Top copy | `#F4F7FB` |
| Canary copy | `#FFE25C` |
| Pink copy | `#FFB3C6` |
| Green copy | `#A3E0BE` |
| Blue copy | `#C2D7F8` |
| Second ink, results only | `#C4231C` |

**Type.** Archivo (variable width) is the preprinted form: condensed and heavy for headings, normal width for text. Doto, a dot-matrix face, is the printer: it is only used for figures the page has calculated.

**Shape.** Paper has square corners. Fields you can write in are lighter than the sheet they sit on.

**Rules.** No gradients, no eyebrow labels, no numbered sections, no text below AA contrast. With reduced motion the sheets are a normal page.

## Sources

- The 71 results come from `reports/research_v2/gates.json` in the TradeMind repository (private).
- Markup levels follow QuoteIQ; the prices in the example are made up.
- Pizza prices and the "a half costs the same as a whole" rule come from the Papa Star menu config.
