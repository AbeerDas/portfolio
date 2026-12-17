# abeerkdas.com

Gaze is the homepage. Click Projects or Experience to open the index. Select a title for a short summary or use the reading link for a full case study. Scroll vertically through the summaries, roles and photo sets, or step between them with the left and right arrow keys. Each full case has its own chapter links and vertical scroll. Click the pupil to invert the cover. Escape returns to the index or home.

Run `npm ci` and `npm run dev` to work on the Next.js site. Run `npm run type-check` and `npm run build` to check the production build.

## Offline preview

Run `npm run gaze:pack` after making changes. Open `build/portfolio/gaze.html` in a browser, or double-click `Preview.command` on macOS. The preview embeds the artwork, photos, fonts and controller from the homepage and works without a local server. The résumé link uses the copy of `public/config.json` available when the file was built.

## Editing

- Update the introduction, projects, awards, experience and links in `src/gaze/content.ts`.
- Edit full case studies, examples and chapter links in `src/gaze/Study.tsx`.
- Edit photo captions and the four sets in `src/gaze/photos.ts`.
- The artwork is in `public/gaze`. The eye aperture, employer marks, skyline and flags are in `src/gaze/Sketch.tsx`. The diagrams are in `src/gaze/Diagram.tsx`.
