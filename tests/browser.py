"""Rhodes release regression tests.

python tests/browser.py --static   # no Playwright/browser/network needed
python tests/browser.py --stamp    # refresh root CSS and JS fingerprint URLs only
python tests/browser.py            # full Chromium suite on a machine with Playwright
--root PATH can point at the staged GitHub Pages artifact. Serve only that root under /ark/.
"""
import argparse
import base64
import hashlib
import json
import mimetypes
import re
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from time import monotonic
from urllib.parse import unquote, urlsplit

args = argparse.ArgumentParser(description=__doc__)
mode = args.add_mutually_exclusive_group()
mode.add_argument('--stamp', action='store_true')
mode.add_argument('--static', action='store_true')
args.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
opt = args.parse_args()
root = opt.root.resolve()
index = root / 'index.html'
url = 'https://ark.test/ark/'
MOTION_KEYS = {'moon','logos-new','amiya-guard','amiya-guard-alt','rosmontis','amiya-medic'}
RATES = {'KRW':1400, 'CNY':7, 'HKD':8, 'TWD':35}


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.local = set()
        self.code = set()
        self.csp = ''

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta' and a.get('http-equiv', '').lower() == 'content-security-policy':
            self.csp = a['content']
        attr = 'href' if tag == 'link' else 'src'
        if attr not in a or not a[attr] or urlsplit(a[attr]).scheme:
            return
        u = urlsplit(a[attr])
        part = PurePosixPath(u.path)
        assert not u.netloc and not part.is_absolute() and '..' not in part.parts, a[attr]
        self.local.add(u.path)
        if tag == 'script' or (tag == 'link' and a.get('rel') == 'stylesheet'):
            self.code.add(u.path)


def preflight():
    raw = index.read_bytes()
    p = Assets()
    p.feed(raw.decode('utf-8'))
    assert p.code and {'app.js','style.css','scene-ui.js','bulletin-official.js'} <= p.code
    for name in p.local:
        assert (root / name).is_file(), name
    # Hash bytes as served (including line endings). Do not reserialize the HTML;
    # changing the unchanged inline script can break its CSP hash.
    stamped = raw
    for name in sorted(p.code):
        digest = hashlib.sha256((root / name).read_bytes()).hexdigest()[:12].encode()
        path = name.encode()
        pattern = rb'((?:href|src)=")' + re.escape(path) + rb'(?:\?v=[a-fA-F0-9]+)?(")'
        stamped, n = re.subn(pattern, lambda m:m[1]+path+b'?v='+digest+m[2], stamped)
        assert n == 1, ('missing/ambiguous asset reference', name, n)
    if opt.stamp and stamped != raw:
        index.write_bytes(stamped)
    assert opt.stamp or stamped == raw, 'Run python tests/browser.py --stamp before staging.'
    script = re.findall(rb'<script\s*>(.*?)</script>', raw, flags=re.DOTALL|re.I)
    for block in script:
        # An HTML parser normalizes CRLF/CR when constructing script text for CSP.
        b = block.replace(b'\r\n', b'\n').replace(b'\r', b'\n')
        assert ('sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode()) in p.csp
    for path in p.code:
        if not path.endswith('.css'):
            continue
        css = (root / path).read_text('utf-8')
        for match in re.finditer(r"""url\(\s*['"]?([^'")]+)['"]?\s*\)""", css):
            href = match[1].strip()
            if href.startswith(('data:', '#', 'var(')):
                continue
            u = urlsplit(href)
            assert not u.scheme and not u.netloc and not u.path.startswith('/'), (path,href)
            assert (root / path).parent.joinpath(unquote(u.path)).is_file(), (path,href)
    bulletin = json.loads((root/'i/bulletin-official/official-bulletin.json').read_text('utf8'))
    tr = json.loads((root/'i/bulletin-official/translations-ko.json').read_text('utf8'))
    assert tr['displayTimeZone']=='Asia/Seoul'
    for row in bulletin['entries']:
        ko = tr['entries'][row['cid']]
        assert [b['type'] for b in row['blocks']] == [b['type'] for b in ko['blocks']], row['cid']
    for remote, entry in bulletin['images'].items():
        f = PurePosixPath(entry['file'])
        assert not f.is_absolute() and '..' not in f.parts and (root/'i/bulletin-official'/f).is_file(), remote
    approved = {'i/motion/'+prefix+'-'+k+'.webm' for prefix in ('full','adjust') for k in MOTION_KEYS}
    approved |= {'i/private-posters/'+prefix+'-'+k+'.webp' for prefix in ('wide','adjust') for k in MOTION_KEYS}
    actual = {f.relative_to(root).as_posix() for sub in ('i/motion','i/private-posters') for f in (root/sub).rglob('*') if f.is_file()}
    assert actual==approved, ('release previews differ',sorted(approved-actual),sorted(actual-approved))
    if shutil.which('ffprobe'):
        for name in sorted(f for f in approved if f.endswith('.webm')):
            streams = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
                'stream=codec_name,codec_type,width,height:stream_tags=alpha_mode','-of','json',str(root/name)]))['streams']
            assert len(streams)==1, (name,streams)
            stream = streams[0]
            expected_size = (2080,1664) if name.startswith('i/motion/adjust-') else (1024,1024)
            alpha = {k.lower():v for k,v in stream.get('tags',{}).items()}
            assert (stream['codec_name'],stream['codec_type'])==('vp9','video'), (name,stream)
            assert (stream['width'],stream['height'])==expected_size and alpha.get('alpha_mode')=='1', (name,stream)
    manifest = root/'.github/workflows/pages-assets.txt'
    if manifest.exists():
        names = manifest.read_text('utf8').splitlines()
        assert len(set(names)) == len(names)
        for n in names:
            f = root/n
            assert n and not PurePosixPath(n).is_absolute() and '..' not in PurePosixPath(n).parts and f.is_file(), n
        assert p.local.union({'index.html'}, approved) <= set(names)
        assert not any(n.lower().endswith(('.skel','.atlas','.moc3','.mp3','.wav','.ogg')) for n in names)
    print(f'Static checks passed: {len(p.code)} CSS/JS versions; CSP, relative files, {len(bulletin["entries"])} notice translations.')


def run_browser():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        errors, missing = [], []
        online = False

        def serve(route):
            parsed = urlsplit(route.request.url)
            if parsed.scheme == 'https' and parsed.netloc == 'ark.test':
                name = unquote(parsed.path)
                if not name.startswith('/ark/'):
                    missing.append(name)
                    route.fulfill(status=404, body='Not found')
                    return
                rel = name[len('/ark/'):] or 'index.html'
                path = (root/rel).resolve()
                if (root not in path.parents or not path.is_file() or
                    (rel not in {'index.html','.nojekyll'} and not rel.startswith(('i/','vendor/')) and
                     ('/' in rel or path.suffix not in {'.js','.css'}))):
                    missing.append(rel); route.fulfill(status=404, body='Not found'); return
                kind = {'.js':'text/javascript','.json':'application/json','.webm':'video/webm',
                        '.woff2':'font/woff2'}.get(path.suffix, mimetypes.guess_type(path.name)[0] or 'application/octet-stream')
                if kind=='video/webm' and 'range' in route.request.headers:
                    start,end=route.request.headers['range'].removeprefix('bytes=').split('-')
                    size=path.stat().st_size
                    first,last=int(start),min(int(end),size-1) if end else size-1
                    route.fulfill(status=206,body=path.read_bytes()[first:last+1],content_type=kind,
                                  headers={'Accept-Ranges':'bytes','Content-Range':f'bytes {first}-{last}/{size}'})
                else:
                    route.fulfill(path=path, content_type=kind)
            elif online and parsed.netloc == 'open.er-api.com':
                route.fulfill(json={'rates':RATES}, headers={'Access-Control-Allow-Origin':'*'})
            else:
                route.abort()

        context = browser.new_context(viewport={'width':1920,'height':960}, timezone_id='America/Los_Angeles',
                                      color_scheme='light', reduced_motion='reduce', service_workers='block')
        context.route('**/*', serve)
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(5000)
        page.clock.set_fixed_time('2026-12-24T09:00:00Z')
        page.goto(url+'#o')
        js = page.evaluate
        click = lambda sel: page.locator(sel).first.click()
        # Do not use eval-dependent wait_for_function polling through the site's CSP.
        def wait(expr, timeout=5):
            end = monotonic()+timeout
            while not js(expr):
                if monotonic() >= end:
                    raise AssertionError(expr)
                page.wait_for_timeout(40)

        def tab(key):
            box = page.locator('[data-j="'+key+'"]')
            if not box.count() or not box.first.is_visible():
                click('#packages')
            click('[data-j="'+key+'"]')
            assert page.url.endswith('#'+key) and js("document.querySelector('#list').dataset.renderedTab")==key

        wait('PKREADY && rateFailed')
        assert js("document.documentElement.classList.contains('rhodes') && !st.rate")
        assert page.locator('#jn button:visible').all_text_contents()==['오리지늄','패키지','판매 기록','환산표']
        assert page.locator('.og tr[data-stone]').count()==6 and '55.5' in page.inner_text('.og')
        click('[data-ck=o6]')
        assert '¥6' in page.inner_text('#cartb')
        online = True
        click('#rateRetry')
        wait('!!st.rate && !rateFailed')
        assert '1,120원' in page.inner_text('#cartb')
        assert js("md(new Date('2026-12-31T15:00:00Z'))")== '1/1'
        assert js("md(new Date('2026-12-31T14:59:59Z'))")== '12/31'
        # Real catalog entries: compare either side of an exclusive sale end with
        # its next, same-named, non-overlapping run. Never mutate persisted state.
        assert js("""() => {
          const orig=BASEP, clock=Date.now, s=NEWYEAR_PACK_ROWS[0], e=s[4], id=98561234;
          try {
            BASEP=orig.concat([[id,s[1],s[2],s[3],e+86400000,s[5],e]]);
            Date.now=()=>e-1;const before=packs().filter(p=>p.name===s[1]).map(p=>p.id);
            Date.now=()=>e;const after=packs().filter(p=>p.name===s[1]).map(p=>p.id);
            return before.length===1 && before[0]==='y'+s[0] && after.length===1 && after[0]==='y'+id;
          } finally {Date.now=clock;BASEP=orig;}
        }""")
        assert js("""() => {
          const orig=BASEP, clock=Date.now, d=SNAP.find(p=>p[1]==='月夜梦城资金箱');
          const start=Date.parse('2027-01-05T05:00:00+09:00'), end=start+7*86400000;
          try {
            const row=[d[0],d[1],d[2],d[3],end,d[5],start];BASEP=orig.concat([row]);
            Date.now=()=>start;const on=packs().filter(p=>p.name===d[1]);
            Date.now=()=>end;const off=packs().filter(p=>p.name===d[1]);
            const hist=saleRecords(BASEP,end).filter(p=>p.name===d[1]).map(p=>p.day);
            return on.length===1 && on[0].end===end && !off.length &&
              hist.includes('2026-12-02') && hist.includes('2027-01-05');
          } finally {BASEP=orig;Date.now=clock;}
        }""")
        assert js("med(['35',37,null,false,-1,Infinity,''])")==36
        click('[data-c=cny]')
        assert js("!ali3(200) && ali3(201) && Math.round(cost(201))===41406")
        click('[data-c=twd]')
        assert '184.44원' in page.inner_text('#cur .on') and js('paypalDifference(30)===56')
        click('#pay'); click('[data-kind=m]')
        for invalid in ['2..35','-1','20.1','']:
            page.fill('#pfee',invalid)
            assert page.is_disabled('#pok') and js('feeP()===0')
        page.fill('#pfee','1,25'); click('#pok'); wait('!history.state?.sh')
        assert js('feeP()===1.25')
        click('#pay'); click('[data-kind=t]'); click('#pok'); wait('!history.state?.sh')
        for mode,totals in [('b',[1,7,24,50,90,185]),('f',[3,12,40,80,132,260])]:
            click(f'[data-ot={mode}]')
            cards = page.locator('.og tr[data-stone]')
            assert cards.locator('.sum').all_text_contents()==[f'{v}개' for v in totals]
            assert cards.evaluate_all("rows=>rows.map(r=>Number(cItem(r.querySelector('[data-ck]').dataset.ck).pu.toFixed(1)))")==[round(v*.3,1) for v in totals]
        click('[data-ck=o648f]'); assert page.is_disabled('[data-ck=o648f]')
        click('#cartb'); assert page.is_disabled('[data-cq=o648f][data-d="1"]')
        assert '원' in page.inner_text('.ctt') and '뽑' in page.inner_text('.ctt')
        click('#cok'); wait('!history.state?.sh')
        page.reload(); wait('PKREADY && !!st.rate')
        assert js("CART.o648f===1 && CART.o6===1 && st.ot==='f'")
        click('#resetCart'); assert js('!Object.keys(CART).length')
        click('#resetCart'); assert js('cartL().length===2')
        click('#resetCart')
        # Remove the timed undo bar before checking panel geometry.
        wait("document.querySelector('#cartbar').hidden",8)

        for key in ('all','mo','n','r','past','v','s'):
            tab(key)
            assert not re.search(r'\bNaN\b|\bundefined\b|\bInfinity\b',page.inner_text('#list'))
        tab('mo'); click('#search')
        for term in ('월카','月卡','먼슬리 카드'):
            page.fill('#find',term)
            assert page.locator('.row[data-x]:visible').count()==1 and '먼슬리 카드' in page.inner_text('#list')
        click('#endFind')
        tab('all')
        for raw,limit in [('月卡',3),('每月寻访组合包',1),('每月芯片自选组合包',2)]:
            key=js("name=>Object.values(PKM).find(p=>p.name===name).id",raw)
            for _ in range(limit): click('[data-ck="'+key+'"]')
            assert page.is_disabled('[data-ck="'+key+'"]')
        tab('a')
        assert page.locator('#list .row[data-x]').filter(has_text='新年寻访组合包·中坚').count()==1
        tab('past')
        assert page.locator('#pastRows summary').count()
        assert not page.locator('#pastRows summary').filter(has_text='신년 커널 헤드헌팅').count()
        click('#pastRows summary')
        assert page.locator('#pastRows details[open]').count()
        tab('v'); click('[data-vg=꾸미기]'); page.fill('#vq','라투디')
        assert page.locator('.skins .vr').count()==3
        tab('s')
        cards = page.locator('[data-skin-detail]')
        keys = cards.evaluate_all("a=>a.map(b=>b.dataset.skinDetail)")
        assert len(set(keys))==len(keys)==8
        assert page.locator('#packGroups [data-j=s]').inner_text()=='스킨'
        assert not page.locator('[data-bulletin=history]').count()
        # The skin rail is one endless loop: no gap at either end, no stop before wrapping.
        shown = """() => {const g=document.querySelector('.skinShopGrid').getBoundingClientRect();
          return [...document.querySelectorAll('.skinShopCard')].map(c=>[c.dataset.skinDetail,c.getBoundingClientRect().left-g.left,c.offsetWidth])
            .filter(c=>c[1]>-c[2]&&c[1]<g.width-1).sort((a,b)=>a[1]-b[1])}"""
        def settled(key):
            wait(f"(()=>{{const c=document.querySelector('[data-skin-detail={key}]').getBoundingClientRect(),g=document.querySelector('.skinShopGrid').getBoundingClientRect();return Math.abs(c.left-g.left)<.6}})()")
        settled(keys[0]); first = js(shown); pitch = first[1][1]-first[0][1]
        click('[data-skin-page="-1"]'); settled(keys[-1])
        assert [c[0] for c in js(shown)]==[keys[-1],*keys[:len(first)-1]]
        grid = page.locator('.skinShopGrid').bounding_box(); y = grid['y']+80
        page.mouse.move(grid['x']+grid['width']-20,y); page.mouse.down()
        for moved in range(20,int(pitch*1.2),20):
            page.mouse.move(grid['x']+grid['width']-20-moved,y); row = js(shown)
            assert row[0][1]<=pitch-row[0][2]+1 and row[-1][1]+pitch>=grid['width']-2,(moved,row)
            assert all(abs(b[1]-a[1]-pitch)<1.5 for a,b in zip(row,row[1:])),(moved,row)
        page.wait_for_timeout(120); page.mouse.up(); settled(keys[0])
        assert not page.locator('#skinDetailDialog[open]').count()
        cards.first.click()
        for key in keys:
            assert page.locator('#skinDetailDialog').get_attribute('data-active-skin-key')==key
            wait("document.querySelector('.skinDetailArtwork').naturalWidth>0")
            def motion(form):
                q=page.locator('#skinDetailPlay')
                assert q.count()==(1 if form in MOTION_KEYS else 0), form
                if not q.count(): return
                v=page.locator('#skinDetailVideo')
                assert v.get_attribute('src') is None
                q.click()
                wait("(()=>{const v=document.querySelector('#skinDetailVideo');return v.readyState>=2 && !v.hidden && !v.paused})()")
                assert v.get_attribute('src')=='i/motion/full-'+form+'.webm' and v.evaluate('el=>el.muted')
                assert page.locator('.skinHDFrame canvas').count()==1
                wait("document.querySelector('.skinHDFrame canvas')?.style.opacity==='1'")
                q.click()
                assert page.locator('.skinHDFrame').count()==0
                assert v.get_attribute('src') is None and v.is_hidden()
            motion(key)
            if key=='amiya-guard':
                click('#skinFormSwitch'); motion('amiya-guard-alt'); click('#skinFormSwitch')
            click('#skinDetailZoom'); assert page.locator('#skinDetailDialog.art-only').count()
            click('.skinGameBack'); assert not page.locator('#skinDetailDialog.art-only').count()
            click('[data-detail-step="1"]')
        click('.skinGameBack')
        tab('o')
        if js('cartL().length'): click('#resetCart')
        wait("document.querySelector('#cartbar').hidden",8)

        # Lobby view covers all controls without moving the character or changing the calculator.
        assert page.locator('#lobbyActions button:visible').count()==2
        framing = """()=>{const a=getComputedStyle(document.querySelector('main'),'::before');
          return [location.hash,a.backgroundImage,a.backgroundPosition,a.width,a.height,document.documentElement.dataset.character]}"""
        before=js(framing)
        click('#lobbyView')
        assert page.locator('#lobbyViewDialog[open]').count()==1 and js(framing)==before
        for selector in ['.mast','.workspace','.ft','#eventBanner','#lobbyActions','#cartbar']:
            assert not page.locator(selector).is_visible(),selector
        page.mouse.click(1200,500)
        wait("!document.querySelector('#lobbyViewDialog').open")
        assert page.locator('.workspace').is_visible() and js(framing)==before
        click('#characterMenu'); click('#lobbyAdjustOpen')
        assert page.locator('#lobbyAdjustPanel').is_visible()
        click('#lobbyAdjustCancel')
        page.set_viewport_size({'width':390,'height':844})
        click('#moreTools summary')
        click('#moreTools #lobbyView')
        assert js("""getComputedStyle(document.querySelector('#lobbyViewDialog button')).backgroundImage.includes('art-base-amiya.webp')""")
        page.keyboard.press('Escape')
        wait("!document.querySelector('#lobbyViewDialog').open")
        page.set_viewport_size({'width':1920,'height':960})
        wait("!!document.querySelector('#lobbyActions #characterMenu')")
        click('#characterMenu')
        assert page.locator('[data-character-choice]').count()>=8
        click('[data-character-choice=rosmontis]'); click('#arkAssistantConfirm')
        assert js("document.documentElement.dataset.character==='rosmontis'")
        click('#arkSceneMenu')
        assert page.locator('#arkSceneList [data-scene]').count()>1
        click('#arkSceneSort'); click('#arkSceneCancel')
        click('#th'); assert js("document.documentElement.classList.contains('dark')")
        page.reload(); wait('PKREADY && !!st.rate')
        assert js("document.documentElement.dataset.character==='rosmontis' && document.documentElement.classList.contains('dark')")

        for w,h in [(1920,960),(2560,1272),(2560,1320),(1920,1080),(2560,1440),(768,1024),(390,844),(320,740)]:
            page.set_viewport_size({'width':w,'height':h})
            bottom=[]
            for key in ('o','all','past','s','v'):
                tab(key)
                assert js("document.documentElement.scrollWidth<=innerWidth+1"),(w,h,key)
                if w>=1080:
                    box = js("""() => {
                      const r=q=>document.querySelector(q).getBoundingClientRect();
                      return [r('#eventBanner').bottom,r('.ft').bottom,r('.workspace').height,r('.ft').top,r('.mast').bottom]
                    }""")
                    assert abs(box[0]-box[1])<=3 and box[1]<=h+1 and 0<box[2]<h,(w,h,key,box)
                    bottom.append(box[1])
            if bottom: assert max(bottom)-min(bottom)<=2,(w,h,bottom)
            tab('s'); page.locator('[data-skin-detail]').first.click()
            wait("document.querySelector('.skinDetailArtwork').naturalWidth>0")
            assert js("""() => {
              const d=document.querySelector('#skinDetailDialog'), b=document.querySelector('#skinDetailBody'),r=d.getBoundingClientRect();
              return Math.abs((r.left+r.right)/2-innerWidth/2)<3 && r.left>=-1 && r.right<=innerWidth+1 &&
                     r.top>=-1 && r.bottom<=innerHeight+1 && d.scrollHeight<=d.clientHeight+2 &&
                     b.scrollHeight<=b.clientHeight+2;
            }"""),(w,h,'skin detail')
            if w>=1920:
                panel=page.locator('.workspace').bounding_box()
                preview=page.locator('#skinDetailDialog').bounding_box()
                assert panel['width']>=w*.43 and panel['height']>=h*.78,(w,h,panel)
                assert preview['width']>=w*.85 and preview['height']>=h*.88,(w,h,preview)
            click('.skinGameBack')
        page.set_viewport_size({'width':1920,'height':960}); tab('o')
        wait("document.querySelector('#eventBanner .lobbySlide[data-slide-key]')!==null")
        target='pool-2026-12-24'
        for _ in range(page.locator('#eventBanner [data-slide-key]').count()):
            current=page.locator('#eventBanner [data-slide-key][aria-hidden=false]')
            if current.get_attribute('data-slide-key')==target: break
            click('#eventBanner .lobbyNext')
        assert current.get_attribute('data-slide-key')==target
        current.click()
        wait("document.querySelector('.obArticle').dataset.obAnchorBlock!==undefined")
        assert page.locator('.obList [aria-pressed=true]').get_attribute('data-ob-cid')=='8201'
        assert js("""() => {const a=document.querySelector('.obArticle'),e=a.querySelector('[data-ob-block="'+a.dataset.obAnchorBlock+'"]');
          return Math.abs(e.getBoundingClientRect().top-a.getBoundingClientRect().top)<70}""")
        click('.obClose')
        # Bundled OCR parser still ignores dates and unrelated banner prices.
        rows=js(r"""parse("2023 年 01 月 01 日 00:00 - 2023 年 01 月 15 日 03:59\n(2) 至 纯 源 石 *51、 十 连 寻 访 凭证 *1、 合 成 玉 *2100、 家 具 零 件 *1000\n¥328  ¥128")""")
        assert len(rows)==1 and not rows[0]['price'] and rows[0]['items']=={'至纯源石':51,'十连寻访凭证':1,'合成玉':2100,'家具零件':1000}
        # Actual lobby media: start only when motion is allowed; pause under dialogs
        # without reloading the chosen clip, unload in compact/reduced modes.
        click('#characterMenu')
        click('[data-character-choice=moon]'); click('#arkAssistantConfirm')
        lobby = page.locator('#lobbyMotion')
        unloaded = "(()=>{const v=document.querySelector('#lobbyMotion');return v.hidden && !v.hasAttribute('src') && !document.documentElement.dataset.lobbyMotionReady})()"
        ready = "(()=>{const v=document.querySelector('#lobbyMotion');return v.readyState>=2 && !v.hidden && !v.paused && document.documentElement.dataset.lobbyMotionReady==='true'})()"
        wait(unloaded)
        page.emulate_media(reduced_motion='no-preference')
        wait(ready,20)
        assert lobby.get_attribute('src')=='i/motion/full-moon.webm'
        assert js("""() => {
            const v=document.querySelector('#lobbyMotion'), r=v.getBoundingClientRect(),
                art=getComputedStyle(document.querySelector('main'),'::before');
            return v.muted && v.volume===0 && v.videoWidth===1024 && v.videoHeight===1024 && art.maskImage==='none' &&
              art.backgroundImage.includes('official-shop/art-moon.webp') && art.backgroundSize==='contain' &&
              r.left>=-1 && r.top>=-1 && r.bottom<=innerHeight+1 && r.right<=innerWidth+1 &&
              videoHasAlpha(v) && art.opacity==='0' &&
              Math.abs(r.width-parseFloat(art.width))<=1 &&
              Math.abs(r.height-parseFloat(art.height))<=1 &&
              Math.abs(r.left-parseFloat(art.left))<=1 &&
              Math.abs(r.top-parseFloat(art.top))<=1;
        }""")
        def drag_mouse(x,y,dx,dy):
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x+dx,y+dy,steps=8)
            page.mouse.up()
        origin=lobby.bounding_box()
        click('#characterMenu'); click('#lobbyAdjustOpen')
        drag_mouse(410,310,610,250)
        assert page.inner_text('#lobbyAdjustPosition')=='(610, 250)'
        click('#lobbyAdjustSave')
        for reload in (False,True):
            if reload: page.reload()
            wait(ready,20)
            moved=lobby.bounding_box()
            assert abs(moved['x']-origin['x']-610)<1 and abs(moved['y']-origin['y']-250)<1
        click('#characterMenu'); click('#lobbyAdjustOpen')
        drag_mouse(1150,620,-750,-490)
        assert page.inner_text('#lobbyAdjustPosition')=='(-140, -240)'
        click('#lobbyAdjustCancel')
        wait(ready,20)
        assert abs(lobby.bounding_box()['x']-origin['x']-610)<1
        click('#characterMenu'); click('#lobbyAdjustOpen')
        click('#lobbyAdjustReset'); click('#lobbyAdjustSave')
        wait(ready,20)
        assert abs(lobby.bounding_box()['x']-origin['x'])<1
        click('#lobbyView')
        assert lobby.is_visible() and not lobby.evaluate('v=>v.paused')
        start = lobby.evaluate('v=>v.currentTime')
        wait(f"Math.abs(document.querySelector('#lobbyMotion').currentTime-{start})>.05",5)
        page.keyboard.press('Escape')
        wait("!document.querySelector('#lobbyViewDialog').open")
        click('#characterMenu')
        wait("document.querySelector('#lobbyMotion').paused")
        assert lobby.get_attribute('src')=='i/motion/full-moon.webm'
        click('#characterDialog [data-close-dialog]')
        wait(ready,20)
        page.set_viewport_size({'width':390,'height':844})
        wait(unloaded)
        page.set_viewport_size({'width':1920,'height':960})
        wait(ready,20)
        page.emulate_media(reduced_motion='reduce')
        wait(unloaded)
        # An open gallery, persisted selection and pending preview follow the same sale clock.
        def advance(instant):
            page.clock.set_fixed_time(instant)
            js("checkEventTime()")
        advance('2026-12-29T19:59:59Z')
        click('#characterMenu')
        click('[data-character-choice=skybox]'); click('#arkAssistantConfirm')
        click('#characterMenu')
        advance('2026-12-29T20:00:00Z')
        assert js("ArkAssistantGallery.draft==='amiya' && document.documentElement.dataset.character==='amiya' && JSON.parse(localStorage.lobbyCharacter)==='amiya'")
        assert js("orderedCharacters().map(r=>r[0]).join()")== 'amiya,moon,logos-new,ascalon-new,zuole,amiya-guard,amiya-guard-alt,rosmontis,amiya-medic'
        assert not page.locator('[data-character-choice=skybox]').count()
        click('#arkAssistantConfirm')
        advance('2026-12-31T15:59:59Z')
        click('#shopNoticeMenu')
        click('[data-ob-cid="8202"]')
        assert '개방 예정' in page.inner_text('.obItem[aria-pressed=true]')
        advance('2026-12-31T16:00:00Z')
        assert page.locator('.obItem[aria-pressed=true]').get_attribute('data-ob-cid')=='0498'
        assert not page.locator('[data-ob-cid="8202"]').count()
        assert '진행 중' in page.inner_text('.obItem[aria-pressed=true]')
        click('.obClose')
        advance('2027-01-01T16:00:00Z')
        # The test blocks the archive API. Seed its September sale in the offline cache.
        js('''localStorage.saleArchive=JSON.stringify([[2338869598301000,"高级特训组合包",168,"activity",
            1792439940000,{"高级资深干员特训邀请函":1,"资深干员特训邀请函":2},1790668800000]])''')
        js("localStorage.lobbyCharacter=JSON.stringify('skybox')")
        page.reload()
        wait('PKREADY && !!st.rate')
        assert js("document.documentElement.dataset.character==='amiya' && JSON.parse(localStorage.lobbyCharacter)==='amiya'")
        click('#shopNoticeMenu')
        wait("document.querySelector('.obItem')?.dataset.obCid==='0498'")
        wait("document.querySelector('.obPoster img')?.naturalWidth===1650")
        assert '2027.01.15 04:59' in page.inner_text('.obPosterKst')
        assert page.locator('.obArticle img').count()==1
        click('.obReadDetails')
        assert page.locator('.obArticle').evaluate('e=>e.scrollTop>0')
        assert '신년 헤드헌팅 · 동심' in page.inner_text('.obArticleText')
        click('[data-ob-cid="8201"]')
        assert '개방 예정' not in page.inner_text('.obArticleHeader')
        click('.obOngoing [data-related="8202"]')
        assert page.locator('.obItem[aria-pressed=true]').get_attribute('data-ob-cid')=='0498'
        click('.obClose')
        js("openBulletin('8202')")
        wait("document.querySelector('.obItem[aria-pressed=true]')?.dataset.obCid==='0498'")
        centered="""()=>{const r=document.querySelector('.obTab').getBoundingClientRect();
          return Math.abs(r.left+r.width/2-innerWidth/2)<1}"""
        assert js(centered)
        click('[data-ob-cid="9109"]')
        for box in ['.obList','.obArticle']:
            area=page.locator(box).bounding_box()
            x,y=area['x']+area['width']/2,area['y']+area['height']*.65
            drag_mouse(x,y,0,-160)
            assert page.locator(box).evaluate('b=>b.scrollTop')>=150
            drag_mouse(x,y-160,0,160)
            assert page.locator(box).evaluate('b=>b.scrollTop')<2
            assert page.locator('.obItem[aria-pressed=true]').get_attribute('data-ob-cid')=='9109'
            assert not js("String(getSelection())")
        page.mouse.wheel(0,160)
        wait("document.querySelector('.obArticle').scrollTop>0")
        click('[data-ob-cid="1053"]')
        assert page.locator('.obItem[aria-pressed=true]').get_attribute('data-ob-cid')=='1053'
        click('.obClose')
        click('#shopNoticeMenu')
        wait("document.querySelector('.obItem[aria-pressed=true]')?.dataset.obCid==='0498'")
        page.set_viewport_size({'width':390,'height':844})
        assert js(centered)
        click('.obClose')
        page.set_viewport_size({'width':1920,'height':960})
        tab('all')
        key='y2027010100003'
        row='[data-x='+key+']'
        assert js("""()=>{
          const old=BASEP, variants=['α','β','γ'].map((k,i)=>[99800+i,'新年寻访组合包-'+k+'类',168,
            'activity',specialRow[4]-14400000,{'十连寻访凭证':1},specialRow[6]]);
          try {
            BASEP=old.concat(variants);
            const history=saleRecords(variants,Date.now()).filter(p=>p.day==='2027-01-01' && p.name.startsWith('新年寻访组合包'));
            return history.length===1 && history[0].name===specialRow[1] &&
              packs().filter(p=>p.name.startsWith('新年寻访组合包')&&!p.name.includes('中坚')).length===1;
          } finally {BASEP=old;}
        }""")
        for section in ('a','all'):
            tab(section)
            assert page.locator('.row[data-x] .shopName').all_text_contents().count('新年寻访组合包')==1
            assert page.locator('.row[data-x]').filter(has_text='新年寻访组合包·中坚').count()==1
            assert not page.locator('.row[data-x]').filter(has_text=re.compile('新年寻访组合包-[αβγ]类')).count()
        for mode in ['g','a']:
            click('[data-m='+mode+']')
            click(row+' .expand')
            detail=page.inner_text(row+' .ic')
            for word in ['이네스','데겐블레허','무에나','33.33%','55.56%','2/19 04:59','10연권 1장','같은 유형 2회 구매 가능']:
                assert word in detail
            assert '총 2회' in page.inner_text(row+' .n')
            assert not page.locator(row+' .specialPack a').count()
            assert not any(word in page.inner_text(row) for word in ('공략 근거','보장 6★만','가정','40.3뽑','천장 제외'))
            assert js("specialEquivalent.toFixed(1)==='40.3'")
            assert js("""k=>{const e=evl(PKM[k],st.mode);return e.pu===10 && e.u===e.c/10 &&
              Math.abs(1-Math.pow(.99,e.tot/UT())-1/3)<1e-10 && e.r>0}""",key)
            click(row+' .expand')
        click(row+' [data-pack-view]')
        assert page.locator('.officialPackPreview .specialPools > div').count()==3
        assert page.inner_text('.officialPackPreview .specialPack')==detail
        click('#packViewClose')
        click('#search'); page.fill('#find','데겐블레허')
        assert page.locator(row).is_visible()
        click('#endFind')
        click('[data-x=y2027010100002] .expand')
        assert '가격·구성 동일' not in page.inner_text('#list')
        for _ in range(2): click('[data-ck='+key+']')
        assert page.is_disabled('[data-ck='+key+']')
        assert js("cartL().filter(x=>x.k===specialId).reduce((n,x)=>n+x.pu*x.q,0)===20")
        js("localStorage.cart=JSON.stringify({...CART,[specialId]:0,y2027010100004:1,y2027010100005:1})")
        page.reload()
        wait('PKREADY && !!st.rate')
        assert js("CART[specialId]===2 && !CART.y2027010100004 && !CART.y2027010100005 && JSON.parse(localStorage.cart)[specialId]===2")
        click('[data-rm='+key+']')
        assert not page.is_disabled('[data-ck='+key+']')
        tab('past')
        assert page.text_content('[data-sale="2027-01-01"]').count('α·β·γ 택 1')==1
        assert js("pastPacks.filter(p=>p.name==='高级特训组合包').map(p=>p.day).includes('2026-09-29')")
        click('#search'); page.fill('#find','고급 특훈 패키지')
        for day in ('2026-09-29','2027-01-01'):
            assert '고급 특훈 패키지' in page.text_content(f'[data-sale="{day}"]')
        click('#endFind')
        advance('2027-01-05T03:59:59Z')
        js("openBulletin('9109')")
        wait("document.querySelector('.obArticleHeader')?.textContent.includes('개방 예정')")
        advance('2027-01-05T04:00:00Z')
        assert '진행 중' in page.inner_text('.obArticleHeader')
        assert '진행 중' in page.inner_text('.obItem[aria-pressed=true]')
        click('.obClose')
        advance('2027-01-14T20:00:00Z')
        assert js("OFFICIAL_BULLETIN_ENDS['0498']===Date.now()")
        click('#shopNoticeMenu')
        wait("!!document.querySelector('.obItem')")
        assert not page.locator('[data-ob-cid="0498"]').count()
        click('.obClose')
        assert js("![specialId,'y2027010100004','y2027010100005'].some(id=>findP(id))")
        click('#characterMenu'); click('[data-character-choice=moon]')
        advance('2027-01-19T20:00:00Z')
        assert page.locator('[data-character-choice]').count()==1 and js("ArkAssistantGallery.draft==='amiya'")
        click('#arkAssistantConfirm')
        advance('2026-12-15T20:00:00Z')
        assert js("orderedCharacters().map(r=>r[0]).join()")== 'amiya,skybox'
        assert not missing,missing
        assert not errors,errors
        browser.close()
        print('Browser checks passed: offline and online rates, fee, cart, tabs and search, KST, banners, all sale skins, assistants, scenes, theme, responsive layout.')


if __name__=='__main__':
    preflight()
    if not (opt.static or opt.stamp):
        run_browser()
