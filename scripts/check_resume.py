"""Run from the repository root with pypdf installed."""
import json
from pathlib import Path
from pypdf import PdfReader

data = json.loads(Path('src/constants/portfolio.json').read_text(encoding='utf8'))
pdf = PdfReader('public' + data['resumeUrl'])
assert len(pdf.pages) == 1 and pdf.metadata.author == data['name']
text = ' '.join(pdf.pages[0].extract_text().split())
rows = json.loads(Path('src/constants/resumePage.json').read_text(encoding='utf8'))
for row in rows:
    assert ' '.join(row['text'].split()) in text, row
    assert 0 < row['top'] < 97
for item in [data['name'], data['phone'], data['email'], data['cgpa'], data['sgpa'],
             *[p['title'] for p in data['projects']], *[a[0] for a in data['achievements']]]:
    assert item in text, item
assert not pdf.pages[0].images
print('One page, no images, verified metadata and extracted text for', len(rows), 'lines.')
