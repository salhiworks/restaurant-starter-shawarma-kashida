# Pictures in this starter

Every picture of food, the kitchen and the shop in this starter is an
**AI illustration**. They were generated for the fictional Kashida
on the Profit Studio owner's Higgsfield account (GPT Image 2.6) in
December 2026. None of them is a photograph of a real restaurant's food.
While the site runs as a demo or a preview, its footer says so. A live site
says so in one quiet footer line ("Illustrative food pictures made with AI.")
for as long as it still shows one of them; the line goes away by itself once
you have replaced them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The spits and the shop:** replace them in the dashboard's Website Editor.
- **The layers of the wrap:** files only (`public/photos/layer-*.png`). Photograph
  each filling, sauce and pickle as one long row from the side, on the same canvas
  (3840 × 780), or leave them out: the choices work without them.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `wrap-beef.png`, `wrap-chicken.png`, `wrap-falafel.png`, `wrap-mixed.png` | The four wraps, side-on, end to end | The first screen, the menu, the item window |
| `layer-bread.png`, `layer-bread-wheat.png` | Two open breads | The wrap as it is built: home page, item window, order, tracking |
| `layer-beef.png`, `layer-chicken.png`, `layer-falafel.png` and their `-double` | The fillings, once and twice | The same |
| `layer-tahini.png`, `layer-garlic.png`, `layer-chili.png`, `layer-turnip.png`, `layer-cucumber.png`, `layer-peppers.png`, `layer-parsley.png`, `layer-tomato.png`, `layer-fries.png` | Sauces, pickles and extras | The same |
| `plate-beef.png`, `plate-chicken.png`, `plate-mixed.png`, `plate-falafel.png`, `plate-arabi.png` | Five plates | The menu: Plates |
| `platter.png` | The long tray | The menu: For the table; the home page |
| `hummus.png`, `hummus-beef.png`, `potatoes.png`, `falafel-six.png`, `soup.png`, `pickles.png` | Six small dishes | The menu: Mezze; the home page |
| `fattoush.png`, `tabbouleh.png` | Two salads | The menu: Salads; the home page |
| `tub-garlic.png`, `tub-tahini.png`, `tub-chili.png` | Three sauces | The menu: Sauce by the tub |
| `knafeh.png`, `baklava.png` | Two sweets | The menu: Sweets |
| `ayran.png`, `lemonade.png`, `tea.png` | Three drinks | The menu: Drinks |
| `spits.jpg` | Two spits in front of the burners | The home page and the page about the letter (Website Editor: "The spits") |
| `street.jpg` | The shop at night, from across the street | The home page and the visit page (Website Editor: "The place") |
| `share.jpg` | The word and the wrap | Link previews (`index.html`) |

The wraps were lit like the grill: warm, low and from one side. The bread and the
layers were pictured with the first wrap as their reference, so that they belong
to one kitchen, then cut out on this computer and laid on one canvas. The bowls and
glasses were pictured in twos and threes and cut apart. The words in `share.jpg`
are set by the website, not generated.
The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. No
picture contains writing.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds, for every picture whose original
  carried one, its signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Lalezar and Readex Pro, both under the SIL Open Font License,
self-hosted from the `@fontsource` packages. The outlines in
`src/words.json` are drawn from Lalezar.
