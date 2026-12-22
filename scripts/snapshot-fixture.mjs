#!/usr/bin/env node
// Builds Kashida's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_kashida_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-kashida-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '55071';
process.env.RTE_HARNESS_POSTGREST_PORT = '55072';
process.env.RTE_HARNESS_AUTH_PORT = '55073';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@kashida.example', password: 'kashida-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5810', gatewayPort: 55071, postgrestPort: 55072, authPort: 55073 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Kashida', phone: '+13135550163', email: 'hello@kashida.example',
      addressLine1: '2190 Halfmoon Avenue', locality: 'Dearborn', region: 'MI', postcode: '48126', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Detroit',
      pickupEnabled: true, pickupPrepMinutes: 15, deliveryEnabled: true, deliveryPrepMinutes: 35,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 60000, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Open late, and later at the end of the week. Closed on Monday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(2, '16:00', '02:00'), P(3, '16:00', '02:00'), P(4, '16:00', '03:00'), P(5, '16:00', '04:00'), P(6, '13:00', '04:00'), P(7, '13:00', '01:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Around the corner', fee: 299, minimum: 1500, freeOver: 5000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'West Dearborn', fee: 399, minimum: 2000, active: true, postcodes: [{ postcode: '48124' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'South End', fee: 499, minimum: 2500, active: true, postcodes: [{ postcode: '48120' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Dearborn Heights', fee: 649, minimum: 3500, active: false, postcodes: [{ postcode: '48127' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What each option can bring to a dish that did not have it. A dish that offers the option says
  // "may contain", and loses "gluten free" or "dairy free" when its own options contradict it.
  const BRINGS = {
    'Saj': ['gluten'], 'Whole-wheat saj': ['gluten'], 'Warm saj': ['gluten'], 'Vermicelli rice': ['gluten'],
    'Tahini': ['sesame'], 'Falafel': ['sesame'], 'Two falafel': ['sesame'], 'Fries inside': ['gluten'], 'Fries': ['gluten'],
    'Pickled turnip': ['sulphites'], 'Cucumber': ['sulphites'], 'Hot peppers': ['sulphites'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return { ...i, allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))], ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}) };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  // One group each for every wrap, so what runs out is switched off once. They have no defaults on
  // purpose: the website lays "the usual" for each wrap (Website page, "The usual"), and the customer
  // takes off or adds what they like.
  const bread = await group({ name: 'Bread', min: 1, max: 1, options: [o('Saj', 0, true), o('Whole-wheat saj')] });
  const filling = await group({ name: 'Filling', min: 1, max: 1, options: [o('Beef and lamb', 200), o('Chicken'), o('Falafel'), o('Half beef, half chicken', 200)] });
  const sauce = await group({ name: 'Sauce', description: 'Any, or none.', min: 0, max: 3, options: [o('Tahini'), o('Garlic sauce'), o('Chili')] });
  const pickles = await group({ name: 'Pickles', description: 'Any, or none.', min: 0, max: 3, options: [o('Pickled turnip'), o('Cucumber'), o('Hot peppers')] });
  const extras = await group({ name: 'Extras', description: 'Up to four.', min: 0, max: 4, options: [o('Parsley and sumac onion'), o('Tomato'), o('Fries inside', 100), o('Twice the filling', 500)] });
  const side = await group({ name: 'Side', min: 1, max: 1, options: [o('Vermicelli rice'), o('Fries'), o('Chopped salad')] });
  const withIt = await group({ name: 'With it', description: 'Up to two.', min: 0, max: 2, options: [o('Warm saj', 150), o('Cut vegetables', 200)] });
  const onSalad = await group({ name: 'On top', description: 'One, or none.', min: 0, max: 1, options: [o('Chicken', 500), o('Two falafel', 300)] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const wraps = await cat({ name: 'Wraps', description: 'Shaved when you order. Rolled in saj, pressed on the grill.' });
  const plates = await cat({ name: 'Plates', description: 'The same meat, a fork, and bread on the side.' });
  const family = await cat({ name: 'For the table', description: 'One tray. Clear some room.' });
  const mezze = await cat({ name: 'Mezze', description: 'Small, but not very.' });
  const salads = await cat({ name: 'Salads' });
  const tubs = await cat({ name: 'Sauce by the tub', description: 'For the fridge door.' });
  const sweets = await cat({ name: 'Sweets' });
  const drinks = await cat({ name: 'Drinks' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, maxQuantity: 12, ...withOptions(i) } })).id; return ids[i.name]; };
  const wrap = (name, description, short, long, codes, more = {}) => item({ categoryId: wraps, name, description, variants: [v('Short', short), v('Long', long)], groupIds: [bread, sauce, pickles, extras], ...A(['gluten', ...codes]), ...more });
  await wrap('Beef and lamb', 'Shaved thin off the spit, crisp at the edges. Tahini, pickled turnip, sumac onion.', 1200, 1700, ['sesame']);
  await wrap('Chicken', 'Thigh, turmeric, lemon. Garlic sauce, cucumber pickle, fries inside.', 1100, 1550, []);
  await wrap('Falafel', 'Fried when you order, green in the middle. Tahini, tomato, pickled turnip.', 950, 1350, ['sesame'], { dietaryTags: ['vegan'] });
  await wrap('Half and half', 'Beef and lamb at one end, chicken at the other. Start where you like.', 1250, 1750, ['sesame']);
  await wrap('Build your own', 'Start with the bread. Stop when it still closes.', 1050, 1500, [], { groupIds: [bread, filling, sauce, pickles, extras] });

  const plate = (name, description, price, codes, more = {}) => item({ categoryId: plates, name, description, price, groupIds: [side, sauce], ...A(['gluten', ...codes]), ...more });
  await plate('Beef and lamb plate', 'A heap of it, with grilled tomato, pickles, sumac onion and bread.', 1900, ['sesame']);
  await plate('Chicken plate', 'A heap of it, with garlic sauce, cucumber pickles and bread.', 1750, []);
  await plate('Mixed plate', 'Both spits, side by side. Hot peppers, turnip, bread.', 2000, ['sesame']);
  await plate('Falafel plate', 'Seven falafel, hummus, chopped salad, turnip and bread.', 1550, ['sesame'], { dietaryTags: ['vegan'] });
  await item({ categoryId: plates, name: 'Chicken arabi', description: 'The chicken wrap, pressed and cut in nine. Fries, turnip, garlic sauce to dip.', price: 1650, groupIds: [sauce], ...A(['gluten']) });

  await item({ categoryId: family, name: 'The long tray', description: 'Beef and lamb, chicken, falafel, hummus, rice, fries, three pickles, two sauces and a stack of bread.', variants: [v('For three', 5400), v('For six', 9800)], ...A(['gluten', 'sesame']), maxQuantity: 4 });

  await item({ categoryId: mezze, name: 'Hummus', description: 'Smooth, lemony, a pool of olive oil.', price: 800, groupIds: [withIt], ...A(['sesame']), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: mezze, name: 'Hummus with beef and lamb', description: 'Hot off the spit onto cold hummus, with pine nuts.', price: 1450, groupIds: [withIt], ...A(['sesame', 'nuts']), dietaryTags: ['gluten_free'] });
  await item({ categoryId: mezze, name: 'Garlic potatoes', description: 'Fried twice, then tossed with garlic, cilantro, chili and lemon.', price: 850, ...A([], ['gluten', 'sesame']), dietaryTags: ['vegan', 'spicy'] });
  await item({ categoryId: mezze, name: 'Six falafel', description: 'With tahini. They go fast.', price: 750, ...A(['sesame'], ['gluten']), dietaryTags: ['vegan'] });
  await item({ categoryId: mezze, name: 'Lentil soup', description: 'Yellow, smooth, cumin and lemon. Fried bread on top.', variants: [v('Cup', 450), v('Bowl', 750)], ...A(['gluten']), dietaryTags: ['vegan'] });
  await item({ categoryId: mezze, name: 'Pickles', description: 'Turnip, cucumber, hot peppers, olives.', price: 450, ...A([], ['sulphites']), dietaryTags: ['vegan', 'gluten_free'] });

  await item({ categoryId: salads, name: 'Fattoush', description: 'Romaine, radish, tomato, a lot of sumac, fried bread that cracks.', price: 1100, groupIds: [onSalad], ...A(['gluten']) });
  await item({ categoryId: salads, name: 'Tabbouleh', description: 'Parsley first. Bulgur second, and not much.', price: 950, ...A(['gluten']), dietaryTags: ['vegan'] });

  const tub = (name, description, half, full, codes, more = {}) => item({ categoryId: tubs, name, description, variants: [v('Half pint', half), v('Pint', full)], ...A(codes), dietaryTags: ['vegan', 'gluten_free'], allowInstructions: false, ...more });
  await tub('Garlic sauce', 'Garlic, oil, lemon, salt, whipped white. No egg, no milk.', 600, 1000, []);
  await tub('Tahini', 'Sesame, lemon, cold water.', 600, 1000, ['sesame']);
  await tub('Chili', 'Red chili, salt, time.', 550, 900, []);

  await item({ categoryId: sweets, name: 'Knafeh', description: 'Hot cheese under a crisp orange crust, syrup, pistachio.', price: 900, ...A(['milk', 'gluten', 'nuts']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sweets, name: 'Baklava', description: 'Four pieces, pistachio.', price: 750, ...A(['gluten', 'nuts', 'milk']), dietaryTags: ['vegetarian'] });

  await item({ categoryId: drinks, name: 'Ayran', description: 'Cold yogurt, water, salt, foam.', price: 400, ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Mint lemonade', description: 'Frozen, green, sharp.', price: 600, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Mint tea', description: 'Black, sweet if you ask.', price: 300, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Cola', price: 250, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Sparkling water', price: 250, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });

  // Tonight: the tabbouleh, the big tray and the chopped salad are gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const find = (name) => all().find((i) => i.id === ids[name]);
  const SOLD_OUT_ITEM = 'Tabbouleh';
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: find('The long tray').variants.find((x) => x.name === 'For six').id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'option', p_id: adminMenu.modifierGroups.find((g) => g.id === side).options.find((x) => x.name === 'Chopped salad').id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids[SOLD_OUT_ITEM], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Baklava'], quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+13135550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name === 'South End' ? '48120' : '48124' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids[SOLD_OUT_ITEM], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
