# tatoo-yago

Website draft for Yago the Bear (cartoon tattoo, Paris 11e). The brief and reference images are kept privately in `.notes/` (not in the repo).

- `index.html` / `styles.css` / `main.js`: the draft (GSAP + Lenis). Options are set with URL params (`?theme=clair` for light). The variant panel is `#vp`, hidden by default.
- `python3 tools/build-artifact.py` builds `dist/yago-maquette.html`, which is published as the claude.ai mockup shown to Yago.
- `.notes/` (git-ignored): working notes and screenshots.
