from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = "https://ark.test/"
rates = {"KRW": 1400, "CNY": 7, "HKD": 8, "TWD": 35}
offline = True


def serve(route):
    address = route.request.url
    if address == url:
        route.fulfill(path=root / "index.html", content_type="text/html; charset=utf-8")
    elif not offline and "open.er-api.com" in address:
        route.fulfill(json={"rates": rates}, headers={"Access-Control-Allow-Origin": "*"})
    else:
        route.abort()


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 375, "height": 812})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", serve)
    page.set_default_timeout(3500)
    page.goto(url + "#o")
    click = lambda selector: page.locator(selector).first.click()
    js = page.evaluate
    wait = page.wait_for_function
    wait("document.querySelector('#crl').textContent.includes('실패')")
    offline = False
    click("#hlp")
    assert "합성옥 600" in page.inner_text(".help")
    click("#pok")
    wait("!history.state?.sh")
    click("#rf")
    wait("st.rate && PKREADY")
    assert "0.3" in page.inner_text(".og")
    click("[data-ck=o6]")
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
    assert page.locator(".compare b").all_text_contents() == ["2,400원", "2,240원", "2,415원", "2,520원"]
    click("[data-cart-cur=cny]")
    assert "2,400원" in page.inner_text(".tt")
    click("[data-cart-cur=twd]")
    click("#cok")
    wait("!history.state?.sh")
    click("[data-ot=f]")
    click("[data-ck=o648f]")
    click("[data-ck=o648f]")
    assert js("CART.o648f") == 1
    click("#cartb")
    assert page.is_disabled('[data-cq=o648f][data-d="1"]')
    click("#cclr")
    wait("!history.state?.sh")
    click("[data-j=n]")
    click("[data-ck]")
    click("[data-ck]")
    assert js("Object.values(CART)") == [1]
    click("#cartb")
    click("#cclr")
    wait("!history.state?.sh")
    click("[data-j=o]")
    click("[data-ot=b]")
    click("[data-ck=o30]")
    click("#pay")
    click("[data-pp=p]")
    click("#pok")
    wait("!history.state?.sh")
    click("#cartb")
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
    assert js("feeP()") == 2.35
    page.select_option("#fee-br", "m")
    page.select_option("#fee-sv", "f")
    assert js("feeP()===2 && Math.abs(fixK()-700)<.01")
    click("[data-pt=c]")
    page.fill("#ca", "30")
    page.fill("#ck", "5671")
    click("[data-cu=f]")
    assert page.input_value("#ca") == "139"
    wait("!document.querySelector('#pok').disabled")
    page.fill("#ck", "1")
    assert page.is_disabled("#pok")
    page.fill("#ck", "5671")
    wait("!document.querySelector('#pok').disabled")
    click("#pok")
    wait("!history.state?.sh")
    assert js("feeP('p')===2 && feeP('a')===0 && !fixK()")
    click("#pay")
    click("[data-pt=c]")
    click("#capply")
    wait("!history.state?.sh")
    assert js("feeP('a')===2")
    click("[data-c=cny]")
    assert js("!ali3(200) && ali3(201)")
    click("[data-j=all]")
    assert js("['n','r','mo'].every(g=>Array.from(document.querySelectorAll('[data-x]')).some(el=>PKM[el.dataset.x].g===g))")
    click("[data-x]")
    assert page.locator(".original").count() == 1
    click("[data-so=p]")
    assert js("Array.from(document.querySelectorAll('[data-x]'),el=>PKM[el.dataset.x].p).every((v,i,a)=>!i||a[i-1]<=v)")
    page.goto(url + "#mc")
    wait("document.querySelector('[data-j=mo]').classList.contains('on')")
    assert "먼슬리 카드" in page.inner_text("#list")
    assert "30일 누적" in page.inner_text("#list")
    offline = True
    click("#rf")
    wait("document.querySelector('#crl').textContent.includes('저장본')")
    for width in [320, 375, 390, 391, 430, 441, 480, 481, 560, 561, 768, 1280]:
        page.set_viewport_size({"width": width, "height": 812})
        click("#th")
        click("[data-j=all]")
        click("[data-ck]")
        assert js("""() => {
            const minus=document.querySelector('[data-rm]').getBoundingClientRect();
            const price=document.querySelector('.row[data-x] .v .p + i').getBoundingClientRect();
            return (minus.left>=price.right || minus.bottom<=price.top)
                && document.querySelector('#cartbar').scrollWidth<=document.querySelector('#cartbar').clientWidth;
        }"""), width
        click("[data-rm]")
        click("[data-j=o]")
        for currency in ["cny", "twd", "hkd", "usd"]:
            click(f"[data-c={currency}]")
            for bonus in ["f", "b"]:
                click(f"[data-ot={bonus}]")
                assert js("Array.from(document.querySelectorAll('.og td,.og .ca')).every(el=>el.getBoundingClientRect().right<=innerWidth)"), (width, currency, bonus)
        click("#cartb")
        assert js("document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth")
        page.keyboard.press("Escape")
        wait("!history.state?.sh && !document.querySelector('main').inert")
        for tab in ["o", "all", "mo", "n", "r", "v"]:
            click(f"[data-j={tab}]")
            assert js("document.documentElement.scrollWidth<=innerWidth")
            assert js("Array.from(document.querySelectorAll('.row .n')).every(el=>el.scrollWidth<=el.clientWidth+2)"), (width, tab)
    assert not errors, errors
    browser.close()
    print("환율 복구·통화·수수료·장바구니·분류·정렬·화면 크기 검사 통과")

