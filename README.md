# YPM Studios Universe

Anime-style multiverse story engine: Character Forge, Story Studio, Stage & Audio Drama, World Bible.
Static site, no build step. Works on GitHub Pages.

## Structure
- `index.html` — your existing app (see Setup)
- `upgrades.js` — upgrade layer (palette, shortcuts, backup, undo, audio fixes, autocomplete, logo)
- `upgrades.css` — styles for the upgrades + day-theme fixes
- `logo.png` (transparent), `favicon.png`

## Setup
All files live in the repo root (flat). Upload them together: `index.html`, `upgrades.js`, `upgrades.css`, `logo.png`, `favicon.png`.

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
