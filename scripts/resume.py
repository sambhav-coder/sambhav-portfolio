"""Run with Python, ReportLab, Pillow and Poppler on PATH."""
import json, subprocess
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from PIL import Image

root = Path(__file__).resolve().parents[1]
p = json.loads((root/'src/constants/portfolio.json').read_text(encoding='utf8'))
file = root/'public'/p['resumeUrl'].lstrip('/')
file.parent.mkdir(parents=True, exist_ok=True)
w,h = A4
pdf = Canvas(str(file),pagesize=A4)
pdf.setTitle(p['name']+' | Resume')
pdf.setAuthor(p['name'])
pdf.setCreator(p['name'] + ' / ReportLab')
pdf.setSubject('Computer Science and Engineering | Education, projects and leadership')
runs=[]
y = h-48
def line(text,bold=False,size=11.2,link=None,gap=0):
    global y
    font='Helvetica-Bold' if bold else 'Helvetica'
    pdf.setFont(font,size)
    for row in simpleSplit(text,font,size,w-86):
        runs.append(dict(text=row,top=round(100*(h-y-size*.85)/h,4),size=round(100*size/w,4),bold=bold))
        pdf.drawString(43,y,row)
        if link:
            pdf.linkURL(link,(43,y-2,43+pdf.stringWidth(row,font,size),y+size),relative=0)
        y-=size+5
    y-=gap
def section(title):
    global y
    y-=14
    line(title.upper(),True,12,gap=5)
def web(url):
    return url.removeprefix('https://')
line(p['name'],True,23,gap=2)
line(p['phone']+'   |   '+p['email'])
line(web(p['github']),link=p['github'])
line(web(p['linkedin']),link=p['linkedin'])
section('Professional summary')
line(p['description'])
section('Education')
line(p['degree'],True)
line(p['school']+'  |  '+p['years'].replace('–',' - Expected '))
line('Affiliated with '+p['university'])
line('Overall CGPA: '+p['cgpa']+'   |   Previous semester SGPA: '+p['sgpa'])
section('Technical skills')
for label,value in p['skills']: line(label+': '+value)
line(p['course'])
section('Projects')
for item in p['projects'][:2]:
    line(item['title']+'  |  '+web(item['repo']),True,11,item['repo'])
    line(item['summary']+' '+item['contribution'].replace('I worked','Worked').replace('I contributed','Contributed'),gap=5)
section('Leadership')
for item in p['leadership']:
    line(item['role']+'  |  '+item['name'],True,11,item.get('url',item['linkedin']))
    line(item['detail']+('  '+web(item['url']) if 'url' in item else ''),gap=4)
section('Achievements')
for name,result in p['achievements']: line(name+'  |  '+result)
assert y>24, 'Content exceeds the page'
pdf.showPage()
pdf.save()
(root/'src/constants/resumePage.json').write_text(json.dumps(runs,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
prefix=file.with_suffix('')
subprocess.run(['pdftoppm','-singlefile','-scale-to','2100','-png',str(file),str(prefix)],check=True)
image=Image.open(prefix.with_suffix('.png'))
image.save(file.parent/'page.webp',lossless=True)
image.thumbnail((520,740))
image.save(Path(__import__('tempfile').gettempdir())/'sy-review.png')
prefix.with_suffix('.png').unlink()
print('Bottom margin',round(y),'pt')
