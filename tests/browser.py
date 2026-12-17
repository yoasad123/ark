from pathlib import Path
from hashlib import sha256
import re
import sys
from time import monotonic
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
# 파일이 바뀌면 새 주소로 요청한다. 줄바꿈 차이는 무시한다.
assets = ('style.css','catalog.js','app.js')
index = root / 'index.html'
html = index.read_text('utf8')
for name in assets:
    digest = sha256((root/name).read_text('utf8').encode()).hexdigest()[:12]
    ref = f'{name}?v={digest}'
    html = re.sub(r'"'+re.escape(name)+r'(?:\?v=[a-f0-9]+)?"', f'"{ref}"', html)
    assert f'"{ref}"' in html
if '--stamp' in sys.argv:
    index.write_text(html,'utf8')
assert index.read_text('utf8') == html, '정적 파일 버전 갱신 필요. python tests/browser.py --stamp'
url = "https://ark.test/"
rates = {"KRW": 1400, "CNY": 7, "HKD": 8, "TWD": 35}
offline = True


def serve(route):
    address = route.request.url.split("?",1)[0]
    if address == url:
        route.fulfill(path=root / "index.html", content_type="text/html; charset=utf-8")
    elif address in {url+file for file in assets}:
        route.fulfill(path=root/address.split('/')[-1], content_type="text/css" if address.endswith(".css") else "text/javascript")
    elif address.startswith(url+"i/events/") and address.endswith(".webp"):
        route.fulfill(path=root/"i/events"/address.split("/")[-1], content_type="image/webp")
    elif address.startswith((url+"i/lobby-",url+"i/pack-",url+"i/menu-",url+"i/offer-")) and address.endswith(".webp"):
        route.fulfill(path=root/"i"/address.split("/")[-1], content_type="image/webp")
    elif address in {url+'vendor/ChakraPetch-ui.woff2',url+'vendor/NotoSansKR-ui.woff2'}:
        route.fulfill(path=root/"vendor"/address.split("/")[-1], content_type="font/woff2")
    elif not offline and 'currency-api@2026-12-' in address:
        day = address.split('@')[-1].split('/')[0]
        if day=="2026-12-09":
            day="2026-12-08"  # 요청일과 다른 응답은 제외
        route.fulfill(json={"date": day,"usd":{"krw":1400,"twd":35 if day=='2026-12-10' else 36.4,"cny":7,"hkd":8}},
                      headers={"Access-Control-Allow-Origin":"*"})
    elif not offline and "open.er-api.com" in address:
        route.fulfill(json={"rates": rates}, headers={"Access-Control-Allow-Origin": "*"})
    else:
        route.abort()


with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", serve)
    page.set_default_timeout(3500)
    page.clock.set_fixed_time("2026-12-13T04:00:00Z")
    page.goto(url + "#o")
    def click(selector):
        button = page.locator(selector).first
        if selector.startswith('[data-j=') and not button.is_visible():
            page.locator('#packages').click()
        button.click()
    js = page.evaluate
    # CSP에서 eval을 허용하지 않고 실제 배포와 같은 조건으로 확인한다.
    def wait(condition, target=page, timeout=3500):
        deadline = monotonic() + timeout / 1000
        while not target.evaluate(condition):
            if monotonic() >= deadline:
                raise AssertionError(condition)
            target.wait_for_timeout(40)

    wait("document.querySelector('#crl').textContent.includes('실패')")
    assert not js("document.documentElement.classList.contains('rhodes')")
    assert page.locator('#jn button:visible').all_text_contents()==['오리지늄','패키지','판매 기록','가치표']
    assert page.is_hidden('#packGroups') and page.is_hidden('#fab') and page.is_hidden('#rdr2')
    click('#moreTools summary')
    assert page.is_visible('#rdr2') and page.is_visible('#fab')
    page.keyboard.press('Escape')
    assert page.is_hidden('#fab') and js("document.activeElement.matches('#moreTools summary')")
    click('#moreTools summary')
    click('#packages')
    assert page.is_hidden('#fab') and page.is_visible('[data-j=mo]') and page.url.endswith('#all')
    assert page.is_hidden('.row[data-x] .ic')
    click('.row .expand')
    assert page.is_visible('.row.open .ic')
    click('.row.open .expand')
    click('[data-j=o]')
    assert not js("performance.getEntriesByType('resource').some(x=>/lobby-|pack-|ui[.]woff2|offer-|menu-/.test(x.name))")
    # 처음 접속한 브라우저에서 모든 외부 연결이 실패해도 위안 가격으로 비교할 수 있다.
    assert js("!st.rate") and page.locator(".og tbody tr").count()==6
    assert "¥648" in page.inner_text(".og") and "55.5" in page.inner_text(".og")
    assert page.is_visible("#rateRetry")
    for tab in ("mo", "n", "r", "past", "v", "a"):
        click(f"[data-j={tab}]")
        if tab=="mo":
            monthly = page.inner_text("#list")
            assert "월간 헤드헌팅 패키지" in monthly and "每月寻访组合包" in monthly
            assert all(t not in monthly for t in ("월헤헌","월정액"))
            assert "먼슬리 카드" in page.locator(".row[data-x]").first.inner_text()
        if tab=="past":
            click("#pastRows summary")
            assert "¥" in page.inner_text("#pastRows")
        if tab=="v":
            click("[data-vg=꾸미기]")
            assert "Live 2D" in page.inner_text("#vl")
            click("[data-vg=all]")
        assert not re.search(r"NaN|undefined|Infinity|0원",page.inner_text("#list")), tab
    click("#search")
    page.fill("#find","월카")
    click("#searchSales")
    assert page.url.endswith("#all") and page.input_value("#find")=="월카"
    assert "먼슬리 카드" in page.inner_text("#list") and "11.8" in page.inner_text("#list")
    assert "합성옥" in page.inner_text("#list") and "¥30" in page.inner_text("#list")
    page.keyboard.press("Escape")
    assert page.is_hidden("#findBox") and js("document.activeElement.id==='search'")
    click("[data-j=mo]")
    click("#search")
    page.fill("#find","月卡")
    click(".row[data-x]:visible .expand")
    click(".row[data-x]:visible [data-ck]")
    assert "¥30" in page.inner_text("#cartb")
    click("#cartb")
    assert "11.8뽑" in page.inner_text(".ctt") and "NaN" not in page.inner_text("#sheet")
    click("#cok")
    wait("!history.state?.sh")
    offline = False
    click("#rateRetry")
    wait("st.rate && PKREADY")
    assert page.input_value("#find")=="月卡" and "5,560원" in page.inner_text("#cartb")
    assert page.locator(".row.open:visible").count()==1
    click(".row.open .expand")
    click("[data-rm]")
    click("#endFind")
    assert js("document.activeElement.id==='search'")
    click("[data-m=a]")
    assert "예상가 대비 환산 가치" in page.inner_text("#packBasis") and "예상가" in page.inner_text("#list")
    assert not page.locator("#basis").count() and "계산 기준" not in page.inner_text("#list")
    click("#moreTools summary")
    click("#hlp")
    assert all(t not in page.text_content(".help") for t in ("저장 및 외부 연결","상점에서 찾기","월헤헌","월정액"))
    assert "자동 인식을 켜면 클립보드 이미지를 읽습니다." in page.text_content(".help")
    page.get_by_text("페이팔 통화 옵션",exact=True).click()
    help_text = page.inner_text(".help")
    assert "USD 사용이 기본입니다" in help_text
    assert "결제할 때마다 사용 가능한 통화 옵션" in help_text
    assert "TWD를 선택한 뒤 TWD 사용을 누르세요" in help_text
    assert "카드 발급기관의 환율이 적용됩니다." in help_text and "PayPal 환율" in help_text
    page.get_by_text("패키지 효율",exact=True).click()
    assert "환산액" in page.inner_text(".help")
    assert "undefined" not in page.text_content(".help") and "카드 수수료" in page.inner_text(".help")
    click("#pok")
    wait("!history.state?.sh")
    click("[data-m=g]")
    click("[data-j=o]")
    click("#moreTools summary")
    click("#hlp")
    page.get_by_text("1뽑과 1트럭",exact=True).click()
    assert "합성옥 600" in page.inner_text(".help")
    click("#pok")
    wait("!history.state?.sh")
    click("#rf")
    wait("st.rate && PKREADY")
    assert "0.3" in page.inner_text(".og")
    assert "환율 계산기" in page.title() and "비리비리" in page.title()
    assert "1위안당 원화" in page.inner_text(".cap")
    assert not page.locator("#unit, #manual, #single").count()
    assert "184.44원" in page.inner_text("#cur .on")
    assert "5,560원" in page.inner_text(".og")
    assert js("paypalDifference(30)===56")
    for code in ("TWD", "HKD"):
        click(f"[data-c={code.lower()}]")
        note = page.text_content("#feeNote")
        assert "기본값은 USD입니다" in note and f"결제 전 {code} 사용으로 변경하세요" in note
        click("#pay")
        fee_text = page.inner_text("#sheet")
        assert "USD 사용이 기본입니다" in fee_text
        assert "결제할 때마다 사용 가능한 통화 옵션" in fee_text
        assert f"{code}를 선택한 뒤 {code} 사용을 누르세요" in fee_text
        assert f"{code} 사용" in page.inner_text("[data-pp=c]")
        click("#pok")
        wait("!history.state?.sh")
    click("[data-c=usd]")
    assert not page.text_content("#feeNote")
    click("[data-c=cny]")
    assert "200.00원" in page.inner_text("#cur .on")
    assert "3% 추가" in page.inner_text("#feeNote") and "USD" not in page.inner_text("#feeNote")
    assert js("Math.round(cost(201))===41406 && Math.round(baseWon(201,'cny'))===40200")
    click("[data-c=twd]")
    click("#pay")
    click("[data-kind=m]")
    page.wait_for_timeout(300)
    tip = page.locator(".qm")
    tip.hover()
    assert "카드 발급기관의 환율이 적용됩니다." in page.inner_text("#fxTip")
    assert "PayPal 환율" in page.inner_text("#fxTip")
    anchor = tip.bounding_box()
    assert min(anchor["width"],anchor["height"])>=36
    for _ in range(4):
        page.mouse.move(1,1)
        assert page.is_hidden("#fxTip")
        tip.hover()
        assert page.is_visible("#fxTip") and tip.bounding_box()==anchor
    page.keyboard.press("Escape")
    assert page.is_hidden("#fxTip") and page.is_visible("#pfee")
    for invalid in ["2..35","abc","-1","20.1",""]:
        page.fill("#pfee",invalid)
        assert page.is_disabled("#pok") and page.inner_text("#ferr")
        assert js("feeP()===0")
    page.fill("#pfee","1.25")
    assert js("feeP()===0 && feeDraft.fee===1.25")
    assert js("document.querySelector('.qo .r').textContent.includes(fmt(paypalDifference(648, feeDraft)))")
    page.keyboard.press("Escape")
    wait("!history.state?.sh")
    assert js("feeP()===0")
    click("#pay")
    click("[data-kind=m]")
    page.fill("#pfee","2.35")
    click(".shx")
    wait("!history.state?.sh")
    assert js("feeP()===0")
    click("#pay")
    click("[data-kind=m]")
    page.fill("#pfee","1,25")
    click("#pok")
    wait("!history.state?.sh")
    assert js("feeP()===1.25")
    click("#pay")
    assert "184.44원" in page.inner_text("#cur .on")
    click("[data-kind=t]")
    click("#pok")
    wait("!history.state?.sh")
    click("[data-j=v]")
    click("[data-vg=육성권]")
    assert page.locator(".vr").count()>=9
    for term in ("3마","2정권","특훈 장치"):
        page.fill("#vq",term)
        assert page.locator(".vr").count()==3, term
    click("[data-vg=칩]")
    assert "칩셋 8개 + 칩 5개" in page.inner_text("#vl")
    click("[data-vg=재료]")
    click("[data-tier=ticket]")
    page.locator(".vr").filter(has_text="특급 재료 수령권").locator("summary").first.click()
    click('.tierLink[data-tier="4"]')
    assert page.locator(".vr").count()==21
    for tier, count in enumerate([6,6,21,21,6],1):
        click(f'.tierTabs [data-tier="{tier}"]')
        assert page.locator(".vr").count()==count
    click("[data-vg=경험치]")
    assert "경험치 1 = 용문폐 1" in page.inner_text("#vl")
    click("[data-vg=꾸미기]")
    assert page.locator(".skins .vr").count()==5
    assert "8.1뽑" in page.inner_text(".skins")
    assert "전용 음성" in page.inner_text(".skins") and "라투디" not in page.inner_text(".skins")
    for term in ("Live 2D", "live2d", "라투디"):
        page.fill("#vq",term)
        assert page.locator(".skins .vr").count()==3
        assert page.inner_text(".skins").count("Live 2D")==3
    page.fill("#vq","")
    click("[data-vg=all]")
    page.fill("#vq","合成玉")
    assert "합성옥" in page.inner_text("#vl")
    for term in ("6성 3마권", "10연권", "스킬개론제3권"):
        page.fill("#vq",term)
        assert page.locator(".vr").count()==1, term
    click("[data-j=all]")
    click("#search")
    for term, count in [("월정액",1), ("월카",1), ("먼슬리 카드",1), ("월헤헌",1), ("월간 헤드헌팅",1),
                        ("10뽑",1), ("10연차",1), ("¥168",1), ("168위안",1), ("월간",6), ("별은",2), ("星星",2)]:
        page.fill("#find",term)
        assert page.locator(".row[data-x]:visible").count()==count, term
    page.fill("#find","每月寻访")
    assert page.locator(".row[data-x]:visible").count()==1
    page.fill("#find","합성옥")
    assert "먼슬리 카드" in page.inner_text("#list")
    click("#endFind")
    click("[data-j=o]")
    click("[data-ck=o6]")
    click("#cartb")
    click('[data-cq=o6][data-d="-1"]')
    wait("!history.state?.sh")
    assert page.is_hidden("#sbg") and page.inner_text("#resetCart")=="되돌리기"
    click("#resetCart")
    click("[data-ck=o6]")
    click("[data-rm=o6]")
    assert js("CART.o6===1")
    click("[data-j=all]")
    click("[data-ck]")
    assert not page.locator("[data-x]").first.get_attribute("aria-expanded") == "true"
    click("[data-rm]")
    assert js("Object.keys(CART).length===1 && CART.o6===1")
    click("[data-ck]")
    page.reload()
    wait("st.rate && PKREADY")
    assert js("cartL().length===2")
    click("#resetCart")
    assert js("document.querySelector('#sbg').hidden && !cartL().length && localStorage.cart==='{}'")
    click("#resetCart")
    assert js("cartL().length===2")
    click("#resetCart")
    page.reload()
    wait("st.rate && PKREADY")
    assert page.is_hidden("#cartbar")
    click("[data-j=o]")
    click("[data-ck=o6]")
    click("#cartb")
    click('[data-d="1"]')
    assert "2,240원" in page.inner_text(".ctt")
    assert "0.6뽑" in page.inner_text(".ctt")
    assert "수수료 합계" in page.inner_text(".ctt")
    assert page.locator("#sheet .compare b").all_text_contents() == ["2,400원", "2,240원", "2,415원", "2,520원"]
    click("[data-cart-cur=cny]")
    assert "2,400원" in page.inner_text(".tt")
    click("[data-cart-cur=twd]")
    click("#cok")
    wait("!history.state?.sh")
    click("[data-ot=f]")
    click("[data-ck=o648f]")
    assert page.is_disabled("[data-ck=o648f]")
    assert js("CART.o648f") == 1
    click("#cartb")
    assert page.is_disabled('[data-cq=o648f][data-d="1"]')
    click("#cclr")
    wait("!history.state?.sh")
    click("[data-j=n]")
    click("[data-ck]")
    assert page.locator("[data-ck]").first.is_disabled()
    assert js("Object.values(CART)") == [1]
    click("#cartb")
    click("#cclr")
    wait("!history.state?.sh")
    click("[data-j=o]")
    click("[data-ot=b]")
    click("[data-ck=o30]")
    click("#pay")
    assert "계산기에만 적용" in page.inner_text("#sheet")
    assert "TWD 사용" in page.inner_text("[data-pp=c]")
    click("[data-pp=p]")
    assert "USD 사용" in page.text_content("#fxTip .qo.on")
    click("#pok")
    wait("!history.state?.sh")
    click("#cartb")
    assert "TWD → USD" in page.inner_text(".compare")
    assert "US$4.01" in page.inner_text(".ctt")
    click("#cok")
    wait("!history.state?.sh")
    click("#pay")
    click("[data-pp=c]")
    click("#pok")
    wait("!history.state?.sh")
    click("#pay")
    click("[data-kind=c]")
    page.keyboard.press("Shift+Tab")
    assert js("document.activeElement.closest('#sheet') !== null && document.querySelector('main').inert")
    assert js("feeP('p',feeDraft)") == 2.35
    assert js("document.querySelector('.qo .r').textContent.includes(fmt(Math.round(119520*1.0235*1.01)-Math.round(119520*1.0235)))")
    page.select_option("#fee-br", "m")
    page.select_option("#fee-sv", "f")
    assert js("feeP('p',feeDraft)===2 && hasFixed('p',feeDraft) && feeP()===0")
    click("[data-pt=c]")
    page.fill("#ca", "30")
    page.fill("#cd","2026-12-09")
    page.fill("#ck","6260")
    wait("document.querySelector('#cr').innerText.includes('환율이 없습니다')")
    assert page.is_disabled('#pok')
    page.fill("#cd","2026-12-10")
    page.fill("#ck","6260")
    wait("!document.querySelector('#pok').disabled")
    assert js("CALC.p===0") and "40.00원" in page.inner_text("#cr")
    page.fill("#cd","2026-12-13")
    page.fill("#ck", "6371")
    click("[data-cu=f]")
    assert page.input_value("#ca") == "139"
    page.fill("#ca", "140")
    click("[data-cu=y]")
    click("[data-cu=f]")
    assert page.input_value("#ca") == "140"
    page.fill("#ca", "139")
    wait("!document.querySelector('#pok').disabled")
    page.fill("#ck", "1")
    assert page.is_disabled("#pok")
    page.fill("#ck", "6371")
    wait("!document.querySelector('#pok').disabled")
    click("#pok")
    wait("!history.state?.sh")
    assert js("feeP('p')===2 && feeP('a')===0 && Math.abs(fixK()-700)<.01 && Math.round(cost(648))===122610")
    click("#pay")
    click("[data-pt=c]")
    assert page.input_value("#ca")==page.input_value("#ck")==""
    page.fill("#ca","139")
    page.fill("#ck","6371")
    click("#capply")
    wait("!history.state?.sh")
    assert js("feeP('a')===2 && Math.abs(fixK('a')-700)<.01")
    click("[data-c=cny]")
    assert js("!ali3(200) && ali3(201)")
    click("#pay")
    click("[data-kind=t]")
    click("[data-pt=c]")
    page.fill("#ca","648")
    page.fill("#ck","133488")
    wait("!document.querySelector('#pok').disabled")
    assert "−0원" not in page.inner_text("#cr") and "+0원" not in page.inner_text("#cr")
    click(".shx")
    wait("!history.state?.sh")
    click("[data-j=r]")
    click("[data-ck]")
    assert page.locator("[data-ck]").first.is_disabled()
    click("[data-j=all]")
    assert js("Array.from(document.querySelectorAll('[data-x]')).every(el=>!['n','r','u'].includes(PKM[el.dataset.x].g))")
    assert js("['n','r'].every(g=>Object.values(PKM).some(x=>x.g===g))")
    assert js("tpct(.004)==='+0.4%' && tpct(-.004)==='−0.4%' && tpct(-.0001)==='0%'")
    assert js("receiptNumber('1,200.5')===1200.5 && isNaN(receiptNumber('1,2,3'))")
    click("[data-so=e]")
    assert js("st.sd && document.activeElement.dataset.so==='e'")
    click("[data-m=a]")
    assert js("!st.sd && st.so==='e'")
    click("[data-m=g]")
    assert js("st.sd")
    click("[data-so=e]")
    for name, maximum in [("每月寻访组合包",1),("每月芯片自选组合包",2),("每月资金组合包",3),
                          ("每月作战记录组合包",3),("每月材料自选组合包",3),("月卡",3)]:
        key = js("name=>Object.values(PKM).find(x=>x.name===name).id", name)
        plus = f"[data-ck={key}]"
        for _ in range(maximum):
            click(plus)
        assert page.is_disabled(plus)
        click("#cartb")
        assert page.is_disabled(f'[data-cq={key}][data-d="1"]')
        click(f'[data-cq={key}][data-d="-1"]')
        click("#cok")
        wait("!history.state?.sh")
        assert page.is_enabled(plus)
    click("[data-j=r]")
    kernel = js("Object.values(PKM).find(x=>x.name==='归航中坚寻访礼包').id")
    if not js("k=>CART[k]",kernel):
        click(f"[data-ck={kernel}]")
    click("[data-j=n]")
    newbie = js("Object.values(PKM).find(x=>x.name==='新人月卡组合包').id")
    click(f"[data-ck={newbie}]")
    click("[data-j=mo]")
    click(plus)
    click("#cartb")
    assert "120일" in page.inner_text(".ctt") and "커널 헤드헌팅" in page.inner_text(".ctt")
    click("#cok")
    wait("!history.state?.sh")
    js("localStorage.cart=JSON.stringify({[Object.values(PKM).find(x=>x.name==='每月寻访组合包').id]:4})")
    page.reload()
    wait("st.rate && PKREADY")
    assert js("Object.values(CART)[0]===1 && Object.values(JSON.parse(localStorage.cart))[0]===1")
    click("[data-c=twd]")
    other = context.new_page()
    other.route("**/*", serve)
    other.goto(url+"#o")
    wait('st.rate && PKREADY',other)
    click('#pay')
    click('[data-kind=m]')
    page.fill('#pfee','2.35')
    click('#pok')
    wait('!history.state?.sh')
    wait('feeP()===2.35',other)
    if other.locator('#packGroups').is_hidden():
        other.locator('#packages').click()
    other.locator('[data-j=all]').click()
    assert js('JSON.parse(localStorage.pay5).p.fee===2.35')
    other.locator("#resetCart").click(timeout=4000)
    wait("!Object.keys(CART).length")
    click("[data-ck]")
    wait("Object.keys(CART).length===1",other,timeout=4000)
    assert other.locator("#resetCart").inner_text()=="비우기"
    other.close()
    click("#resetCart")
    click("[data-x]")
    assert page.locator(".row.open .shopName").count()==1
    assert js("pnR('月夜梦城资金箱')==='달밤의 꿈도시 자금 상자' && pnR('村庄建设资金箱')==='마을 건설 자금 상자'")
    click("[data-so=p]")
    assert js("Array.from(document.querySelectorAll('[data-x]'),el=>PKM[el.dataset.x].p).every((v,i,a)=>!i||a[i-1]<=v)")
    js("""chipSales=chipSchedule({recommendList:[{templateParam:{normalGiftParam:{
      giftPackageName:'术师芯片礼包',showStartTs:1,showEndTs:4102329600,price:30}}}]});render()""")
    assert page.inner_text("[data-j=all]")=="판매 중"
    click("[data-j=past]")
    assert page.inner_text(".ph h2")=="판매 기록"
    assert js("""() => {
      const {start,end}=decemberSale;
      const names=t=>saleRecords(SNAP,t).filter(p=>p.day==='2026-12-02');
      return !names(start-1).length && names(start).length===2 &&
        names(end-1).every(p=>p.end===end) && names(end).length===2;
    }""")
    assert page.locator(".eventTitle .ongoing").count()==1
    assert "12.16까지" in page.inner_text(".eventTitle")
    click("#search")
    page.fill("#find","진행 중")
    click(".eventTitle")
    click("[data-c=hkd]")
    assert page.locator("#pastRows > details[open]").count()==1
    click("#endFind")
    assert all(k in page.inner_text("#pastRows") for k in ["별은 잠들고 싶지 않아","캐스터 칩 패키지","달밤의 꿈도시 자금 상자"])
    page.select_option('[data-pick=type]', '칩')
    assert page.locator(".pastItem").count()==1
    page.select_option('[data-pick=type]', '')
    click("[data-j=a]")
    click("#search")
    page.fill("#find","术师芯片礼包")
    click("[data-x]:visible .expand")
    assert "캐스터 칩 패키지" in page.inner_text(".row.open")
    assert "캐스터 듀얼 칩" in page.inner_text(".row.open")
    assert js("packs().filter(x=>CHIP8.test(x.name)).length===1")
    assert js("purchaseLimit(document.querySelector('.row.open').dataset.x)===1")
    click("#search")
    assert (root / "i/precious_material_issue_voucher.webp").is_file()
    js('''() => {
      const day=Date.UTC(2024,7,1);
      const record=(id,name,price,items,start=day)=>[id,name,price,'activity',start+86400000,items,start];
      const items={至纯源石:13,龙门币:300000};
      pastPacks=saleRecords([record(1,'鸭爵的零钱包',45,items),
        record(8,'鸭爵的零钱包',45,items,Date.UTC(2024,8,2)),
        record(2,'盐漠补给资金箱',45,{龙门币:300000,至纯源石:13},Date.UTC(2025,0,1)),
        record(3,'不同数量',45,{至纯源石:12,龙门币:300000}),record(4,'不同价格',68,items),
        record(5,'空',45,{})],Date.UTC(2026,0,1));
      render()
    }''')
    assert not page.locator(".festival").count()
    assert js('''() => {
      const x={name:'月夜梦城资金箱',g:'a',p:45,items:{龙门币:300000,至纯源石:13}};
      return limitedNote(x).includes('패키지명은 임시 번역입니다.') &&
        limitedNote(x).includes('가격·구성 동일') &&
        !limitedNote({...x,p:46}).includes('동일') &&
        !limitedNote({...x,items:{龙门币:299999,至纯源石:13}}).includes('동일') &&
        !limitedNote({...x,items:{至纯源石:13}}).includes('동일');
    }''')
    assert js("SALE_EVENTS['2026-06-26'][0].includes('적묵 작전') && SALE_EVENTS['2026-07-03'][0].includes('우정은 마법')")
    assert js("""pastChips({items:{'头像A':1,'头像B':3}}).includes('<b>4</b>') && kernelPulls({'十连中坚寻访凭证':2})===20""")
    assert js("pastLabel('头像')==='프로필 아이콘' && chips({头像:4}).includes('itemSymbol')")

    click("[data-j=past]")
    assert page.locator(".eventTitle img").count()==3
    assert '기타 패키지' not in page.inner_text('#pastRows')
    click("[data-past=contents]")
    assert page.locator("#pastRows details").count()==3
    assert "회 판매" not in page.text_content("#pastRows")
    assert "소금 사막 자금 상자" in page.locator("#pastRows summary").first.inner_text()
    click("#pastRows summary")
    assert all(k in page.inner_text("#pastRows") for k in ["소금 사막 자금 상자","덕로드의 잔돈 가방","테라밥","¥45"])
    assert not page.locator("#pastRows [data-ck]").count()
    click("#search")
    page.fill("#find","소금 사막")
    assert "덕로드의 잔돈 가방" in page.inner_text("#pastRows")
    page.fill("#find","태양을 뿌리쳐라")
    assert "태양을 뿌리쳐라" in page.inner_text("#pastRows")
    page.fill("#find","테라밥")
    assert "테라밥" in page.inner_text("#pastRows")
    click("#endFind")
    click("[data-past=events]")
    page.select_option('[data-pick=year]','2024')
    page.select_option('[data-pick=range]','¥45')
    page.select_option('[data-pick=type]','용문폐')
    click("#search")
    page.fill("#find","태양을 뿌리쳐라")
    click("#pastRows summary")
    assert page.locator("#pastRows .pastItem").count()==2 and "不同数量" in page.inner_text("#pastRows")
    page.fill("#find","鸭爵")
    assert page.locator("#pastRows .pastItem").count()==2
    assert page.locator("#pastRows .eventTitle").count()==2
    assert page.locator("#pastRows .pastItem:visible").count()==1
    click("#endFind")
    click("[data-j=v]")
    assert "판매 종료" not in page.text_content("#vl")
    page.goto(url + "#mc")
    wait("document.querySelector('[data-j=mo]').classList.contains('on')")
    assert "먼슬리 카드" in page.inner_text("#list")
    assert "30일 누적" in page.inner_text("#list")
    click("[data-x]")
    assert js("Array.from(document.querySelectorAll('.dt span')).every(s=>s.scrollWidth<=s.clientWidth+1)")
    # 제목이 빠진 중국어 공지에서도 날짜와 하단 추천 배너의 가격을 제외한다.
    rows = js(r"""parse("2023 年 01 月 01 日 00:00 - 2023 年 01 月 15 日 03:59\n(2) 至 纯 源 石 *51、 十 连 寻 访 凭证 *1、 合 成 玉 *2100、 家 具 零 件 *1000\n¥328  ¥128")""")
    assert len(rows)==1 and not rows[0]["price"] and rows[0]["notice"]
    assert rows[0]["items"]=={"至纯源石":51,"十连寻访凭证":1,"合成玉":2100,"家具零件":1000}
    mixed = js(r"""mergeAll([parse("组合包内容 合成玉＊1,200、龙门币×5000"),parse("每月寻访组合包 ¥168\n每月资金组合包 ¥18")])""")
    assert len(mixed)==1 and mixed[0]["items"]=={"合成玉":1200,"龙门币":5000}
    assert not mixed[0]["price"]
    other = js(r"""mergeAll([parse("每月寻访组合包 ¥68\n至纯源石*13、十连寻访凭证*2")])""")
    assert other[0]["price"]==68 and other[0]["items"]=={"至纯源石":13,"十连寻访凭证":2}
    js("openResult([{name:'검사',price:30,items:{'合成玉':600}},{name:'두 번째',price:6,items:{}}])")
    page.locator(".rpr").first.fill("88")
    click("#rok")
    assert js("st.custom.length===0 && !document.querySelector('#sbg').hidden")
    click("#rcx")
    wait("!history.state?.sh")
    js("openResult([{name:'검사',price:30,items:{'合成玉':600}}])")
    page.fill(".rpr","45.00")
    page.fill(".rq","-13")
    click("#rok")
    assert js("!st.custom.length && RES[0].price===45 && document.activeElement.matches('.rq')")
    page.fill(".rq","1,200")
    page.fill(".rpr","-88")
    click("#rok")
    assert js("!st.custom.length && RES[0].items['合成玉']===1200 && document.activeElement.matches('.rpr')")
    page.fill(".rq","1200")
    page.fill(".rpr","88")
    click("#rok")
    assert js("st.custom.length===1 && st.custom[0].price===88 && st.custom[0].items['合成玉']===1200")
    click("[data-x]")
    click(".ed")
    page.fill("#pp","99")
    click("#ok")
    wait("!history.state?.sh")
    assert js("st.custom.length===1 && st.custom[0].price===99")
    offline = True
    click("#rf")
    wait("document.querySelector('#crl').textContent.includes('저장본')")
    click("[data-j=o]")
    click("[data-ck=o30]")
    for width in [320, 375, 390, 391, 430, 441, 480, 481, 560, 561, 768, 1280]:
        page.set_viewport_size({"width": width, "height": 812})
        assert js("""() => {
            const port=document.querySelector('.viewport');
            return port.scrollWidth<=port.clientWidth && port.getBoundingClientRect().bottom<=document.querySelector('#cartbar').getBoundingClientRect().top;
        }"""), width
        assert js("Math.abs(document.querySelector('h1').getBoundingClientRect().top-document.querySelector('.tools').getBoundingClientRect().top)<14"), width
        click("#th")
        click("[data-j=all]")
        click("[data-ck]")
        assert js("""() => {
            const buttons = [...document.querySelectorAll('.row[data-x] .ad')].map(el=>el.getBoundingClientRect());
            return buttons.length>1 && buttons.every(el=>Math.abs(el.left-buttons[0].left)<1 && el.height===buttons[0].height);
        }"""), width
        assert js("""() => {
            const minus=document.querySelector('[data-rm]').getBoundingClientRect();
            const price=document.querySelector('.row[data-x] .v .p + i').getBoundingClientRect();
            return (minus.left>=price.right || minus.bottom<=price.top)
                && document.querySelector('#cartbar').scrollWidth<=document.querySelector('#cartbar').clientWidth;
        }"""), width
        click("[data-rm]")
        click("[data-j=o]")
        assert js("""() => {
            const buttons = [...document.querySelectorAll('.og .ad')].map(el=>el.getBoundingClientRect());
            return buttons.length===6 && buttons.every(el=>Math.abs(el.left-buttons[0].left)<1 && el.height===buttons[0].height);
        }"""), width
        for currency in ["cny", "twd", "hkd", "usd"]:
            click(f"[data-c={currency}]")
            for bonus in ["f", "b"]:
                click(f"[data-ot={bonus}]")
                assert js("Array.from(document.querySelectorAll('.og td,.og .ca')).every(el=>el.getBoundingClientRect().right<=innerWidth)"), (width, currency, bonus)
        click("#cartb")
        assert js("document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth")
        page.keyboard.press("Escape")
        wait("!history.state?.sh && !document.querySelector('main').inert")
        for tab in ["o", "all", "mo", "n", "r", "past", "v"]:
            click(f"[data-j={tab}]")
            assert js("document.documentElement.scrollWidth<=innerWidth")
            assert js("Array.from(document.querySelectorAll('.row .n')).every(el=>el.scrollWidth<=el.clientWidth+2)"), (width, tab)
    # OCR 라이브러리 로딩 실패 시 다음 업로드에서 새 요청을 보낸다.
    for _ in range(2):
        with page.expect_request("**/tesseract.min.js"):
            page.set_input_files("#file", {"name":"test.png", "mimeType":"image/png", "buffer":b""})
        wait("!SCANNING && tess===null")
    # 갱신 실패 시 지난 판매분과 진행 중인 행사를 함께 복구한다.
    js('''localStorage.saleArchive=JSON.stringify([...SNAP,
        [7,'鸭爵的零钱包',45,'activity',Date.UTC(2024,7,8),{至纯源石:13,龙门币:300000},Date.UTC(2024,7,1)]])''')
    page.reload()
    wait("st.rate && PKREADY")
    click("[data-j=past]")
    assert page.locator(".eventTitle").count()==2
    assert page.locator(".eventTitle .ongoing").count()==1
    # 일부 저장값이 손상되고 네트워크가 끊겨도 정상 상품과 사용자가 저장한 항목은 유지된다.
    damaged = browser.new_page()
    damaged.route("**/*", lambda route: serve(route) if route.request.url.startswith(url) else route.abort())
    damaged.on("pageerror",lambda e: errors.append(str(e)))
    damaged.add_init_script("""
        const broken = {
          cur:'krw', ot:'invalid', mode:'unknown', pay5:{kind:'c'}, sorts:[], hide:{}, rate:{KRW:180},
          cart:{o6:2,o30:-1,o648:'bad'}, yt:{}, saleArchive:[null], chipSales:{},
          custom:[null,{id:'ptest',name:'저장한 패키지',price:10,items:{合成玉:600}}]
        };
        for (const [k,v] of Object.entries(broken)) localStorage.setItem(k,JSON.stringify(v))
    """)
    damaged.goto(url+'#mo')
    wait("rateFailed && PKREADY",damaged)
    assert '월간 헤드헌팅 패키지' in damaged.inner_text('#list')
    assert damaged.evaluate("!st.rate && st.cur==='twd' && st.mode==='g' && st.ot==='b'")
    assert damaged.evaluate("CART.o6===2 && cartL().length===1 && st.custom[0].id==='ptest'")
    assert not re.search(r'NaN|undefined|Infinity',damaged.inner_text('body'))
    # 문자열과 숫자가 섞인 두 환율 응답의 중앙값, 잘못된 입력 제외
    assert damaged.evaluate("med(['35',37,null,false,-1,Infinity,''])") == 36
    damaged.close()
    # 주소 끝에 탭이 없는 첫 방문도 새로고침 뒤 원래 탭으로 되돌아간다.
    entry = browser.new_page()
    entry.route('**/*', serve)
    entry.on('pageerror', lambda e: errors.append(str(e)))
    entry.goto(url)
    wait("PKREADY && st.tab==='o'",entry)
    entry.click('#packages')
    entry.click('[data-j=mo]')
    entry.reload()
    wait("PKREADY && st.tab==='mo'",entry)
    entry.go_back()
    wait("st.tab==='all'",entry)
    entry.go_back()
    wait("!location.hash && st.tab==='o' && document.querySelector('.og')!==null",entry)
    entry.go_forward()
    wait("st.tab==='all'",entry)
    entry.close()
    # 열린 페이지에서 행사 종료 시각을 넘긴다. 로컬 시간대에 관계없이 한국 시각 표기.
    offline = False
    timer = browser.new_page(viewport={"width":320,"height":720},timezone_id='America/New_York')
    timer.route("**/*", serve)
    timer.on("pageerror", lambda e: errors.append(str(e)))
    timer.clock.install(time='2026-12-15T19:59:40Z')
    timer.clock.pause_at('2026-12-15T19:59:55Z')
    timer.goto(url+"#o",wait_until="networkidle")
    assert timer.evaluate("PKREADY && !!st.rate")
    banner = timer.locator('#eventBanner')
    assert '12/16 05:00' in banner.inner_text()
    assert timer.evaluate("document.querySelector('#eventBanner img').naturalWidth>0 && document.body.scrollWidth<=320")
    timer.locator('#eventBanner a').evaluate('el=>el.click()')
    timer.wait_for_url('**/#a')
    assert banner.is_visible()
    timer.clock.fast_forward(5000)
    assert '허락받지 못한 땅' in banner.inner_text() and '복각' in banner.inner_text()
    assert '12/26 05:00' in banner.inner_text() and '별은' not in banner.inner_text()
    assert not timer.locator('#eventBanner a,[data-j=a]').count()
    assert timer.evaluate("st.tab==='all' && location.hash==='#all'")
    timer.locator('[data-j=past]').evaluate('el=>el.click()')
    assert timer.locator(".eventTitle").count()==1 and not timer.locator(".ongoing").count()
    assert timer.locator('#schedule').is_hidden()
    timer.locator('[data-j=o]').evaluate('el=>el.click()')
    timer.locator('#pickups summary').evaluate('el=>el.click()')
    pools = timer.locator('#pickups')
    assert '내스티' not in pools.inner_text() and timer.locator('.pool').count()==2
    timer.clock.fast_forward(12*3600000-1)
    assert '내스티' not in pools.inner_text()
    timer.clock.fast_forward(1)
    assert '내스티 · 표준 · 커널' in pools.locator('summary').get_attribute('aria-label')
    assert '픽업 3종' in pools.inner_text()
    assert pools.locator('.poolFaces img:visible').count()==1
    for title in ('진실 너머 600미터','12/30 05:00','표준 헤드헌팅','커널 헤드헌팅'):
        assert title in pools.inner_text(), title
    for index, (names, keys) in enumerate([
        (['내스티'], ['nasti']),
        (['케언','재신타'], ['cairn','jcinta']),
        (['레이즈 더 썬더브링어','치우바이'], ['leizi2','qiubai']),
        (['알라나','워미','티피'], ['alanna','warmy','tippi']),
        (['사가','헬라그'], ['saga','helage']),
        (['파이어워치','카제마루','히비스커스 더 퓨리파이어'], ['milu','kazema','hbisc2']),
    ]):
        rank = pools.locator('.rank').nth(index)
        assert rank.locator('span').all_text_contents()==names
        assert rank.locator('img').evaluate_all("imgs=>imgs.map(i=>i.getAttribute('src'))")==[f'i/events/face-{k}.webp' for k in keys]
    assert timer.locator('.pool').count()==3
    wait("[...document.querySelectorAll('#schedule img')].every(i=>i.naturalWidth>0)",timer)
    assert timer.evaluate("document.body.scrollWidth<=320")
    timer.locator('[data-j=mo]').evaluate('el=>el.click()')
    assert pools.is_visible() and timer.locator('#pickups[open]').count()==1
    timer.clock.fast_forward(12*3600000-1)
    assert '치우바이' in pools.inner_text() and '아스카론' not in pools.inner_text()
    timer.clock.fast_forward(1)  # 17일 05시
    assert '치우바이' not in pools.inner_text() and '사가' in pools.inner_text()
    standard = pools.locator('[data-pool="2026-12-17"]')
    assert standard.locator('.rank span').all_text_contents()==['아스카론','비나 빅토리아','칸타빌레','파이어휘슬','루나컵']
    assert '12/31 05:00' in standard.inner_text()
    assert pools.locator('.rank img').count()==13 and pools.locator('.poolFaces img').count()==5
    wait("[...document.querySelectorAll('#schedule img')].every(i=>i.naturalWidth>0)",timer)
    assert timer.evaluate("document.body.scrollWidth<=320")
    timer.clock.fast_forward(7*86400000)  # 24일 05시
    assert '사가' not in pools.inner_text() and '내스티' in pools.inner_text()
    assert pools.locator('.rank img').count()==8 and pools.locator('.poolFaces img').count()==3
    timer.clock.fast_forward(2*86400000)  # 26일 05시
    assert banner.is_hidden() and pools.is_visible() and '내스티' in pools.inner_text()
    timer.clock.fast_forward(4*86400000)  # 30일 05시
    assert timer.locator('.pool').count()==1 and '아스카론' in pools.inner_text()
    timer.clock.fast_forward(86400000-1)
    assert '아스카론' in pools.inner_text()
    timer.clock.fast_forward(1)  # 31일 05시
    assert timer.locator('#schedule').is_hidden() and not timer.locator('.pool').count()
    timer.close()
    # 테마와 색상 모드는 독립적이며, 테마 전환 중 기존 계산과 선택 상태를 유지한다.
    theme = browser.new_page(viewport={"width":390,"height":844},color_scheme='light')
    theme.on("pageerror", lambda e: errors.append(str(e)))
    theme.route("**/*", serve)
    theme.clock.set_fixed_time('2026-12-16T09:00:00Z')
    theme.goto(url+'?theme=rhodes#o')
    wait("PKREADY && st.rate",theme)
    assert theme.locator('[data-theme=rhodes]').get_attribute('aria-pressed')=='true'
    theme.evaluate("document.fonts.ready")
    assert theme.evaluate('''['Chakra Petch','Noto Sans KR'].every(n=>[...document.fonts].some(f=>f.family.includes(n)&&f.status==='loaded'))''')
    assert theme.evaluate("document.querySelector('.og tbody tr:last-child').getBoundingClientRect().bottom<=innerHeight")
    # 세로에서 가로로 돌려도 선택한 통화·초회·합계와 상품 순서가 유지된다.
    def check_grid(columns):
        boxes = theme.locator('.og tr[data-stone]').evaluate_all('''rows => rows.map(row => {
          const card = row.getBoundingClientRect();
          const art = row.querySelector('.offer').getBoundingClientRect();
          const button = row.querySelector('.ad').getBoundingClientRect();
          const unit = row.cells[3].getBoundingClientRect();
          return [card.x,card.y,art.height,button.left >= card.left && button.right <= card.right &&
                  unit.bottom <= card.bottom && (button.bottom <= art.bottom || unit.bottom <= button.top)];
        })''')
        assert len(boxes)==6 and all(height>=80 and fits for x,y,height,fits in boxes), boxes
        assert len(set(x for x,y,*_ in boxes))==columns and len(set(y for x,y,*_ in boxes))==6//columns
    check_grid(3)
    theme.click('[data-c=hkd]')
    theme.click('[data-ot=f]')
    theme.click('[data-ck=o648f]')
    selection = 'JSON.stringify([st.cur,st.ot,CART,document.querySelector("#cartb").textContent])'
    current = theme.evaluate(selection)
    for width,height,columns in [(320,740,3),(844,390,6),(390,844,3)]:
        theme.set_viewport_size(dict(width=width,height=height))
        check_grid(columns)
        assert theme.evaluate(selection)==current
        assert theme.evaluate("document.querySelector('.viewport').scrollWidth<=innerWidth")
    assert theme.evaluate("document.querySelector('.og tbody tr:last-child').getBoundingClientRect().bottom<=document.querySelector('.viewport').clientHeight")
    theme.click('[data-rm=o648f]')
    assert not theme.is_visible('#cartbar')
    theme.click('[data-c=twd]')
    theme.click('[data-ot=b]')
    theme.click('.ft summary')
    assert theme.locator('.ft a:visible').count()==4
    theme.click('.ft summary')
    theme.click('[data-j=v]')
    assert theme.locator('.vgs button').evaluate_all('els=>new Set(els.map(b=>b.offsetTop)).size')==2
    theme.click('[data-j=past]')
    assert theme.is_visible('#search') and theme.is_visible('[data-past=events]')
    theme.click('[data-j=o]')
    # 기본 수량과 추가 수량, 상점 이미지, 장바구니와 뽑기까지 같은 기준으로 계산한다.
    assert not theme.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/lobby-amiya.webp'))")
    theme.set_viewport_size({'width':820,'height':910})
    for mode, extras, totals in [('f',[2,6,20,40,66,130],[3,12,40,80,132,260]), ('b',[0,1,4,10,24,55],[1,7,24,50,90,185])]:
        theme.click(f'[data-ot={mode}]')
        cards = theme.locator('.og tr[data-stone]')
        assert cards.count()==6
        for idx,base in enumerate([1,6,20,40,66,130]):
            row = cards.nth(idx)
            label = str(base) + ('+'+str(extras[idx]) if extras[idx] else '개')
            assert row.locator('.pieces').text_content()==label
            assert row.locator('.sum').inner_text()==str(totals[idx])+'개'
            assert f'offer-{totals[idx]}.webp' in row.locator('.offer').evaluate("el=>getComputedStyle(el,'::before').backgroundImage")
            assert float(row.locator('td').nth(2).text_content())==round(totals[idx]*.3,1)
            assert round(row.locator('[data-ck]').evaluate("el=>cItem(el.dataset.ck).pu"),1)==round(totals[idx]*.3,1)
    assert theme.evaluate("getComputedStyle(document.querySelector('main'),'::before').content==='none'")
    theme.set_viewport_size({'width':390,'height':844})
    theme.click('#packages')
    theme.click('[data-j=mo]')
    assert theme.url.endswith('#mo') and theme.is_visible('#packBasis')
    assert theme.locator('.packArt:visible').count()==6 and theme.is_hidden('.row .ic')
    theme.click('[data-theme=base]')
    assert theme.is_hidden('.packArt') and theme.url.endswith('#mo')
    theme.click('[data-theme=rhodes]')
    theme.click('#moreTools summary')
    with theme.expect_file_chooser() as chooser:
        theme.click('#fab')
    assert chooser.value.is_multiple() and theme.is_hidden('#fab')
    theme.evaluate("Object.defineProperty(navigator,'clipboard',{value:{read:async()=>[]}})")
    for enabled in [True,False]:
        theme.click('#moreTools summary')
        theme.click('#rdr2')
        wait('RADAR==='+str(enabled).lower(),theme)
        assert ('자동 인식 중' in theme.get_attribute('#moreTools summary','aria-label'))==enabled
    theme.click('[data-j=o]')
    theme.click('#th')
    theme.click('[data-c=hkd]')
    theme.click('[data-ot=f]')
    theme.click('[data-ck=o648f]')
    theme.click('#pickups summary')
    snapshot = "()=>JSON.stringify([st.cur,st.pay,st.ot,CART,document.querySelector('#list').textContent,document.querySelector('#cartbar').textContent])"
    before = theme.evaluate(snapshot)
    for choice in ['base','rhodes']:
        theme.click('[data-theme='+choice+']')
        assert theme.evaluate(snapshot)==before and theme.locator('#pickups[open]').count()==1
        assert theme.evaluate("document.documentElement.classList.contains('dark')")
    assert theme.url==url+'#o'
    theme.reload()
    wait("PKREADY && st.rate",theme)
    assert theme.locator('html.rhodes.dark').count()==1
    for w in (320,360,375,390,540,621,760,761,1024,1080,1280,1920):
        theme.set_viewport_size({'width':w,'height':780})
        for t in ('o','all','mo','n','r','v','past'):
            theme.locator('[data-j='+t+']').evaluate('b=>b.click()')
            assert theme.evaluate("""() => {
                const v=document.querySelector('.viewport');
                return v.scrollWidth<=v.clientWidth && [...document.querySelectorAll('#cur button,.og td,.row .n,#cartbar')].every(el=>el.scrollWidth<=el.clientWidth+2)
            }"""), (w,t)
    theme.close()
    assert not js("RADAR")
    js("localStorage.radar='true'")
    page.reload()
    wait("PKREADY && st.rate")
    assert js("!RADAR && !localStorage.radar")
    assert not errors, errors
    browser.close()
    print("환율 복구·통화·수수료·장바구니·분류·정렬·화면 크기 검사 통과")

