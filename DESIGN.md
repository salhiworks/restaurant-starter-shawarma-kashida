# Kashida — "The long letter"

Why the starter looks the way it does, how the Arabic is made, and what the
review rounds changed.

## Subject, audience, the page's one job

Kashida is a fictional shawarma and falafel counter on Halfmoon Avenue in
Dearborn, Michigan: one long lit window, two spits, open late. People come from
work, from a game, from another dinner that was not enough. Many of them read
Arabic; all of them read English. The page's one job: make someone hungry in one
look, then let them make their wrap from one end to the other.

## Signature: one letter, drawn long

When an Arabic line has room left over, the words are not pushed apart. One join
between two letters is drawn longer. That stroke is called the kashida, and here
it does the work a layout usually does.

- **The first screen** is شاورما as wide as the window, with one wrap lying along
  the stroke from edge to edge. Choosing falafel changes the word to فلافل, and
  the stroke takes whatever room the letters leave, so the word always reaches
  both sides.
- **The menu** stands on it. Each category is a word whose stroke crosses the
  page with its English name on it; each wrap lies on the long letter of its own
  name (لحم, دجاج, فلافل, مشكّل, على كيفك); plates and bowls stand on a stroke.
- **A wrap is built along it**, left to right as English is read: bread, filling,
  sauce, pickles, extras. Every choice is laid into the photographed wrap and
  comes out again. The long one is longer.
- **Tracking** pulls the stroke. It is short when the order is received, longer
  at every step, and reaches the other side of the window when the order is
  handed over.
- **The story page** lets you pull it yourself, with a real slider.

At rest every word is already whole. Without a picture the wrap is drawn from its
layers; without a word there is a plain line; without either there are still a
name, a price and a button.

## How each join is made

The words are outlines from Lalezar (`scripts/draw-words.mjs`), not text squeezed
by a browser. Each word is cut once, at the join that is lengthened. The part on
each side is shaped next to a zero-width joiner, so the font gives the *joined*
form of the letter at the cut. The room between the parts is filled with one drawn
stroke. The stroke is exactly as thick as Lalezar's own joins (186 thousandths of
an em) and sits on the same baseline, so it leaves one letter and enters the next
without a step. A long stroke hangs slightly and thins in the middle, as a reed
pen lets it; a short one is nearly straight. Only the stroke is ever stretched,
and only along its length. The letters and their dots never change shape.

The rules a word is cut by:

1. Never after ا د ذ ر ز و (or أ إ آ ى ة ء ؤ): they do not reach to the left.
2. Never between ل and ا: لا is one form.
3. Once in a word, and near its end.

| Word | The stroke runs | The letters |
|---|---|---|
| شاورما shawarma | from م to the last ا | ش begins and joins ا. و stands alone: ا does not reach it. ر stands alone: و does not reach it. م begins again, and the stroke runs from it into the foot of ا |
| فلافل falafel | from the second ف to the last ل | ف begins and joins the single form لا. ا ends the run; ف begins again, and the stroke runs into ل, which keeps its bowl below the line |
| كشيدة kashida | from ي to د | ك begins; ش and ي are joined on both sides, three dots above and two below. The stroke runs into د. ة stands alone: د does not reach it |
| لحم meat | from ح to م | ل begins, ح is joined on both sides, the last م hangs below the line |
| دجاج chicken | from the first ج to ا | د stands alone. ج begins, with its dot below. The last ج stands alone: ا does not reach it |
| مشكّل mixed | from كّ to ل | م begins; ش and ك are joined on both sides; the shadda sits on the ك |
| على كيفك as you like it | from ف to the last ك | Two words with a space; only the second is lengthened. ى ends the first, without dots. ي has two below, ف one above; the last ك has its small mark inside |
| سندويشات wraps | from ش to ا | س and ن join د, which ends the run. و stands alone. ي begins and joins ش. ت stands alone |
| صحون plates | from ص to ح | ص begins; ح is joined on both sides; و ends the run; ن stands alone |
| للعائلة for the family | from the last ل to ة | ل, ل and ع join ا, which ends the run. ئ begins on a tooth with its hamza above and joins ل. ة is joined, with its two dots |
| مقبلات mezze | from ب to لا | م begins; ق has two dots above, ب one below. لا stays one form, so the stroke comes before it. ت stands alone |
| سلطات salads | from س to ل | س begins; ل and ط are joined on both sides; ا ends the run; ت stands alone |
| صلصات sauces | from the second ص to ا | ص begins; ل and ص are joined on both sides. ت stands alone |
| حلويات sweets | from ي to ا | ح and ل join و, which ends the run. ي begins, with two dots below. ت stands alone |
| مشروبات drinks | from ب to ا | م and ش join ر, which ends the run. و stands alone. ب begins, with its dot below. ت stands alone |

صحون and سلطات could be cut later in the word. They are cut after ص and س because
that keeps the rest of a short word together, and because those two letters carry
a long stroke well.

A word the owner types is set live in the same typeface. `src/lib/arabic.ts` finds
the last join the rules allow, both halves get a zero-width joiner, and the same
stroke goes between them. A word with no such join is left whole, at the right,
beside a plain line. No tatweel character (ـ) is used anywhere: a row of them shows
its seams and cannot sag.

Every word is `lang="ar"` and `dir="rtl"`, has its plain spelling as its name for a
screen reader, and appears near its English. The browser suite measures every word
at five widths: the beginning is on the right, the stroke overlaps both of its
neighbours by about a pixel, and all of it is in the window. Every word was also
looked at, enlarged, at 320, 390, 768, 820, 1024, 1280 and 1440 pixels.

## Palette

| Name | Value | Use |
|---|---|---|
| Sumac | `#5b0f1e` | The ground; print and strokes on the cream side |
| Char | `#2b060d` | The bar on a phone, the tray, the footer; dark text |
| Turnip | `#f5719c` | The letters, and what can be pressed or is chosen |
| Bread | `#f5e8d0` | Text; the ground where a wrap is made or paid for |

The pink is the pickled turnip in the wrap. Every pair of text and ground passes
4.5:1.

## Type

- **Lalezar** for names, prices and headings, in both alphabets. Its English is as
  heavy as its Arabic, so the two stand on one line as equals.
- **Readex Pro** for everything read.

## Layout

```
wide                                      phone
+------------------------------------+    +---------------+
| Menu -- The letter -- Kashida -- ..|    | Kashida --open|
|  [ the word, side to side ]        |    | [ the word ]  |
|====================================|    |===============|
|=== one wrap, edge to edge =========|    |== the wrap ===|
| Beef and lamb -- Chicken -- Falafel|    | Beef -------12|
| Shawarma and falafel, late.  [Add] |    | [Add it   12] |
+------------------------------------+    |Menu- - -[Order]
                                          +---------------+
```

The links at the top are one thin line with words on it. On a phone that line is at
the bottom, under the thumb, with the order button at its end, and the wrap is
wider than the screen and slides a little as the page is scrolled.

## Pictures

The wraps are pictured exactly from the side, end to end, in low warm light, and
cut out, so that they can lie on a letter. The builder's layers were made with the
first wrap as their reference and share its canvas and its light. Only two pictures
have a place in them: the spits, and the shop seen from across a wet street.

## Motion

The stroke is drawn when a word appears or changes, and pulls again at every step
of an order. A chosen layer is laid into the wrap. Only transforms and opacity.
With reduced motion everything is already where it ends.

## What was avoided

- Maps and flags, camels, lanterns, arabesque patterns, and any mention of a
  country.
- Arabic as decoration: every word names the thing it stands beside.
- Any claim that the meat is halal. The line exists, and it is off until the owner
  confirms it.
- A headline beside a picture with two buttons, and a grid of equal cards.

Against the rest of the collection: Jjuk stretches the letter of an English word in
melted cheese, as an event. Here nothing melts: the lengthening is how Arabic is
really written, it is there at rest, and it carries the layout. Makrut puts a word
behind a cut-out; Marigold sets a panorama of dishes on cloth; Bronzo tears paper.

## Review rounds

### Round 1 (every page at 1440, 1024, 820 and 390)

The three weakest things:

1. **Food and letters fought.** Bowls floated above the strokes or covered them,
   and the wraps on the menu hid their own Arabic names. Everything now stands on
   the stroke, and a wrap lies between the letters of its name; on a phone it lies
   under the word, with the letters in front.
2. **The line of links broke on a phone**: it wrapped, and the order button with a
   sum ran off the edge.
3. **The builder did not show what was chosen.** Chosen and unchosen options looked
   alike, and a short wrap left a hole beside it. A choice is now filled with the
   turnip pink, and the bread rests on the line of the groups.

Also fixed: the drips of tahini were cut off straight.

### Round 2 (the same pages again, every window, and 320 pixels)

The three weakest things:

1. **Short strokes were lumpy.** They hung as low as the long ones. The hang now
   follows the length.
2. **The tablet was a squeezed desktop.** Category notes piled up in four short
   lines beside the name, and the builder's second row was half empty. Notes hang
   below the stroke, and the groups stand three and two.
3. **Small things read wrong**: "until 12:00 AM" for a kitchen that goes on, a price
   that left a 320-pixel window, an email field out of line.

### Round 3 (with the browser suite, on the built site)

The three weakest things:

1. **The home page jumped when the menu arrived**: the section below the first
   screen had taken its place. The owner's own list now keeps every line's place,
   and the menu page keeps its footer below the fold.
2. **A phone did not say when orders open again.** It said "Closed right now" and no
   more; the whole line is there now.
3. **The keyboard could end up under a bar.** A focused option in the builder could
   sit behind the wrap or the links on a phone. It now stops clear of both, and the
   four wraps of the first screen show their focus around the whole choice.

Also fixed: "Menu" on a phone was a few pixels too narrow for a finger; the text of
the first screen stood in a narrow column on a tablet; the two large photographs
met edge to edge, and now have words between them.
