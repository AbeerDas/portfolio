# abeerkdas.com

Gaze runs on a single screen. Scroll down or swipe up to transition to the next scene. Scroll up or swipe down to go back. The arrows, left and right keys and horizontal swipes work too.

Hovering a section name shows its links immediately. Open [Technical Writings](https://www.abeerkdas.com/#technical-writings) or Experience for the index. The two 2024 internships share one screen. Both original links still work. Select a title for a short summary or choose Read case for the full write-up. The Theory Ventures role opens its own case from the role page. Inside a case, scrolling turns one page at a time and stops at either end. In the image viewer, it changes images until you zoom in.

In Sibyl, select [Test a claim](https://www.abeerkdas.com/#sibyl-demo) to follow a fictional sustainability claim through the agents’ shared message pool. Selecting a claim starts playback. With reduced motion enabled, press Play to start. The line below the controls tracks the current message. Pause and resume in place, or use the arrows, scroll or swipe to inspect one message at a time. All examples run locally, including in the offline edition.

Each case has an overview and five or six chapters, each with a different figure. The reader measures complete paragraphs and figures to fit the screen. The cover’s negative rectangle reappears on two photos, the skyline and, on hover, engineering diagrams and company marks. The Spellbook figures focus on the part of the interface described in each chapter. Click to enlarge a figure, then click again to zoom and drag to pan. In Spellbook, choose Full image for the original screenshot or Show detail to return to the close-up. The arrows by the caption cycle through the figures. Escape closes the viewer or returns to the previous level. A rectangular negative overlays the moving iris. The eye stays at a fixed scale while hard-edged strips reveal or remove the engraving. Click the pupil to invert the entire cover. In Travels, each photo either appears in square fragments or zooms in discrete steps. Reduced motion disables the eye movement, title transitions and photo effects.

After `npm ci`, double-click `Serve.command` on macOS to open the local [Next.js preview](http://127.0.0.1:3019/#home). The launcher reuses a running preview. To start it manually, run `npm run dev -- -H 127.0.0.1 -p 3019`. Run `npm run type-check` and `npm run build` to check the production build.

## Offline preview

Run `npm run gaze:pack` after making changes. Open `build/portfolio/gaze.html` in a browser, or double-click `Preview.command` on macOS. The preview embeds the artwork, photos, fonts and controller from the homepage and works without a local server.

## Editing

- Update the introduction, writing headlines, awards, experience and links in `src/gaze/content.ts`.
- Edit full case studies, examples and chapter links in `src/gaze/Study.tsx`.
- Edit Sibyl’s sample claims, messages and verdicts in `src/gaze/Investigation.tsx`. Playback controls live in `src/gaze/replay.ts`.
- Edit photo captions and the four sets in `src/gaze/photos.ts`.
- The artwork is in `public/gaze`. The eye aperture, employer marks and skyline are in `src/gaze/Sketch.tsx`. Interactive drawings live in `src/gaze/Diagram.tsx`.
- Match figures to chapters in `src/gaze/Artwork.tsx`. Keep the overview first, then one distinct figure per chapter. The offline build checks the count and rejects duplicate files. The SVGs illustrate the agent workflow, the lecture pipelines and the duplicate companies agent and merge. The WebP files in `public/gaze/figures` come from the existing Sibyl, UW Maps and Spellbook artwork and the [Rosetta Devpost gallery](https://devpost.com/software/rosetta-hq6aby).
- Navigation lives in `src/gaze/activate.ts`. Page transitions, case pagination and the image viewer live in `motion.ts`, `reader.ts` and `viewer.ts` in the same directory.
