# Abeer Das · Motion studies

The portfolio concepts live in `public/studies`. The original Next.js home page and case study routes stay available.

## Preview the collection

- Run `npm run studies:check` to rebuild and check all the HTML files. The preview scripts use Node's built-in modules.
- Open `build/portfolio/portfolio.html` in a browser. Each HTML file in that directory embeds the images, fonts, and code for the full collection, so a single file works offline. External links still require a connection.
- Use the stars to shortlist designs. Press `[` and `]` to compare the same chapter across designs. Press Escape to close details or return to the collection.
- Scroll, swipe, or use the arrow keys to move through chapters. The scenes respect the reduced motion setting.

## Work on the source

Run `npm run studies` to serve the source previews at `http://127.0.0.1:3197/studies/index.html`. The Next.js dev server also serves the same path. The server version loads local assets separately.

Edit chapter text and gallery order in `content.js`, case studies and experience in `details.js`, and design names in `editions.js`. Each drawing and animation is in its own file under `scenes`. The shared scroll and keyboard controls live in `frame.js`.

Run `npm run studies:pack` to regenerate the entry points and portable files. The files in `build` are generated locally and excluded from Git.
