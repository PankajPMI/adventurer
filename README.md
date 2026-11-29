# YPM Studios Universe

Anime-style multiverse story engine: Character Forge, Story Studio, Stage & Audio Drama, World Bible.
Static site, no build step. Works on GitHub Pages.

## Structure
- `index.html` — your existing app (see Setup)
- `js/upgrades.js` — upgrade layer (palette, shortcuts, backup, undo, audio fixes, autocomplete, logo)
- `css/upgrades.css` — styles for the upgrades + day-theme fixes
- `assets/` — `logo.png` (transparent), `favicon.png`

## Setup
1. Save your current page as `index.html` in this folder.
2. In `<head>` add: `<link rel="stylesheet" href="css/upgrades.css">`
3. Just before `</body>` (after the main `<script>`) add: `<script src="js/upgrades.js"></script>`
4. Optional SEO, in `<head>`:
   `<meta name="description" content="YPM Studios Universe: a shared anime multiverse story engine.">`
   `<meta property="og:title" content="YPM Studios Universe">` `<meta property="og:image" content="assets/logo.png">`

## Shortcuts
| Key | Action |
|---|---|
| Ctrl/Cmd+K | Command palette |
| Alt+1..9 | Switch tab |
| Ctrl/Cmd+S | Save episode |
| / | Focus search |
| Tab (Story Studio) | Accept character autocomplete |

## Deploy
Settings → Pages → Deploy from branch → `main` / root.

## Publish to GitHub
```
git init && git add . && git commit -m "Initial commit: YPM Studios Universe"
git branch -M main
git remote add origin https://github.com/<your-username>/ypm-studios-universe.git
git push -u origin main
```
(or: `gh repo create ypm-studios-universe --public --source=. --push`)
