# abeerkdas.com

Gaze runs on a single screen. Scroll down or swipe up to transition to the next scene. Scroll up or swipe down to go back. The arrows, left and right keys and horizontal swipes work too.

Open Projects or Experience for the index. Select a title for a short summary or choose Read case for the full write-up. Inside a case, scrolling turns one page at a time and stops at either end. In the image viewer, it changes images until you zoom in.

Each case has an overview and five or six chapters, each with a different figure. The reader measures complete paragraphs and figures to fit the screen. Photos and figures keep their original colors. Click an image to open the viewer, then click to zoom and drag to pan. The arrows by the caption cycle through the figures. Escape closes the viewer or returns to the previous level. A rectangular negative overlays the moving eye. Click the pupil to invert the entire cover. On My Life, each photo either appears in square fragments or zooms in discrete steps. Reduced motion disables the eye movement, title transitions and photo effects.

Run `npm ci` and `npm run dev` to work on the Next.js site. Run `npm run type-check` and `npm run build` to check the production build.

## Offline preview

Run `npm run gaze:pack` after making changes. Open `build/portfolio/gaze.html` in a browser, or double-click `Preview.command` on macOS. The preview embeds the artwork, photos, fonts and controller from the homepage and works without a local server.

## Editing

- Update the introduction, projects, awards, experience and links in `src/gaze/content.ts`.
- Edit full case studies, examples and chapter links in `src/gaze/Study.tsx`.
- Edit photo captions and the four sets in `src/gaze/photos.ts`.
- The artwork is in `public/gaze`. The eye aperture, employer marks and skyline are in `src/gaze/Sketch.tsx`. Interactive drawings live in `src/gaze/Diagram.tsx`.
- Match figures to chapters in `src/gaze/Artwork.tsx`. Keep the overview first, then one distinct figure per chapter. The offline build checks the count and rejects duplicate files. The SVGs illustrate the agent workflow and the lecture pipelines. The WebP files in `public/gaze/figures` come from the existing Sibyl, UW Maps and Spellbook artwork and the [Rosetta Devpost gallery](https://devpost.com/software/rosetta-hq6aby).
- Navigation lives in `src/gaze/activate.ts`. Page transitions, case pagination and the image viewer live in `motion.ts`, `reader.ts` and `viewer.ts` in the same directory.
