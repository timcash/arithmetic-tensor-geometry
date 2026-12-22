"""Rebuild navigation and the local text index after replacing the books. Requires PyMuPDF."""
from pathlib import Path
import json
import re
import pymupdf

root = Path(__file__).resolve().parents[1]
books, pages = [], []
for roman, title in [('I', 'Multilinear algebra and Diophantine approximation'), ('II', 'The modular plane')]:
    base = f'/books/Arithmetic-Tensor-Geometry-{roman}'
    pdf = pymupdf.open(root / ('public' + base + '.pdf'))
    toc = []
    for level, heading, page in pdf.get_toc():
        toc.append(dict(level=level, title=heading, page=page))
    labels = [page.get_label() or str(page.number + 1) for page in pdf]
    books.append(dict(roman=roman, title=title, base=base, toc=toc, labels=labels))
    def clean(s):
        return re.sub(r'\s+', ' ', re.sub(r'(?<=\w)-\n(?=\w)', '', s)).strip()
    pages.append([clean(page.get_text()) for page in pdf])

(root/'src/books.json').write_text(json.dumps(books, indent=2, ensure_ascii=False))
(root/'public/search.json').write_text(json.dumps(pages, ensure_ascii=False))
