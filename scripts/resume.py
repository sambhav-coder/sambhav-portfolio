"""Typeset the PDF and derive the website preview from the same positioned text."""
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from reportlab.lib.pagesizes import letter

from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'src/constants'
p = json.loads((DATA / 'portfolio.json').read_text(encoding='utf8'))
file = ROOT / 'public' / p['resumeUrl'].lstrip('/')
file.parent.mkdir(parents=True, exist_ok=True)
W, H = letter
M, L, R = 36, 46, W - 36
REG, BOLD, IT = 'Times-Roman', 'Times-Bold', 'Times-Italic'
BODY, LEAD = 11, 13.6
runs, rules = [], []
y = 0


def put(text, x, font=REG, size=BODY, href=None, label=None):
    width = stringWidth(text, font, size)
    assert M - .01 <= x and x + width <= R + .01, text
    if runs and runs[-1]['y'] == y:
        assert x >= runs[-1]['end'] - .01, text
    runs.append(dict(text=text, x=x, end=x + width, y=y, font=font,
                     size=size, href=href, label=label))
    return x + width


def right(text, font=REG, size=BODY):
    put(text, R - stringWidth(text, font, size), font, size)


def links(items, center=False):
    size = 10.6
    sep = '   |   '
    total = stringWidth(sep.join(item[0] for item in items), REG, size)
    x = (W - total) / 2 if center else R - total
    for i, (text, href, label) in enumerate(items):
        if i:
            x = put(sep, x, REG, size)
        x = put(text, x, REG, size, href, label)


def section(title):
    global y
    y += 15
    put(title.upper(), M, BOLD, 12.1)
    rules.append(y + 3.8)
    y += 18


def paragraph(text, bullet=False, prefix=None):
    global y
    x = L + 21 if bullet else L
    if bullet:
        put('–', L + 9)
    start = put(prefix, x, BOLD) + 4 if prefix else x
    # Wrap the first line around a bold label, then use the full body measure.
    words = text.split()
    while words:
        n = 1
        while n < len(words) and stringWidth(' '.join(words[:n+1]), REG, BODY) <= R-start:
            n += 1
        put(' '.join(words[:n]), start)
        words = words[n:]
        start = x
        y += LEAD


def project_links(item):
    name = item['name'] if 'name' in item else item['title']
    targets = []
    if item.get('repo'):
        targets.append(('GitHub', item['repo'], name + ' repository'))
    if item.get('url'):
        targets.append(('Website', item['url'], name + ' website'))
    social = item.get('linkedin') or next(
        (row['linkedin'] for row in p['leadership'] if row.get('url') == item.get('url')), None)
    if social:
        targets.append(('LinkedIn', social, name + ' on LinkedIn'))
    links(targets)


put(p['name'], (W-stringWidth(p['name'], REG, 29))/2, REG, 29)
y += 17
links([(p['phone'], 'tel:'+p['phone'].replace(' ', ''), 'Call Sambhav Yadav'),
       (p['email'], 'mailto:'+p['email'], 'Email Sambhav Yadav'),
       ('GitHub / '+p['github'].split('/')[-1], p['github'], 'Personal GitHub'),
       ('LinkedIn / Sambhav Yadav', p['linkedin'], 'Personal LinkedIn')], center=True)
y += 8

section('Professional summary')
paragraph(p['description'])

section('Education')
put(p['school']+', '+p['location'], L, BOLD, 11.6)
right(p['years']+' (expected)')
y += LEAD
put(p['degree'], L, IT)
right('Overall CGPA: '+p['cgpa'], IT)
y += LEAD
put('Affiliated with '+p['university'], L)
right('Previous semester SGPA: '+p['sgpa'], IT)
y += LEAD

section('Technical skills')
for label, value in p['skills']:
    paragraph(value, prefix=label+':')

section('Projects')
for i, item in enumerate(p['projects']):
    if i:
        y += 5
    x = put(item['title'], L, BOLD, 11.8)
    put(' — '+item['subtitle'], x, IT)
    project_links(item)
    y += LEAD
    paragraph(item['summary'], bullet=True)
    if item.get('repo'):
        action = item['contribution'].removeprefix('I ')
        paragraph(action[0].upper()+action[1:], bullet=True)

section('Leadership & responsibility')
for i, row in enumerate(p['leadership']):
    if i:
        y += 4
    put(row['role'], L, BOLD, 11.6)
    project_links(row)
    y += LEAD
    put(row['name'], L, IT)
    right('Current', IT)
    y += LEAD
    paragraph(row['detail'], bullet=True)

section('Hackathons & achievements')
for name, result in p['achievements']:
    title, _, year = name.rpartition(' ')
    dated = year.isdigit()
    x = put(title if dated else name, L, BOLD, 11.4)
    put(result, max(x+10, 216))
    if dated:
        right(year)
    y += LEAD

section('Certification')
cert = p['certification']
put(cert['title'], L, BOLD, 11.4)
right(cert['dates'])
y += LEAD
put(cert['issuer']+' — Certificate of Completion', L, IT)

# Center the complete block vertically, allowing for the name's cap height.
margin = (H-y-24)/2
assert margin >= 30, f'Content is too tall ({margin:.1f} pt margin)'
offset = margin+20
pdf = Canvas(str(file), pagesize=letter)
pdf.setTitle(p['name']+' | Software Development Resume')
pdf.setAuthor(p['name'])
pdf.setCreator(p['name']+' / ReportLab')
pdf.setSubject('Computer Science and Engineering | Mobile application development')
pdf.setLineWidth(.5)
for pos in rules:
    pdf.line(M, H-offset-pos, R, H-offset-pos)

overlay = []
for run in runs:
    text, font, size = run['text'], run['font'], run['size']
    x, end, baseline = run['x'], run['end'], offset+run['y']
    pdf.setFont(font, size)
    pdf.drawString(x, H-baseline, text)
    href = run['href']
    if href:
        pdf.line(x, H-baseline-1.5, end, H-baseline-1.5)
        pdf.linkURL(href, (x, H-baseline-3, end, H-baseline+size))
    box = dict(text=text, left=round(100*x/W,5), width=round(100*(end-x)/W,5),
               top=round(100*(baseline-.84*size)/H,5), size=round(100*size/W,5))
    if font == BOLD:
        box['bold'] = True
    if font == IT:
        box['italic'] = True
    if href:
        box.update(href=href, label=run['label'])
    overlay.append(box)
pdf.showPage()
pdf.save()
(DATA/'resumePage.json').write_text(json.dumps(overlay,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
with tempfile.TemporaryDirectory() as tmp:
    prefix = Path(tmp)/'page'
    subprocess.run(['pdftoppm','-singlefile','-r','200','-png',str(file),str(prefix)],check=True)
    with Image.open(prefix.with_suffix('.png')) as image:
        image.save(file.parent/'page.webp',lossless=True)
        image.thumbnail((900,1200))
        image.save(Path(tempfile.gettempdir())/'sy-review.png')
print(f'Balanced margins of approximately {margin:.1f} pt')
