# Arithmetic Tensor Geometry

Interactive 3D concept slides and a local reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. The reader includes a searchable text index, chapter navigation, bookmarks, and a rotatable wireframe trefoil.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

Press Ctrl+C in the terminal to stop the development server. Run `npm run dev` to start it again.

Run `npm test` to check section coverage, formulas, scene anchors and SQLite persistence. Run `npm run build` and then `npm run preview` for a local production preview with the same database. A static copy of `dist/` alone cannot save flags.

## Concept slides

The 133 slides introduce selected ideas from all 119 numbered sections. Scenes use illustrative examples and recurring models for related concepts. The book icon opens the source section for precise statements and proofs.

- Space or → advances. Shift+Space or ← goes back. After the last slide, the deck loops.
- Drag the model to turn it. Double-click to reset the view. Use the top-right controls to pause or enter full screen.
- Press / or click Split concept to request smaller steps. This saves a flag and leaves the current slide in place. Click Flagged to undo.
- Click the chapter name or progress indicator to search concepts and filter for flagged slides. The ATG logo opens the library. The Slides link returns to your last concept.

The local server stores one record per flagged concept in `.data/concepts.sqlite`. Flags are shared by tabs using this server and excluded from Git. Read them at `GET /api/splits`. Use `PUT /api/splits/<id>` to flag a slide or `DELETE /api/splits/<id>` to undo.

To subdivide a concept, edit `src/slides/lessons.js`. Keep the original ID for the first part, assign unique IDs to new parts, and clear the flag after review. Each line has a section number, scene name, title, caption and three formula/label pairs. The geometry in `src/slides/geometry.js` supplies the corresponding 3D anchor points. The renderer in `src/slides/paint.js` uses Three.js transforms and a canvas with orthographic projection.

## Read and edit

- Search with Cmd+K or Ctrl+K. Search uses extracted text, so mathematical symbols and unusual typesetting may be imperfect.
- Turn pages with the arrow keys. Enter a printed page number, including Roman numerals, and press Return. Use the list icon to switch chapters or volumes.
- Reading position, bookmarks and theme are saved in this browser on this origin.
- Edit the home page in `src/App.jsx`, the interactive figure in `src/Figure.jsx`, the reader in `src/Reader.jsx`, and the dialogs in `src/Panel.jsx`. Styles are in `src/style.css`.

## Replace the edition

The books are local copies. Drive changes do not sync automatically. Replace the four files under `public/books/` with files of the same names. With Python and PyMuPDF installed, run `python3 scripts/index.py` to regenerate `src/books.json` and `public/search.json`. Alternatively run `uv run --with pymupdf scripts/index.py`. Reload the tab to clear cached search text.
