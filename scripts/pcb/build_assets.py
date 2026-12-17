"""Build derived PCB Design Hub assets from the original engineering files.

Inputs (never modified):
  pcb/sheets/<id>-0.pdf  KiCad schematic PDFs (Eeschema export)
  pcb/sheets/<id>-1.pdf  Layout / blueprint PDFs
  pcb/kits/*.zip         KiCad packages for the four advanced boards

Outputs:
  pcb/vector/<id>-<sheet>-<page>.svg  vector page converted 1:1 from the PDF
  pcb/vector/<id>.json                page sizes and every text word with its
                                      exact PDF-space bounding box, used for
                                      search and component / net highlighting
  pcb/app/validation.json             ERC / DRC summaries parsed from KiCad
                                      reports inside the kits

Run from the repository root:  python scripts/pcb/build_assets.py
Requires PyMuPDF (pip install pymupdf).
"""
import glob, json, os, re, zipfile
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHEETS = os.path.join(ROOT, 'pcb', 'sheets')
OUT = os.path.join(ROOT, 'pcb', 'vector')
os.makedirs(OUT, exist_ok=True)

INVISIBLE_TEXT = re.compile(r'<text fill-opacity="0"[^>]*>.*?</text>\n?', re.S)
NUM = re.compile(r'(\d+\.\d{3})\d+')


def page_svg(page):
    svg = page.get_svg_image(text_as_path=False)
    svg = INVISIBLE_TEXT.sub('', svg)          # the searchable text layer is exported to JSON instead
    svg = NUM.sub(r'\1', svg)                   # 0.001 PDF unit precision is far below line width
    svg = svg.replace(' xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"', '')
    return svg


index_total = 0
for board in sorted({int(os.path.basename(f).split('-')[0]) for f in glob.glob(os.path.join(SHEETS, '*.pdf'))}):
    meta = {'id': board, 'sheets': {}}
    for sheet in (0, 1):
        pdf = os.path.join(SHEETS, f'{board}-{sheet}.pdf')
        doc = pymupdf.open(pdf)
        pages = []
        for n, page in enumerate(doc):
            with open(os.path.join(OUT, f'{board}-{sheet}-{n}.svg'), 'w', encoding='utf-8') as fh:
                fh.write(page_svg(page))
            words = [[w[4], round(w[0], 2), round(w[1], 2), round(w[2], 2), round(w[3], 2)]
                     for w in page.get_text('words')]
            pages.append({'w': round(page.rect.width, 2), 'h': round(page.rect.height, 2), 'words': words})
            index_total += 1
        meta['sheets'][sheet] = {'creator': doc.metadata.get('creator') or '', 'pages': pages}
    with open(os.path.join(OUT, f'{board}.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, separators=(',', ':'), ensure_ascii=False)

validation = {}
for kit in sorted(glob.glob(os.path.join(ROOT, 'pcb', 'kits', '*.zip'))):
    slug = os.path.basename(kit)[:-4]
    with zipfile.ZipFile(kit) as z:
        names = z.namelist()
        read = lambda suffix: next((z.read(n).decode('utf-8', 'replace') for n in names if n.endswith(suffix)), '')
        erc, drc = read('/erc.txt'), read('/full-drc.txt') or read('/drc.txt')
        m = re.search(r'Errors (\d+)\s+Warnings (\d+)', erc)
        d = {k: int(v) for v, k in re.findall(r'Found (\d+) (DRC violations|unconnected pads|Footprint errors)', drc)}
        ignored = lambda txt: [l.strip(' -') for l in txt.split('Ignored checks')[-1].splitlines() if l.strip().startswith('-')]
        tool = re.search(r'<tool>([^<]+)</tool>', read('/connectivity.xml'))
        validation[slug] = {
            'tool': tool.group(1) if tool else 'KiCad',
            'erc': {'errors': int(m.group(1)), 'warnings': int(m.group(2)), 'ignored': ignored(erc)} if m else None,
            'drc': {'violations': d.get('DRC violations'), 'unconnected': d.get('unconnected pads'),
                    'footprint_errors': d.get('Footprint errors'), 'ignored': ignored(drc)},
            'files': [n.split('/')[-1] for n in names if not n.endswith('/')],
            'note': 'Rule checks from the bundled KiCad reports. Prototype fabrication and powered bench testing are pending.',
        }
with open(os.path.join(ROOT, 'pcb', 'app', 'validation.json'), 'w', encoding='utf-8') as fh:
    json.dump(validation, fh, indent=1, ensure_ascii=False)

print(f'{index_total} vector pages, {len(validation)} validation summaries')
