"""Check the downloadable resume and its selectable browser overlay together."""
from collections import Counter
import json
from pathlib import Path

from pypdf import PdfReader


def normalize(value):
    return ' '.join(value.split())


data = json.loads(Path('src/constants/portfolio.json').read_text(encoding='utf8'))
rows = json.loads(Path('src/constants/resumePage.json').read_text(encoding='utf8'))
pdf = PdfReader('public' + data['resumeUrl'])
assert len(pdf.pages) == 1 and pdf.metadata.author == data['name']
page = pdf.pages[0]
assert not page.images
text = normalize(page.extract_text())
assert text == normalize(' '.join(row['text'] for row in rows))
for key in ('name', 'phone', 'email', 'description', 'school', 'university',
            'degree', 'years', 'cgpa', 'sgpa'):
    assert data[key] in text, key
for value in data['certification'].values():
    assert value in text, value
for label, value in data['skills']:
    assert value in text, label
for title, result in data['achievements']:
    # Years sit at the right margin after the result.
    name, _, year = title.rpartition(' ')
    assert (name if year.isdigit() else title) in text and result in text
    if year.isdigit():
        assert result + ' ' + year in text
assert 'Manav' not in text

expected = ['tel:' + data['phone'].replace(' ', ''), 'mailto:' + data['email'],
            data['github'], data['linkedin']]
for project in data['projects']:
    assert project['title'] in text
    expected.append(project['url'])
    expected.append(project.get('repo') or next(
        role['linkedin'] for role in data['leadership'] if role['name'] == project['title']))
for role in data['leadership']:
    assert role['role'] in text and role['name'] in text
    expected.append(role['linkedin'])
    if 'url' in role:
        expected.append(role['url'])

links = []
for ref in page['/Annots']:
    link = ref.get_object()
    links.append(link['/A']['/URI'])
    x, y, right, top = link['/Rect']
    assert 0 <= x < right <= page.mediabox.width
    assert 0 <= y < top <= page.mediabox.height
assert Counter(links) == Counter(expected)
assert Counter(row['href'] for row in rows if 'href' in row) == Counter(expected)
for i, row in enumerate(rows):
    left, top = row['left'], row['top']
    right = left + row['width']
    bottom = top + row['size'] * float(page.mediabox.width / page.mediabox.height)
    assert 0 <= left < right <= 100 and 0 <= top < bottom <= 100
    for other in rows[:i]:
        if abs(top - other['top']) < 0.2:
            assert (right <= other['left'] + 0.001 or
                    other['left'] + other['width'] <= left + 0.001), row
print(f'One selectable page, {len(rows)} text runs and {len(links)} verified links.')
