# Wear This

Live site: https://peeyushktech.github.io/Wearthis/

An outfit planner that runs entirely in the browser. Plain HTML, CSS and JavaScript: no server, no accounts, no AI service.

## Put it online

Easiest: go to https://app.netlify.com/drop and drag this whole folder onto the page. You get a live link, and can add your own domain in the site settings.

On GitHub: put these files at the top level of a public repository, then choose Settings, Pages, Deploy from a branch, main, / (root). It also works on Cloudflare Pages or Vercel. Upload the folder as it is, with no build command. Use HTTPS, because location and offline use need it. GitHub Pages ignores `_headers`, so the extra security headers only apply on the other hosts.

## Run it on your computer

    python3 -m http.server 8000

Then open http://localhost:8000. Opening index.html directly works too, without offline mode or installing.

## Before you launch

1. **Weather licence.** The forecast uses Open-Meteo's free service, which is for non-commercial use only. If the site has ads, subscriptions or is a commercial product, get a paid plan at open-meteo.com. Then change the address in `forecast()` in `source/app.js`, and in the security rules in `_headers` and `vercel.json`. Rebuild afterwards. A paid key placed in `source/app.js` is visible to visitors, so route it through a small server function. Keep the Open-Meteo credit in the footer.
2. **Name.** Nobody has checked whether "Wear This" is free as a trademark or domain.
3. **Link previews.** If the site moves to another address, change `og:image` and `og:url` in `source/page.html`, then rebuild.
4. **Privacy page.** It describes what the code does today. Update it if you add analytics, accounts or ads, and add your contact details.

## Files

`index.html` is the whole site in one file, so it works even on its own. The icons, `og.png`, `manifest.json` and `sw.js` add installing, link previews and offline use. `_headers` and `vercel.json` hold security settings.

To change the site, edit the files in `source/`, then run `python3 source/build.py`. Don't edit `index.html` directly: the security settings contain a fingerprint of its code.

| In `source/` | What it does |
|---|---|
| `page.html`, `style.css` | Pages and styling |
| `figure.js` | Draws people, clothes and accessories |
| `engine.js` | Style rules, occasions, typed-list reader |
| `app.js` | Saving, daily pick, week plan, weather |
| `static.json` | Landing pictures shown before the code runs |
| `fonts/` | Figtree and Familjen Grotesk, SIL Open Font License |

To change what scores well, edit `judge()` in `source/engine.js`. Each rule is one line: points lost, and the reason shown.

## Limits

- Wardrobes live in one browser on one device. Moving them needs the backup file or code on the You page. Syncing needs accounts and a database.
- The rules judge colour, formality, season and proportion. They cannot see fit.
