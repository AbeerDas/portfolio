# Abeer Das · Motion studies

The portfolio concepts live in `public/studies`. The original Next.js home page and case study routes stay available.

## Preview the collection

- Run `npm run studies:check` to rebuild and check all the HTML files. The preview scripts use Node's built-in modules.
- Open `build/portfolio/concepts.html` in a browser to start with Gaze. All 16 designs, images and fonts are embedded in this one file. External links still require a connection.
- Click the bottom-right button to change designs at the same chapter. Shift-click to go back. The `[` and `]` keys also work.
- Press Escape to close details or see the full collection. Use the stars to shortlist designs. Open `build/portfolio/portfolio.html` to start in that collection.
- Scroll, swipe, or use the arrow keys to move through chapters. The scenes respect the reduced motion setting.

## Work on the source

Run `npm run studies` to serve the source previews at `http://127.0.0.1:3197/studies/concepts.html`. The Next.js dev server also serves the same path. The server version loads local assets separately.

Edit chapter text and gallery order in `content.js`, case studies and experience in `details.js`, and design names in `editions.js`. Each drawing and animation is in its own file under `scenes`. The shared scroll and keyboard controls live in `frame.js`.

Run `npm run studies:pack` to regenerate the entry points and portable files. The files in `build` are generated locally and excluded from Git.
