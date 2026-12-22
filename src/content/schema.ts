// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const KASHIDA_CONTENT = defineSiteContent({
  starterId: 'shawarma-kashida',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears at the top, in the footer and in the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'First on the line at the top of every page. Short names look best.', default: 'Kashida', maxLength: 40, required: true },
        { id: 'brand.arabic', kind: 'text', label: 'Name in Arabic', help: 'Drawn across the foot of every page. Leave empty to show the name above instead.', default: 'كشيدة', maxLength: 24 },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words above the address: a district, a landmark.', default: 'Halfmoon Avenue, Dearborn', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Colour of the letters', help: 'The Arabic words and everything a customer can press. Dark text must stay readable on it.',
          default: '#f5719c', contrastWith: '#2b060d', minContrast: 6,
          options: ['#f5719c', '#f6c15b', '#f5e4c6', '#ff9a6b'],
        },
      ],
    },
    {
      id: 'hero',
      label: 'The first screen',
      description: 'The long word and the wrap that lies along it. Pictures and prices come from your menu.',
      fields: [
        { id: 'hero.line', kind: 'text', label: 'Line under the wrap', default: 'Shawarma and falafel, late.', maxLength: 60, required: true },
        {
          id: 'hero.wraps', kind: 'list', label: 'Wraps on the first screen', help: 'Two to four. The first one is shown when the page opens; if it is sold out, the next one is.', itemLabel: 'Wrap', max: 4,
          fields: [
            { id: 'dish', kind: 'text', label: 'Dish', help: 'Exactly as it is called on your menu.', default: '', maxLength: 80, required: true },
            { id: 'word', kind: 'text', label: 'Arabic word', help: 'One word. The website lengthens it where Arabic allows it.', default: '', maxLength: 24 },
          ],
          default: [
            { dish: 'Beef and lamb', word: 'شاورما' }, { dish: 'Chicken', word: 'شاورما' }, { dish: 'Falafel', word: 'فلافل' }, { dish: 'Half and half', word: 'شاورما' },
          ],
        },
      ],
    },
    {
      id: 'words',
      label: 'Arabic names',
      description: 'The word each part of the menu and each wrap stands on. Anything without a word keeps a plain line.',
      fields: [
        {
          id: 'words.list', kind: 'list', label: 'Words', itemLabel: 'Word', max: 40,
          fields: [
            { id: 'name', kind: 'text', label: 'Name', help: 'A category or a dish, exactly as on your menu.', default: '', maxLength: 80, required: true },
            { id: 'word', kind: 'text', label: 'In Arabic', default: '', maxLength: 24, required: true },
          ],
          default: [
            { name: 'Beef and lamb', word: 'لحم' }, { name: 'Chicken', word: 'دجاج' }, { name: 'Falafel', word: 'فلافل' }, { name: 'Half and half', word: 'مشكّل' }, { name: 'Build your own', word: 'على كيفك' },
            { name: 'Wraps', word: 'سندويشات' }, { name: 'Plates', word: 'صحون' }, { name: 'For the table', word: 'للعائلة' }, { name: 'Mezze', word: 'مقبلات' }, { name: 'Salads', word: 'سلطات' },
            { name: 'Sauce by the tub', word: 'صلصات' }, { name: 'Sweets', word: 'حلويات' }, { name: 'Drinks', word: 'مشروبات' },
          ],
        },
      ],
    },
    {
      id: 'usual',
      label: 'The usual',
      description: 'What already lies in a wrap when a customer opens it. They can take anything off.',
      fields: [
        {
          id: 'usual.list', kind: 'list', label: 'Dishes', itemLabel: 'Dish', max: 30,
          fields: [
            { id: 'dish', kind: 'text', label: 'Dish', help: 'Exactly as it is called on your menu.', default: '', maxLength: 80, required: true },
            { id: 'options', kind: 'text', label: 'Goes in', help: 'Names of options on your menu, with commas between them.', default: '', maxLength: 160, required: true },
          ],
          default: [
            { dish: 'Beef and lamb', options: 'Tahini, Pickled turnip, Parsley and sumac onion' },
            { dish: 'Chicken', options: 'Garlic sauce, Cucumber, Fries inside' },
            { dish: 'Falafel', options: 'Tahini, Pickled turnip, Tomato' },
            { dish: 'Half and half', options: 'Tahini, Garlic sauce, Pickled turnip, Parsley and sumac onion' },
            { dish: 'Beef and lamb plate', options: 'Vermicelli rice, Tahini' },
            { dish: 'Chicken plate', options: 'Fries, Garlic sauce' },
            { dish: 'Mixed plate', options: 'Vermicelli rice, Garlic sauce' },
            { dish: 'Falafel plate', options: 'Vermicelli rice, Tahini' },
            { dish: 'Chicken arabi', options: 'Garlic sauce' },
          ],
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note at the top of the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note without losing its words.', default: false },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Knafeh comes out of the pan at nine. It does not wait.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'home',
      label: 'The rest of the home page',
      description: 'Which food is shown large on the home page. Prices and pictures come from your menu.',
      fields: [
        { id: 'home.build', kind: 'text', label: 'Wrap to build', help: 'The dish a customer fills on the home page. Leave empty to hide this part.', default: 'Build your own', maxLength: 80 },
        { id: 'home.buildTitle', kind: 'text', label: 'Heading over it', default: 'Left to right, until it closes', maxLength: 44, required: true },
        { id: 'home.buildStart', kind: 'text', label: 'Already in it when the page opens', help: 'Names of options on your menu, with commas between them. A customer can take anything out. Leave empty to start with only the bread.', default: 'Falafel, Tahini, Pickled turnip, Tomato, Parsley and sumac onion', maxLength: 200 },
        {
          id: 'home.small', kind: 'list', label: 'Small dishes', help: 'Names of dishes on your menu, three or four. They stand on one long letter.', itemLabel: 'Dish', max: 4,
          fields: [{ id: 'dish', kind: 'text', label: 'Dish', default: '', maxLength: 80, required: true }],
          default: [{ dish: 'Hummus with beef and lamb' }, { dish: 'Garlic potatoes' }, { dish: 'Fattoush' }],
        },
        { id: 'home.tray', kind: 'text', label: 'The largest dish', help: 'Shown from one edge of the page to the other. Leave empty to hide this part.', default: 'The long tray', maxLength: 80 },
      ],
    },
    {
      id: 'letter',
      label: 'The page about the letter',
      description: 'The story page, also shown on the home page.',
      fields: [
        { id: 'letter.title', kind: 'text', label: 'Heading', default: 'The long letter', maxLength: 44, required: true },
        {
          id: 'letter.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences.', maxLength: 360,
          default: 'Arabic letters hold hands. When a line has room left over, nobody pushes the words apart: one join is drawn longer, and the word reaches the edge. That stroke is the kashida.',
        },
        {
          id: 'letter.steps', kind: 'list', label: 'Parts', help: 'Up to five.', itemLabel: 'Part', min: 1, max: 5,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 40, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 260 },
          ],
          default: [
            { title: 'It has to be the right join', text: 'Some letters never reach to the left: alef, waw, ra. The stroke waits for two that do, close to the end of the word.' },
            { title: 'One is enough', text: 'A second long stroke in the same word is showing off. We think the same about a third sauce, but we will do it.' },
            { title: 'Then it is lunch', text: 'Bread, laid flat. Everything in a line from one end to the other, so no bite is only bread. Rolled, pressed, handed over.' },
          ],
        },
        {
          id: 'letter.image', kind: 'image', label: 'The spits', help: 'Wide (3:2), very close, lit by the fire.', minWidth: 1600, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/spits.jpg', 'Two shawarma spits, one of beef and lamb and one of chicken, in front of glowing burners', 2880, 1920),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'The only light on the block', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the place. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'One counter, one long window, a few stools. You can watch your wrap being made from the sidewalk, and people do.\n\nPicking up? Come to the end by the door and say your name.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Free parking on the street after six.', maxLength: 120 },
        { id: 'visit.halal', kind: 'toggle', label: 'Say that the meat is halal', help: 'Off until you confirm it. Turn it on only if every supplier is certified and you can show it.', default: false },
        { id: 'visit.halalText', kind: 'text', label: 'Halal line', help: 'Shown on the visit page and under the menu while the switch above is on.', default: 'All our meat is halal. Ask at the counter to see the certificate.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The place', help: 'Wide (3:2): the window or the front door, at night. Also shown on the home page.', minWidth: 1600, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/street.jpg', 'A low brick shop at night, one long lit window with two spits behind it, light lying across the wet street', 2880, 1920),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@kashida.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Sesame, wheat, milk and nuts are all in this kitchen, and there is one fryer. Allergens are listed on every dish.', maxLength: 160 },
      ],
    },
  ],
});
