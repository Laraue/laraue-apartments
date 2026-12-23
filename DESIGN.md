# Interface design system

The site is a dark, quiet listing of flats: a sticky filter bar and a grid of cards. The tokens are
CSS variables in `layers/core/app/assets/css/main.css`; component styles are scoped and use them. Do
not write a colour that has a token as a literal.

## Colors

| Token            | Value     | Use                                               |
| ---------------- | --------- | ------------------------------------------------- |
| `--bg`           | `#0f0e0b` | Page background                                   |
| `--surface`      | `#181713` | Inputs, selects, stat chips                       |
| `--card`         | `#1e1c17` | Card background                                   |
| `--border`       | `#2a2820` | Borders, the empty part of the rating bar         |
| `--border-hover` | `#3d3a30` | Border of a hovered card, an active sort pill     |
| `--text`         | `#e8e4da` | Primary text, prices                              |
| `--text-dim`     | `#8c8679` | Secondary text, addresses, inactive pills         |
| `--text-muted`   | `#5a5649` | Labels, placeholders, footers                     |
| `--accent`       | `#c8a96e` | Title, links, active pill                         |
| `--accent-dim`   | `#a08552` | Focused input border                              |
| `--green`        | `#5a9e6f` | "New" badge                                       |
| `--red`          | `#c05a5a` | Low renovation rating                             |
| `--yellow`       | `#c9a040` | Middle renovation rating                          |
| `--pill-bg`      | `#252218` | Pill and sort-pill background                     |
| `--pill-active`  | `#c8a96e` | Background of an active pill (same as the accent) |

The renovation rating colour comes from `getRenovationColor` (`advertisementFormat.ts`): 5 and more
green, 4 yellow-green, 3 amber, below red. The market-price chip uses a translucent green
(`rgba(90, 158, 111, 0.15)`, text `#7ecfa1`) for a price at or below similar flats and a translucent
red (`rgba(192, 90, 90, 0.15)`, text `#e8908a`) above them. These two pairs and the badge colours
are literals in the card for now; add tokens before a third place needs them.

## Typography

- Body: **Sora** (300-600), loaded from Google Fonts in `layers/core/nuxt.config.ts`. Base size is
  11-13 px for the dense card and filter text, 14 px for messages.
- Display: **Spectral** (serif). The site title in the filter bar is italic, 17 px, weight 300, in
  the accent colour; the card price is 22 px, weight 500, letter-spacing -0.01em.
- Labels above filter rows: 10 px, weight 600, uppercase, letter-spacing 0.08em, `--text-muted`.

## Units

`--radius` is 12 px (cards), `--radius-sm` is 8 px (inputs and selects). Pills are fully rounded (20
px), stat chips and badges 4-5 px. Spacing is written in pixels in 2-px steps: 6 px between pills, 8
px between rows, 12 px between cards, 14 px of card padding.

## Controls

- **Search and select inputs**: `--surface` background, 1 px `--border`, `--radius-sm`, focus border
  `--accent-dim`, placeholder `--text-muted`, no outline.
- **Pill** (rooms, renovation rating): 12 px, weight 500, `--pill-bg`, 1 px `--border`; active is
  filled with `--accent` and dark text `#0f0e0b`. Pressing scales it to 0.96.
- **Sort pill**: 11 px, same background; active has `--surface` background, `--border-hover` border
  and `--text`. An arrow shows the direction.
- Pill rows scroll horizontally and hide the scrollbar.

## Surfaces

- **Filter bar**: sticky at the top, translucent `rgba(15, 14, 11, 0.92)` with a 12 px blur and a
  bottom border. On a phone (below 640 px) it is not sticky, because the filters would cover much of
  the screen. The inner column is at most 900 px wide.
- **Listing**: one column on a phone, two from 640 px, three from 1024 px (max 1200 px wide), with
  12 px gaps.
- **Card**: `--card` background, 1 px `--border`, `--radius`, `overflow: hidden`; the border becomes
  `--border-hover` on hover. Parts, top to bottom: image slider (200 px high) with badges, body
  (price, title link, address, metro, stats, value badges, seller condition, renovation rating with
  its bar, description), footer with the dates.
- **Grade tile** (`grade` in the card, beside the price): the renovation grade as a large number on
  a tint of its colour. The paint-roller icon, in one row before the number, is itself the button of
  an `InfoHint` (no words and no "i": they took room the price chip needs); the hint has the title
  "Renovation", the AI mark with the sentence that a model sets the grade from the photos, and the
  confidence note. The button's accessible name is "Renovation".
- **Metro row** (`metro-row`, under the address): a subway-train icon (it replaced a plain dot; in
  the colour of the station's line when the data has one, else the row's grey), the station and the
  minutes on foot or by car.
- **Price chip** (`price-chip`, the first chip of the stats row, before area, rooms and floor):
  "−7%" / "+12%", the price against similar flats. A trend arrow (down when the flat asks less, up
  when more) is the button of its `InfoHint` (no "i"); the sentence is in the hint. Green
  (`--grade-high` on a 10% mix) below, red (`--grade-low`) above. A price too far from similar flats
  gets "Check the price" in the value badges instead.
- **Top chip** (`top-chip`, first in the stats row, before the price chip): the "Top 4%" chip (where
  the flat stands among the ranked flats of its area for the renovation grade and the price
  together), with a price-tag icon as the hint trigger. It has the stats chip's shape but is the
  only gold one (`--accent-soft` with `--accent` text), so the best flats stand out from the plain
  chips.
- **Value badges** (`value-badges` in the card, under the title): for a price too far from similar
  flats, "Check the price". It is a chip like the area, rooms and floor chips (`--pill-bg`, 8 px
  radius, 5 px 10 px padding) with 13 px semibold `--text` and an `InfoHint` whose card has the full
  sentence ("Top 4% of 25 ranked flats in Saburtalo", "38% below 15 similar flats in Saburtalo") and
  what it is counted on. The count is a noun phrase, not a number in brackets: the price comparison
  counts other flats (those of a similar size), and two bare numbers looked like one count that
  disagreed with itself. "Top" is shown only for the better half ("Top 80%" says nothing good); a
  flat with a risk tag, no grade or too few similar flats is not ranked and has no pill; a price
  equal to the similar flats' has none either. "Best value" is the first and the default sort order.
  The full sentences are still used on the flat page's search-engine text (`getPriceComparison`).
- **Price check** (`value-badge-check`, replaces the "−38%" pill): a price at or below half of, or
  at least twice, the price of similar flats is not a discount or a premium but most likely a
  mistake (a rent, a price per m², a missing digit). The pill is amber like the risky tags, with the
  warning icon and "Check the price"; its hint says how far it is (capped at 99%) and what it may
  be. The low edge is the backend's `SuspiciousDiscount` (the ranking leaves such a flat out too).
  The flat page's search-engine text does not repeat "100% cheaper".
- **Header** (`SiteHeader.vue`): the 32 px logo alone, a link to the list with an accessible name
  "Laraue Apartments"; the language switch on the right (EN, RU, KA).
- **Description** (`DescriptionText.vue`): one paragraph, 13 px `--text-dim`, clamped to 3 lines on
  a card. Below it, in `--accent` 12.5 px with no underline until hover: "Show more" / "Show less"
  (a button with `aria-expanded`, shown only when the text is longer than 3 lines, which is known in
  the browser after layout) and "Translate". "Translate" is a link, shown only when the text is in
  another language than the page, that opens Google's translation of the flat's page in a new tab.
  On the Georgian pages it is hidden for Georgian texts (the text is already in the page's
  language). The text carries `lang` (`ka`, `ru` or `en`) from the script of its letters. The page
  of the flat shows the whole text with no clamp and no "Show more". Chrome's on-device translator
  is not used: it cannot translate Georgian, the language of two thirds of the texts.
- **Dates** (`card-dates` in the card footer): one short text instead of two full dates, relative to
  the moment the card is shown: "Updated 3 days ago", "yesterday", "today"; days up to 30, then
  months, then years, worded by `Intl.RelativeTimeFormat`. A flat published 30 or more days before
  its last update (it has been for sale long) says so first: "Listed 2 months ago · updated 3 days
  ago". The exact dates are in the tooltip (`title`) and in `<time datetime>`; a phone has no
  tooltip.
- **Tag badges** (`card-tags` in the card, right under the value badges, above the address): what
  the description says, found by a model, for a flat whose description was analyzed. A pill with a 1
  px `--border-hover` on `--surface`, 13 px semibold `--text` and a small outline icon in front
  (sofa: furnished, key: from the owner, clock: urgent sale, blank page: no flat details). Risky
  tags (shop: not a flat, square: not all living area, building: developer listing, hard hat: not
  built yet, calendar: installment plan, coin with plus: extras priced separately, person: rented
  out) are amber like the middle grade (`--grade-mid` on a 12% mix, 40% border). In the list a tag
  is only its icon, a 28 px circle (amber for risky, green for the advantages: `--grade-high` on a
  10% mix, 40% border, grey for "no flat details", which is neither) that is the button of an
  `InfoHint` (the `trigger` slot; its label is the tag text); the hint holds the sentence (what a
  risky tag means, or what the description claims for a neutral one). The flat page keeps the text
  pills, with the AI mark in front. In the list the AI mark is not in the row (it took room as
  text); each hint ends with it and "found by a model", except "Developer listing", which a rule
  sets. Risky first. A flat that was not analyzed shows none, so no badge never says "no risks".
- **AI mark** (`AiMark.vue`): a 10 px chip, "AI" ("ИИ"), neutral `--pill-bg` background and
  `--text-dim` text, 4 px radius, with the tooltip "Found by a model. It can be wrong." It marks
  every fact a model found: the hint of the renovation grade tile and of each tag in the list (a
  line at the end of the hint), the tag pills of the flat page, and the title of the "Found by AI"
  filter group. One mark with one meaning; the seller's own data (price, area, floor) has none.
- **"Found by AI" filter group** (`ai-group` in `FilterBar.vue`, first in the filter panel): an
  `--accent-soft` block with the AI mark, the title, one sentence saying the models can be wrong,
  then the renovation grade choices (with the grade help) and, under "From the description", the tag
  choices (furnished, from the owner, urgent sale: a flat must have all that are on). Last, under
  "Risk flags" with a hint that names them, is one button, "Show flats with risk flags", off by
  default: the list hides every flat with a risky tag or not checked yet. `?risky=1` turns it on.
  The tags are read from `?tags=furniture_included,owner_direct`, unknown names are skipped, each is
  a chip.
- **Hidden flats note** (`hidden-note` in `ListingPage.vue`, under the count): 13 px `--text-dim`,
  "650 flats with risk flags are hidden." and a text button "Show them" in `--accent`. The number is
  known only for the whole city; with another filter on, the note says it without a number. The
  count above it leaves the hidden flats out. The page of a hidden flat still opens and shows its
  risk notes.
- **Info hint** (`InfoHint.vue` in the UI kit): a 20 px "i" icon in `--text-muted` (accent when
  open) with a 44 px touch area. A tap or a click opens a card with the text (`--surface`, 1 px
  `--border-hover`, `--radius-sm`, soft shadow, 13 px, up to 300 px wide); a second tap, a tap
  outside, Escape, a scroll or a resize close it; a mouse also opens it by hovering. The card is
  drawn in the body at a fixed position (a flat card has `overflow: hidden`), centred under the
  icon, kept 8 px from the screen edge, above the icon when there is no room below
  (`hintPosition.ts`). The rule: a card shows one visible sentence at most; explanations (how the
  value is found, what the grade means, what a risky tag means) sit behind a hint. Used in the
  filter panel, on the card (grade, value, price, risk notes), in the "What the site checks" block
  and in the breakdown. The flat page keeps its risk notes visible: the reader came to read about
  one flat.
- **Grade breakdown** (`GradeBreakdown.vue`, the flat page only, under the card): how the grade was
  reached. White block with a 1 px `--border`, `--radius`, the AI mark and the title; one sentence
  ("The model looked at 15 photos and graded 13 of them (rooms only)"); one row for each kind of
  room that was seen (kitchen, bathroom, room, hallway): name, an 8 px bar in the grade colours
  (`--grade-high` to `--grade-low`, filled to the mean grade out of 6), the mean grade and, under
  the bar, the photo count and the weight ("3 photos · ×2", ×1, ×½). The kitchen and the bathroom
  always have a row: when they are not in the photos it is grey, "not in the photos". A bold
  sentence says how sure the grade is (both wet rooms seen, only one, none, the description says
  "not built yet", the seller lists the flat as unfinished). The help "How is the renovation grade
  set?" is the last line. The list does not carry what the model saw on each photo (the phone cost),
  so only the flat endpoint feeds this block and the photo captions.
- **Photo caption** (`img-caption` in `ImageSlider.vue`, set by the card on the flat page only): a
  12 px semibold white text on a 62% black chip, bottom left above the dots, naming what the model
  sees on the photo in front and its grade: "Kitchen · 5", "Floor plan".
- **Risk note** (`risk-notes`, the flat page only, after the tag badges; the list has the hint of
  each badge instead): one sentence for each risky tag, on a 10% mix of `--grade-mid`, 12.5 px, in
  plain words (what the buyer should know), because the badge alone says too little. The "not built
  yet" note says the photos may be renderings.
- **What the site checks** (`AnalysisStats.vue`, under the list, before "Browse by district"): an
  `--accent-soft` block with the AI mark, three short lines (photos, descriptions, price) and three
  numbers in Spectral 22 px: flats, photos looked at, descriptions read. The numbers come from
  `/api/advertisements/stats`, which the API keeps for 10 minutes; when it cannot answer the block
  is left out.
- **Image slider** (`ImageSlider.vue` in the UI kit): cross-fading images, dots, previous/next
  buttons and a slot for badges.
- **Empty and loading states**: centred, 14 px, `--text-muted`, with a 32 px emoji above.

## Changes

When you add a colour, size or component, add it here in the same change. Keep the filter bar dense;
the page is used on a phone. Check a phone width (375 px) and a desktop width before finishing a
visual change.
