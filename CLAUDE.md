# GI Rumble MVP

Local 2-player, keyboard-only pixel-style RPG fighter prototype. See `README.md` for gameplay rules.

## Commands
- Serve locally: `python3 -m http.server 8000` then open `http://localhost:8000/`
- Regenerate sprite sheets: `python3 tools/generate_sprite_sheets.py`
- Deploy: `git push` (GitHub Pages auto-rebuilds in ~30s)

## Deployment
- **Live URL**: https://mainhubforme.github.io/gi-rumble-mvp/
- **Repo**: https://github.com/mainhubforme/gi-rumble-mvp (public, account `mainhubforme`)
- **Hosting**: GitHub Pages, source = `main` branch root, no build step (static HTML/JS/CSS)
- **Deploy flow**: commit to `main` and push — Pages rebuilds automatically

## Architecture
- `index.html` — entry point, loads `styles.css` and `game.js`
- `game.js` — single-file game logic (~100KB)
- `styles.css` — all styling
- `assets/sprites/*.png` — hand-authored organ sprite sheets (320px frame, per-style animation rows)
- `tools/generate_sprite_sheets.py` — sprite sheet generator (Python, dev-time only)

## Conventions
- No build step, no dependencies — pure static site
- `.claude/` and `__pycache__/` are gitignored
