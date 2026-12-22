# Arithmetic Tensor Geometry

A local React reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. This repository includes the books and their extracted text. Keep it private unless you have permission to redistribute them.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

The initial preview runs in a detached tmux session named `atg-preview`. To stop that session, run `tmux send-keys -t atg-preview C-c`. To start again, use `npm run dev` in this directory.

Run `npm run build` to create a static build in `dist/`. The PDF viewer is loaded on demand.

## Read and edit

- Search with Cmd+K or Ctrl+K. Search uses extracted text, so mathematical symbols and unusual typesetting may be imperfect.
- Turn pages with the arrow keys. Enter a printed page number, including Roman numerals, and press Return. Use the list icon to switch chapters or volumes.
- Reading position, bookmarks and theme are saved in this browser on this origin.
- Edit the home page in `src/App.jsx`, the interactive figure in `src/Figure.jsx`, the reader in `src/Reader.jsx`, and the dialogs in `src/Panel.jsx`. Styles are in `src/style.css`.

## Replace the edition

The books are local copies. Drive changes do not sync automatically. Replace the four files under `public/books/` with files of the same names. With Python and PyMuPDF installed, run `python3 scripts/index.py` to regenerate `src/books.json` and `public/search.json`. Alternatively run `uv run --with pymupdf scripts/index.py`. Reload the tab to clear cached search text.
