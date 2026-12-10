# Vahanza website

The new Vahanza website: drivers for businesses and individuals, request and callback.
Built from the Figma file "Vahanza UI System" and the page strategy in the Vahanza project.

The old VahanAdda app (web, API, APK, Supabase migrations) is kept in `_old/` for reference only.

## Run it

```bash
npm install      # first time only
npm start        # opens http://localhost:5173 in your browser
npm run build    # production build in dist/
```

In VS Code you can also click ▶ next to `start` in the NPM Scripts panel instead of typing.

## Where things are

| What | Where |
|---|---|
| Colours, font, textures (design tokens) | `src/index.css` |
| Menus, cities, footer links | `src/data/site.js` |
| Buttons, headings, check lists, proof tiles | `src/components/ui.jsx` |
| Small UI cards on the dark tiles | `src/components/cards.jsx` |
| Phone mockups for "How it works" | `src/components/Phone.jsx` |
| Header (Services and Cities menus, mobile menu) and footer | `src/components/Header.jsx`, `Footer.jsx` |
| Pages (one file each: Home, Why, Services, How, Faqs, City, Contact, Partner, Legal) | `src/pages/` |
| Inner-page hero, sections, forms | `src/components/page.jsx` |

## Design rules

- Flat colours only: no gradients, glow, blur or heavy shadows (the hero glow and photo shading are the only exceptions).
- Solid hex values from `index.css`; brand red is for actions and emphasis.
- One ask per page: request a driver, and the team calls back. No payments or accounts on the site.
- Honest about stage: Rewa launches first, apps are "coming soon", no invented reviews or numbers.
- Check every page at 390 px and 1440 px.

## Deploy

Vercel builds it automatically on every push to `main` (`vercel.json` at the top level). Every page route is sent to `index.html`.

## Forms

The Contact and Partner forms check the fields but do not send anything yet (there is no backend). On submit they tell the visitor to call or WhatsApp. Every "Request a driver" button goes to the Contact form (`ASK` in `src/data/site.js`).
