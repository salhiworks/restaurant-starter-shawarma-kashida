# Kashida — The long letter

**Live demo:** https://restaurant-demo-shawarma-kashida.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a late-night shawarma and falafel counter, built on the
Profit Studio Restaurant & Ordering Engine. In Arabic a word is made longer by
drawing one of its joins longer: that stroke is the kashida, and it is the whole
site. The home page opens with شاورما as wide as the window and one long wrap
lying along the stroke. Every wrap on the menu lies on its own long letter, plates
and small dishes stand on one, a wrap is built from left to right while its
picture fills up, and while an order is tracked the stroke lengthens until it
reaches the other end. Menu, pickup and delivery, scheduled orders, checkout, live
order tracking and the restaurant's dashboard are included. English leads the
interface; the Arabic is set as an Arabic reader expects it (`DESIGN.md` says how
each join is made).

Kashida is a fictional business; its pictures are AI illustrations (`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5810 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, `RESTAURANT_ENGINE.md` for how the three modes work, and
`DESIGN.md` for why it looks the way it does.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
