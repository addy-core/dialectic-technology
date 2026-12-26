# Dialectic Technology website

Built with Astro. One page, plain CSS, and one 3D model (Three.js) in the first screen.

On Windows, double-click `start-website.bat`. Or use a terminal:

    npm install
    npm run dev             # http://localhost:4321
    npm run build           # then: npm start   (contact form can send)
    npm run build:static    # plain files in out/ (contact form cannot send)

Checks: `npm run build:static && npm run build && npm test` (first time: `npx playwright install chromium`).
On Windows run `build:static` from Git Bash.

## Before going live

1. Give the server the values listed in `.env.example`: the site address, and where contact messages go. Until then the form says "Not sent".
2. Confirm the company name. This site says "Dialectic", as in the brief and logo file. The portal says "Dilectix".
3. Add a privacy notice if you collect enquiries.

## Putting it on Netlify

1. Put this folder in a GitHub repository, then in Netlify choose "Add new project" and pick it. `netlify.toml` has the build settings.
2. In Netlify, add the environment variables `RESEND_API_KEY`, `CONTACT_FROM` and `CONTACT_TO`. `CONTACT_FROM` must be on a domain verified in Resend.
3. Add your domain in Netlify, set `PUBLIC_SITE_URL` to it (for example https://www.example.com), and deploy again.

## Changing things

- Words: `src/lib/content.ts` and `src/pages/index.astro`
- Colours: the top of `src/styles.css`
- Your products: `work` in `src/lib/content.ts` lists what the company does
- Product pictures: `public/screens/` (real screens, sample data)
- 3D model: `src/scene/hero.ts`. After changing it: `npm run build:static && node scripts/still.mjs`, then build again.

Phones on data saving, people who ask for less motion, and devices without 3D see a still picture of the same model.
