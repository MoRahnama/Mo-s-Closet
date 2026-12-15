# Mo's Closet

Pick a piece from my wardrobe and the site suggests the rest of the outfit: jacket, top, shirt underneath, pants, shoes and watch. It filters by weather (snow, cold and dry, mild) and occasion (everyday, date, smart event, interview), and explains why an outfit works or why a combination doesn't.

Live at **https://wardrobe.rahnama.top**

## How it works

- `public/js/data.js`: the wardrobe, the occasions and the saved looks. Edit this to add or remove clothes.
- `public/js/engine.js`: the rules. `problems()` holds hard rules (combinations that never work), `score()` holds soft rules (what makes an outfit better), and `suggest()` ranks every combination that contains the pieces you picked.
- `public/js/sources.js`: the research behind each rule. Every message the engine shows links to one of these.
- `public/js/app.js`: the page.
- `public/js/mannequin.js`: draws the outfit on an SVG mannequin, layer by layer. `public/js/figure.js` shows it next to the picker and redraws it on every pick (your picks plus the best match for the rest).

The rules follow common menswear guidance: leather watch straps match shoe leather, black pants take black shoes, tan shoes with navy are smart-casual only, double denim needs contrast, and every outfit gets a dark anchor.

No framework and no build step. The Worker only serves the static files in `public/`.

## Run and test

```sh
npm install
npm test        # rule tests, node --test
npm run dev     # local preview with wrangler
```

## Deploy

The repo deploys with Cloudflare Workers Builds. In the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, pick `MoRahnama/Mo-s-Closet`, keep the deploy command `npx wrangler deploy`. Every push to `main` then deploys.

`wrangler.jsonc` attaches the custom domain `wardrobe.rahnama.top`, which works because `rahnama.top` is a zone on the same Cloudflare account.

To deploy by hand instead: `npx wrangler login` then `npm run deploy`.
