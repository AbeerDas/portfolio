# abeerkdas.com

Gaze is the homepage. The introduction, work index, case studies and photo album share one document.

Run `npm ci` and `npm run dev` to work on the Next.js site. Run `npm run type-check` and `npm run build` to check the production build.

## Offline preview

Run `npm run gaze:pack` after making changes. Open `build/portfolio/gaze.html` in a browser, or double-click `Preview.command` on macOS. The preview embeds the artwork, photos, fonts and controller from the homepage and works without a local server. The résumé link uses the copy of `public/config.json` available when the file was built.

## Editing

- Update the introduction, projects, awards, experience and links in `src/gaze/content.ts`.
- Edit photo captions and ordering in `src/gaze/photos.ts`.
- The artwork is in `public/gaze`. The compass lines, employer marks, skyline and flags are in `src/gaze/Sketch.tsx`. The diagrams are in `src/gaze/Diagram.tsx`.
