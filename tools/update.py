"""중섭 새 소식 확인 도구. 게임을 켜거나 화면을 찍지 않고 공개 자료만 읽는다.

python tools/update.py          # 사이트에 아직 없는 공지·픽업·이벤트·패키지를 보여준다 (파일은 바꾸지 않음)
python tools/update.py --sync   # 새 이벤트 공지 원문과 그림을 사이트 자료에 추가한다
python tools/update.py --translate 번역.json   # 번역을 넣고 한국 시간을 계산한다

번역.json 형식: {"공지번호": {"title": "제목", "header": "머리말", "blocks": {"문단 번호": "번역"},
                 "period": ["포스터 시작", "포스터 끝"]}}  (period는 그림에만 기간이 적힌 공지용, +08:00 시각)

읽는 곳
- 게임 안 공지: ak-webview.hypergryph.com (게임 공지 창과 같은 내용)
- 픽업·상점·이벤트 일정: 공개된 게임 데이터 (Kengxxiao/ArknightsGameData)
- 패키지 구성: 一图流 (backend.yituliu.cn)

계정, 로그인, 게임 프로그램은 건드리지 않는다. 번역과 가격은 자동으로 지어내지 않는다.
--sync 뒤 번역이 없는 공지는 tests/browser.py --static 이 알려 준다.
"""
import argparse
import concurrent.futures as futures
import hashlib
import json
import re
import struct
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTICE = ROOT / 'i/bulletin-official'
MANIFEST = ROOT / '.github/workflows/pages-assets.txt'
API = 'https://ak-webview.hypergryph.com/api/game/'
DATA = 'https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData/master/zh_CN/gamedata/excel/'
PACKS = 'https://backend.yituliu.cn/item/v5/store/pack'
IMAGE_HOST = 'https://web.hycdn.cn/announce/images/'
CN = timezone(timedelta(hours=8))
KST = timezone(timedelta(hours=9))
SOON = 45 * 86400


def fetch(url, tries=2):
    request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for left in range(tries - 1, -1, -1):
        try:
            with urllib.request.urlopen(request, timeout=25) as r:
                return r.read()
        except OSError:
            if not left:
                raise
            time.sleep(1)


def fetch_json(url):
    return json.loads(fetch(url))


def kst(seconds):
    return datetime.fromtimestamp(seconds, KST).strftime('%m/%d %H:%M')


class Blocks(HTMLParser):
    """공지 HTML을 사이트가 쓰는 문단·그림 목록으로 바꾼다."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks, self.tokens, self.style = [], None, []
        self.align = 'left'

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'p':
            self.flush()
            self.tokens = []
            self.align = 'right' if 'right' in (a.get('style') or '') else 'left'
        elif tag == 'img':
            keep = self.tokens
            if keep:
                self.flush()
            self.blocks.append({'type': 'image', 'url': a['src']})
            if keep is not None:
                self.tokens = []
        elif tag == 'br':
            self.add('\n', alone=True)
        elif tag in ('strong', 'b'):
            self.style.append((tag, 'bold', True))
        elif tag == 'a':
            self.style.append((tag, 'href', a.get('href') or ''))
        elif tag == 'span':
            red = re.search(r'color:\s*#c0392b', a.get('style') or '', re.I)
            self.style.append((tag, 'alert' if red else None, True))

    def handle_endtag(self, tag):
        if tag == 'p':
            self.flush()
            return
        for i in range(len(self.style) - 1, -1, -1):
            if self.style[i][0] == tag:
                del self.style[i]
                break

    def handle_data(self, data):
        if self.tokens is None and not data.strip():
            return
        self.add(data)

    def add(self, text, alone=False):
        if self.tokens is None:
            self.tokens, self.align = [], 'left'
        token = {'text': text}
        for _, key, value in self.style:
            if key and value:
                token[key] = value
        last = self.tokens[-1] if self.tokens else None
        if last and not alone and last['text'] != '\n' and {k: v for k, v in last.items() if k != 'text'} == {k: v for k, v in token.items() if k != 'text'}:
            last['text'] += text
        else:
            self.tokens.append(token)

    def flush(self):
        if self.tokens is not None:
            self.blocks.append({'type': 'paragraph', 'align': self.align, 'tokens': self.tokens})
        self.tokens = None


def to_blocks(html):
    p = Blocks()
    p.feed(html)
    p.close()
    p.flush()
    return p.blocks


def to_entry(d):
    return {
        'cid': d['cid'], 'title_cn': d['title'].replace('\\n', '\n'), 'header_cn': d.get('header') or '',
        'category': d['category'], 'displayType': d['displayType'], 'displayTime': d['displayTime'],
        'banner': d.get('bannerImageUrl') or None, 'blocks': to_blocks(d.get('content') or ''),
        'jump': d.get('jumpLink') or '',
    }


def image_size(raw):
    if raw[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', raw[16:24])
    if raw[:2] == b'\xff\xd8':
        i = 2
        while i + 9 < len(raw):
            if raw[i] != 0xFF:
                i += 1
                continue
            mark = raw[i + 1]
            if 0xC0 <= mark <= 0xCF and mark not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack('>HH', raw[i + 5:i + 9])
                return w, h
            i += 2 if mark == 0xFF or 0xD0 <= mark <= 0xD9 else 2 + struct.unpack('>H', raw[i + 2:i + 4])[0]
    raise SystemExit('PNG·JPG가 아닌 그림이라 멈췄습니다.')


def image_name(url):
    m = re.fullmatch(re.escape(IMAGE_HOST) + r'(\d{8})/([0-9a-f]{32})\.(jpg|jpeg|png)', url)
    if not m:
        raise SystemExit('알 수 없는 그림 주소라 멈췄습니다: ' + url)
    return f'images/{m[1]}-{m[2]}.{m[3]}'


def load():
    jobs = {
        'notices': API + 'bulletinList?target=Bilibili', 'gacha': DATA + 'gacha_table.json',
        'shop': DATA + 'shop_client_table.json', 'activity': DATA + 'activity_table.json', 'packs': PACKS,
    }
    got, failed = {}, {}
    with futures.ThreadPoolExecutor(5) as pool:
        waiting = {pool.submit(fetch_json, url): name for name, url in jobs.items()}
        for job in futures.as_completed(waiting):
            try:
                got[waiting[job]] = job.result()
            except (OSError, ValueError) as e:
                failed[waiting[job]] = str(e)
    return got, failed


def report(got, failed, saved, catalog):
    now = time.time()
    fresh = lambda a, b: a < now + SOON and now < b < now + 400 * 86400
    stamp = lambda s: int(datetime.fromisoformat(s).timestamp())
    # 신년 안내 목록은 '시작','끝' 순서로 적혀 있다.
    # 앞 일정의 종료 시각이 다음 일정의 시작과 같을 수 있어 시작 시각만 비교한다.
    starts = {stamp(s) for s in re.findall(r"start:Date\.parse\('([^']+)'\)", catalog)}
    starts |= {stamp(s) for s in re.findall(r"'(\d{4}-[^']+\+08:00)','\d{4}-[^']+\+08:00'", catalog)}
    listed = {(name, stamp(s)) for name, s in re.findall(r"\[\d+,'([^']+)',\d+,'\w+',Date\.parse\('[^']+'\),\{[^}]*\},Date\.parse\('([^']+)'\)\]", catalog)}
    listed |= {(name, stamp(s)) for name, s in re.findall(r"\{name:'([^']+)',price:\d+,start:Date\.parse\('([^']+)'\)", catalog)}
    missing = 0

    def section(title, rows):
        nonlocal missing
        missing += len(rows)
        print(f'\n[{title}] ' + ('새로 추가할 것 없음' if not rows else f'{len(rows)}건'))
        for row in rows:
            print('  - ' + row)

    new = []
    if 'notices' in got:
        known = {e['cid'] for e in saved['entries']}
        new = [e for e in got['notices']['data']['list'] if e['category'] == 1 and e['cid'] not in known]
        section('이벤트 공지', [f"{e['displayTime']} {e['cid']} " + e['title'].replace('\\n', ' ') for e in new])
    if 'gacha' in got:
        section('픽업', [f"{kst(p['openTime'])} ~ {kst(p['endTime'] + 1)} {p['gachaPoolName']} ({p['gachaPoolId']})"
                       for p in got['gacha']['gachaPoolClient']
                       if fresh(p['openTime'], p['endTime']) and p['gachaRuleType'] != 'BACKFLOW' and p['openTime'] not in starts])
    if 'activity' in got:
        section('이벤트 일정', [f"{kst(a['startTime'])} ~ {kst(a['endTime'] + 1)} {a['name']} ({a['id']})"
                          for a in got['activity']['basicInfo'].values()
                          if fresh(a['startTime'], a['endTime']) and a['startTime'] not in starts])
    offers = {}
    if 'shop' in got:
        for row in got['shop']['recommendList']:
            sale = (row.get('templateParam') or {}).get('normalGiftParam')
            if sale and fresh(sale['showStartTs'], sale['showEndTs']):
                offers[sale['giftPackageName'], sale['showStartTs']] = (sale['showEndTs'] + 1, sale['price'])
    if 'packs' in got:
        for p in got['packs']['data']:
            start, end = (p['start'] or 0) // 1000, (p['end'] or 0) // 1000
            if p['saleType'] == 'activity' and start and fresh(start, end):
                offers.setdefault((p['officialName'], start), (end, p['price']))
    if 'shop' in got or 'packs' in got:
        section('한정 패키지', [f'{kst(start)} ~ {kst(end)} {name} ¥{price:g}' for (name, start), (end, price) in sorted(offers.items(), key=lambda x: x[0][1])
                           if (name, start) not in listed])
    for name, why in failed.items():
        print(f'\n! {name} 자료를 읽지 못했습니다. 위 결과에 빠져 있습니다: {why}')
    print(f'\n확인할 것 {missing}건' + (f', 읽지 못한 자료 {len(failed)}개' if failed else ''))
    return new


def sync(new, saved):
    with futures.ThreadPoolExecutor(4) as pool:
        details = list(pool.map(lambda e: fetch_json(API + 'bulletin/' + e['cid'])['data'], new))
        entries = [to_entry(d) for d in details]
        urls = list(dict.fromkeys(u for e in entries for u in
                                  [e['banner'], *(b.get('url') for b in e['blocks'])] if u and u not in saved['images']))
        names = [image_name(u) for u in urls]
        files = list(pool.map(fetch, urls))
    sizes = [image_size(raw) for raw in files]
    for name, raw in zip(names, files):
        (NOTICE / name).write_bytes(raw)
    for url, name, (w, h) in zip(urls, names, sizes):
        saved['images'][url] = {'file': name, 'width': w, 'height': h}
    saved['entries'] = sorted(entries + saved['entries'], key=lambda e: e['displayTime'], reverse=True)
    saved['fetchedAt'] = datetime.now(timezone.utc).isoformat()
    (NOTICE / 'official-bulletin.json').write_text(json.dumps(saved, ensure_ascii=False, separators=(',', ':')), 'utf-8', newline='')
    add_assets('i/bulletin-official/' + n for n in names)
    print(f'\n공지 {len(entries)}건, 그림 {len(files)}장을 추가했습니다. 이제 번역이 필요합니다: ' + ', '.join(e['cid'] for e in entries))


def add_assets(names):
    """배포 목록에 새 파일을 이름순으로 넣는다."""
    raw = MANIFEST.read_bytes().decode('utf-8')
    eol = '\r\n' if '\r\n' in raw else '\n'
    lines = raw.splitlines()
    for name in names:
        if name in lines:
            continue
        folder = name.rsplit('/', 1)[0] + '/'
        near = [i for i, n in enumerate(lines) if n.startswith(folder) and n < name]
        lines.insert(near[-1] + 1 if near else len(lines), name)
    MANIFEST.write_bytes((eol.join(lines) + eol).encode('utf-8'))


def marked(block):
    """원문 문단을 번역 자료의 표시 규칙(**굵게**, {R}빨강{/R}, {L}링크{/L}, <BR>)으로 적는다."""
    out = ''
    for t in block['tokens']:
        text = '<BR>' if t['text'] == '\n' else t['text']
        if text != '<BR>':
            text = '{L}' + text + '{/L}' if t.get('href') else text
            text = '{R}' + text + '{/R}' if t.get('alert') else text
            text = '**' + text + '**' if t.get('bold') else text
        out += text
    return out


def to_kst(text, year):
    """'01월 05일 12:00 - 13:00' 같은 중국 시각을 한 시간 뒤 한국 시각으로 바꾼다. 날짜만 있으면 그대로 둔다."""
    day = None

    def shift(m):
        nonlocal day
        if m['month']:
            day = (int(m['year'] or year), int(m['month']), int(m['day']))
        if not day:
            return m[0]
        at = datetime(*day, int(m['hour']) % 24, int(m['minute'])) + timedelta(hours=1)
        if not m['month']:
            if at.day != day[2]:
                raise SystemExit('날짜가 바뀌는 시각이라 직접 확인이 필요합니다: ' + text)
            return at.strftime('%H:%M')
        width = lambda value, old: f'{value:0{len(old)}d}'
        head = f"{at.year}년{m['gap']}" if m['year'] else ''
        return f"{head}{width(at.month, m['month'])}월{m['g1']}{width(at.day, m['day'])}일{m['g2']}{at:%H:%M}"
    return re.sub(r'(?:(?:(?P<year>\d{4})년(?P<gap>\s*))?(?P<month>\d{1,2})월(?P<g1>\s*)(?P<day>\d{1,2})일(?P<g2>\s*))?'
                  r'(?<!\d)(?P<hour>\d{1,2}):(?P<minute>\d\d)(?!\d)', shift, text)


def translate(path, saved):
    target = NOTICE / 'translations-ko.json'
    done = json.loads(target.read_text('utf-8'))
    entries = {e['cid']: e for e in saved['entries']}
    for cid, ko in json.loads(Path(path).read_text('utf-8')).items():
        e = entries[cid]
        year = int(e['displayTime'][:4])
        texts, blocks = dict(ko.get('blocks', {})), []
        for i, b in enumerate(e['blocks']):
            if b['type'] == 'image':
                blocks.append({'type': 'image', 'url': b['url']})
                continue
            source, text = marked(b), texts.pop(str(i), '')
            if bool(source.strip()) != bool(text.strip()):
                raise SystemExit(f'{cid} 공지 {i}번 문단의 번역이 빠졌거나 남습니다: {source or text}')
            row = {'type': 'paragraph', 'source': source, 'ko': text, 'align': b['align'],
                   'links': [t['href'] for t in b['tokens'] if t.get('href')]}
            if text:
                row['translationBasis'] = 'cn_translation'
                local = to_kst(text, year)
                if local != text:
                    row['ko_kst'] = local
            blocks.append(row)
        if texts:
            raise SystemExit(f'{cid} 공지에 없는 문단 번호입니다: ' + ', '.join(texts))
        row = {'title_ko': ko['title'], 'header_ko': ko.get('header', ''), 'title_source': e['title_cn'].replace('\n', '\\n'),
               'header_source': e['header_cn'], 'displayType': e['displayType'], 'category': e['category'],
               'displayTime': e['displayTime'], 'blocks': blocks, 'titleTranslationBasis': 'cn_translation', 'kstVerified': True}
        if ko.get('period'):
            file = saved['images'][e['banner']]['file']
            cn = [datetime.fromisoformat(t) for t in ko['period']]
            row['posterPeriodKst'] = {
                'sourceImage': e['banner'], 'sourceImageFile': file,
                'sourceImageSha256': hashlib.sha256((NOTICE / file).read_bytes()).hexdigest(),
                'cn': [t.isoformat() for t in cn], 'kst': [t.astimezone(KST).isoformat() for t in cn],
                'label_ko': ' ~ '.join(t.astimezone(KST).strftime('%Y.%m.%d %H:%M') for t in cn)}
        done['entries'][cid] = row
    every = [b for e in done['entries'].values() for b in e['blocks']]
    done['validation'].update(entries=len(done['entries']), articleCount=sum(e['displayType'] == 1 for e in done['entries'].values()),
                              totalBlocks=len(every), nonEmptyTranslatedParagraphs=sum(bool(b.get('ko')) for b in every),
                              inlineImages=sum(b['type'] == 'image' for b in every))
    eol = '\r\n' if b'\r\n' in target.read_bytes() else '\n'
    target.write_bytes((json.dumps(done, ensure_ascii=False, indent=2) + '\n').replace('\n', eol).encode('utf-8'))
    print('번역을 반영했습니다.')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('--sync', action='store_true', help='새 이벤트 공지 원문과 그림을 추가')
    args.add_argument('--translate', metavar='파일', help='번역을 반영')
    opt = args.parse_args()
    saved = json.loads((NOTICE / 'official-bulletin.json').read_text('utf-8'))
    if opt.translate:
        return translate(opt.translate, saved)
    got, failed = load()
    new = report(got, failed, saved, (ROOT / 'catalog.js').read_text('utf-8'))
    if opt.sync:
        if 'notices' in failed:
            raise SystemExit('공지를 읽지 못해 추가하지 않았습니다.')
        if new:
            sync(new, saved)


if __name__ == '__main__':
    main()
