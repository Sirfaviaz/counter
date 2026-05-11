# Track Counter

Loop an MP3 in the browser, count every completed loop, and keep both the count and the selected track after you close the tab.

## Local development

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The static site is written to `dist/`.

## Free hosting

All options below serve the `dist/` folder over HTTPS. No backend is required.

### GitHub Pages

1. Push this repository to GitHub.
2. Run `npm run build`.
3. Deploy `dist/` with a `gh-pages` branch or a GitHub Actions workflow.
4. If the site is served from `https://<user>.github.io/<repo>/`, set `base: '/<repo>/'` in `vite.config.ts` before building.

### Cloudflare Pages

1. Connect the repository in the Cloudflare Pages dashboard.
2. Build command: `npm run build`
3. Output directory: `dist`

### Netlify

1. Connect the repository or drag the `dist/` folder into the Netlify deploy UI.
2. Build command: `npm run build`
3. Publish directory: `dist`

## Browser storage

- Loop count: `localStorage` key `track-counter:v1`
- Active MP3: IndexedDB database `track-counter`, store `tracks`, key `active`

Clearing the count does not remove the saved track.
