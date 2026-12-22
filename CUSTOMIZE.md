# Making Kashida yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, lengths and choices, what is sold out, opening and ordering
  hours, closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them.
- **A wrap** is an item with the choice groups Bread, Filling, Sauce, Pickles and
  Extras, in the order a wrap is made; the website shows the groups from left to
  right in the order you keep them. An option called what it is called in the demo
  (`src/content/layers.ts`) is drawn into the wrap; an option with any other name
  works the same and leaves the picture as it is.
- **Allergens** are set per item. An item should list everything its choices can
  bring too, as "may contain" when it depends on the choice.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. A wrap looks best photographed exactly from the side, end to end, cut
  out on a transparent background (PNG or WebP), about five times as wide as it is
  tall. Plates and bowls look best cut out, seen from just above, so that they
  stand on the stroke. An item without a picture is set in words; a wrap without
  one is drawn from its layers.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the name in both alphabets, the neighbourhood, and the
    colour of the letters (four choices, each checked against the text on it).
  - *The first screen:* the line under the wrap, and the two to four wraps to
    choose from, each with its Arabic word. If the first is sold out, the next one
    opens the page.
  - *Arabic names:* the word for each category and each wrap. Write the word
    normally. The website finds the join that may be lengthened; a word that has
    none (وردة, for example: not one of its letters reaches to the left) stands at the right with a line beside it. The fifteen words of
    the demo are drawn; your own words are set in the same typeface.
  - *The usual:* what already lies in a dish when it is opened, by option name.
    "Add" and "Add it as it comes" order exactly that.
  - *Note at the top of the menu:* one line for news; off to begin with.
  - *The rest of the home page:* the wrap to build, the small dishes on the long
    letter, and the largest dish. A name that is not on the menu is left out.
  - *The page about the letter:* heading, introduction, parts, one picture.
  - *The visit page:* heading, text, how to get here, the picture, and **the halal
    line, which is off.** Turn it on only if every supplier is certified and you
    can show it; the words are yours to correct.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is one long letter on burgundy.
- **The first picture:** `index.html` preloads the picture of the dish on the
  first screen (`wrap-beef`). If another dish opens your home page, change the
  file name there, or remove the line.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  colour of the letters comes from the dashboard; the burgundy, the dark and the
  cream are set there. Names, prices and headings are Lalezar, which has both
  alphabets; everything read is Readex Pro. Both are self-hosted.
- **Another typeface for the Arabic** means drawing the words again: change the
  font in `scripts/draw-words.mjs`, run it, and set the thickness of its joins in
  `src/site/Word.tsx` (`T`) so the stroke meets the letters exactly.
- **A drawn word of your own:** add it to the list in `scripts/draw-words.mjs`, cut
  at the join you want lengthened, and run the script.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
