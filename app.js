// 게임 내 중국어 상품명과 한국어 표시 이름
function pnK(n) {
  let t = n.replace(/^测试-/, '').replace(/]/g, ''),
    x = [];
  t = t.replace(/\s*[（(]?\s*(\d{4})?(周年庆典|感谢庆典)\s*[)）]?$/, (m, y, e) => {
    x.push((y ? y + ' ' : '') + (e === '周年庆典' ? '주년' : '감사제'));
    return ''
  });
  t = t.replace(/[（(]?(\d{4})[)）]?/, (m, y) => {
    x.push(y);
    return ''
  });
  t = t.replace(/\s*[（(]?复刻[)）]?/, () => {
    x.push('복각');
    return ''
  }).replace(/[（(]不计月卡[)）]/, '');
  t = t.replace(/·(α|β|γ)类$/, (m, g) => {
    x.push(g);
    return ''
  }).replace(/·中坚$/, () => {
    x.push('커널');
    return ''
  }).replace(/·4星版$/, () => {
    x.push('4성');
    return ''
  });
  t = t.replace(/([αβγ])$/, (m, g) => {
    x.push(g);
    return ''
  }).replace(/-[\d-]+$/, '').trim();
  const k = PN[t];
  return k ? k + (x.length ? ' ' + x.join(' ') : '') : n
}

KR['资质凭证'] = KR['资质凭证'] || '자격 증서';
KR['桃金娘的信物'] = KR['桃金娘的信物'] || '머틀의 증표';
// 통용명은 검색에서만 사용한다. 표시 이름은 상점 번역표를 따른다.
const searchAliases = {
  '月卡':['월정액','월카','먼슬리'],
  '每月寻访组合包':['월헤헌','월헤헌팩'],
  '每月作战记录组合包':['월간 작전기록','월간 작전기록 패키지'],
  '每月资金组合包':['월간 자금','월간 자금 패키지']
};
const kn = n => esc(KR[n] || n),
  pnR = n => PK[n] || pnK(n),
  pn = n => esc(pnR(n));
const NOTE = {
  '月卡': '30일 누적 · 최대 90일',
  '新人组合包2023': '',
  '新人适应补给包': '가입 후 14일 한정',
  '新人月卡组合包': '30일 추가 · 90일 한도 제외',
  '新人特训组合包': '',
  '归航中坚寻访礼包': '커널 헤드헌팅'
};
const CHIP8 = /^(先锋|近卫|重装|狙击|术师|医疗|辅助|特种)芯片礼包$/;
const $ = s => document.querySelector(s),
  LS = (() => {
    try {
      const l = localStorage,
        k = '__t';
      l.setItem(k, 1);
      l.removeItem(k);
      return l
    } catch {
      const m = {};
      return {
        getItem: k => k in m ? m[k] : null,
        setItem: (k, v) => {
          m[k] = String(v)
        },
        removeItem: k => {
          delete m[k]
        }
      }
    }
  })();
const esc = v => String(v).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
// 저장본은 이전 버전·다른 탭과 공유한다. 잘못된 항목만 기본값으로 대체한다.
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const positive = v => Number.isFinite(v) && v > 0;
const ld = (k, d, valid) => {
    try {
      const v = JSON.parse(LS.getItem(k));
      if (v == null) return d;
      if (valid) return valid(v) ? v : d;
      if (Array.isArray(d)) return Array.isArray(v) ? v : d;
      if (record(d)) return record(v) ? v : d;
      return typeof v === typeof d ? v : d
    } catch {
      return d
    }
  },
  sv = (k, v) => {
    try {
      LS.setItem(k, JSON.stringify(v))
    } catch {}
  };
const fmt = n => Math.round(n).toLocaleString('ko-KR');

// 위안 가격, 기본 수량, 일반 추가분, 초회 추가분
const TIERS = [
  [6, 1, 0, 2],
  [30, 6, 1, 6],
  [98, 20, 4, 20],
  [198, 40, 10, 40],
  [328, 66, 24, 66],
  [648, 130, 55, 130]
];
function stoneOffer([price, base, extra, intro], first) {
  const plus = first ? intro : extra;
  return {price, base, plus, total:base + plus};
}
function storedPacks(key) {
  const rows = ld(key, []).filter(d => Array.isArray(d) && Number.isSafeInteger(d[0]) &&
    typeof d[1] === 'string' && positive(d[2]) && record(d[5]));
  return rows.length ? rows : SNAP;
}
const customPacks = () => ld('custom', []).filter(p => typeof p?.id === 'string' &&
  typeof p.name === 'string' && positive(p.price) && record(p.items));
const storedCart = () => Object.fromEntries(Object.entries(ld('cart', {}))
  .filter(([,q]) => Number.isSafeInteger(q) && q > 0));
const storedPay = fallback => ld('pay5',fallback,v=>
  [v.a,v.p].every(p => ['t','c','m'].includes(p?.kind)));
let BASEP = storedPacks('yt');
LS.removeItem('ytp');
document.addEventListener('error', e=>{
  if (e.target instanceof HTMLImageElement) e.target.remove();
},true);
const NOICO = new Set(['act24side_melding_1', 'act24side_melding_2', 'act24side_melding_3', 'act24side_melding_4']);
const ICON = n => ICO[n] && !NOICO.has(ICO[n]) ? `i/${ICO[n]}.webp` : '';
const cnt = c => c >= 10000 && c % 1000 === 0 ? (c / 10000).toLocaleString('ko-KR') + '만' : c.toLocaleString('ko-KR');
const fmtR = v => v.toLocaleString('ko-KR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

// 개별 아이콘을 제공하지 않는 장식품은 종류를 구별할 수 있는 기호로 표시한다.
function itemSymbol(n) {
  const path = /头像/.test(n) ? 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0'
    : /名片/.test(n) ? 'M2 5h20v14H2zM5 9h4v6H5zM13 10h6m-6 4h4'
    : /主题|场景/.test(n) ? 'M3 4h18v16H3zM3 17l6-7 4 5 3-3 5 6M15 8h1'
    : /家具/.test(n) ? 'M5 10V5h14v5M3 10h3v4h12v-4h3v8H3zM6 18v2m12-2v2'
    : /时装/.test(n) ? 'M8 3L2 7l3 5 2-2v11h10V10l2 2 3-5-6-4a4 4 0 0 1-8 0'
    : /凭证/.test(n) ? 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 6v3m0 3v1m0 3v2'
    : /播放器/.test(n) ? 'M9 17V5l11-2v12M9 17a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3'
    : 'M3 3h18v12l-6 6H3zM15 21v-6h6M7 8h10m-10 4h5';
  return '<svg class="itemSymbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+path+'"/></svg>';
}
function chips(items,label=kn) {
  return Object.entries(items).map(([n,c])=>{
    const src=ICON(n);
    const icon=src ? `<img src="${src}" loading="lazy" width="18" height="18" alt="">` : itemSymbol(n);
    return `<i title="${esc(n)}">${icon}${label(n)} <b>${cnt(c)}</b></i>`;
  }).join('');
}

const PULL = {
  '至纯源石': .3,
  '合成玉': 1 / 600,
  '寻访凭证': 1,
  '十连寻访凭证': 10
};
const KERN = n => /中坚/.test(n);
const kernelPulls = items => Object.entries(items).reduce((n,[item,qty]) =>
  n + (KERN(item) && item.includes('寻访凭证') ? qty * (item.includes('十连') ? 10 : 1) : 0), 0);
const GRP = n => PULL[n] != null ? '가챠' : n === '龙门币' ? '용문폐' : /作战记录/.test(n) ? '경험치' : /技巧概要/.test(n) ? '스킬 개론' : /芯片|印刻仪/.test(n) ? '칩' : /特训|技巧集|邀请函|模组|数据增补/.test(n) ? '육성권' : n === '应急理智加强剂' ? '이성' : /时装|主题|名片/.test(n) ? '꾸미기' : '재료';

const currencies = ['cny', 'twd', 'hkd', 'usd'];
let st = {
  rate: ld('rate', null, r => ['KRW','TWD','HKD','USD'].every(k=>positive(r[k]))),
  cur: ld('cur', 'twd', c => currencies.includes(c)),
  mode: ld('mode', 'g', m => m==='g' || m==='a'),
  tab: (location.hash.slice(1) || ld('tab', 'o')),
  ot: ld('ot', 'b', o => o==='f' || o==='b'),
  sorts: ld('sorts', {}),
  so: ld('so', 'e', k => ['e','n','p'].includes(k)),
  custom: customPacks(),
  sd: ld('sd', false),
  ov: ld('ov', {}),
  hide: ld('hide', []),
  pay: storedPay(null)
};
const save = () => {
  ['cur', 'mode', 'custom', 'ov', 'hide'].forEach(k => sv(k, st[k]));
  sv('tab', st.tab);
  sv('ot', st.ot);
  st.sorts[st.mode] = {so: st.so, sd: st.sd};
  sv('sorts', st.sorts);
  sv('so', st.so);
  sv('sd', st.sd)
};

// 장바구니와 구매 한도
let CART = storedCart();

function cItem(k) {
  if (k[0] === 'o') {
    const f = k.endsWith('f'),
      p = parseInt(k.slice(1)),
      T = TIERS.find(t => t[0] === p);
    if (!T) return;
    const {total} = stoneOffer(T, f);
    return {
      nm: '오리지늄 ' + total + '개' + (f ? ' (초회)' : ''),
      p,
      pu: total * .3
    }
  }
  const x = findP(k);
  return x && {
    nm: pnR(x.name),
    p: x.price,
    pu: value(x.items, 'g'),
    kernel: kernelPulls(x.items),
    pass: x.name === '月卡' ? 'regular' : x.name === '新人月卡组合包' ? 'extra' : null
  }
}

function cartL() {
  return Object.entries(CART).map(([k, q]) => {
    const c = cItem(k);
    return c && {
      k,
      q,
      ...c
    }
  }).filter(Boolean)
}
const cartYuan = items => items.reduce((sum,x) => sum + x.p * x.q, 0);
const cartTotal = (items, cur) => items.reduce((sum, x) => sum + krw(x.p, cur) * x.q, 0);
// https://prts.wiki/w/采购中心/组合包
const MONTHLY = {
  '每月寻访组合包': 1,
  '每月芯片自选组合包': 2,
  '每月资金组合包': 3,
  '每月作战记录组合包': 3,
  '每月材料自选组合包': 3
};

// 2027 신년 특별 10연. 다른 해의 같은 이름 상품에는 적용하지 않는다.
const specialRow = NEWYEAR_PACK_ROWS.find(r=>r[1]==='新年寻访组合包');
const specialId = 'y'+specialRow[0];
const specialPools = [
  'α　이네스 · 레이즈 더 썬더브링어 · 엔텔레키아',
  'β　지마 더 레이징 타이드 · 데겐블레허 · 쏜즈 더 로드스타',
  'γ　무에나 · 리드 더 플레임 섀도우 · 패신저'
];
const specialRules = [
  '특별 10연권 1장 · 선택한 유형의 6★ 3명 중 1명 확정',
  '같은 유형 2회 구매 가능 · 구매 후 변경 불가',
  '사용 기한 2/19 04:59 (한국 시간)'
];
const specialEquivalent = Math.log1p(-1/3) / Math.log1p(-.01);
const specialTicket = '신년 특별 10연 · 6★ 보장';
// 一图流는 한 상품의 세 유형을 별도 행으로 제공한다. 이전 연도 기록은 유지한다.
const specialOption = d => /^新年寻访组合包-[αβγ]类$/.test(d[1]) &&
  packStart(d[6])<specialRow[4] && specialRow[6]<packEnd(d[4]);
const atLimit = k => (CART[k]||0)>=purchaseLimit(k);

function purchaseLimit(k) {
  if (/^o[0-9]+f$/.test(k)) return 1;
  const x = PKM[k];
  if (!x || x.g === 'u') return Infinity;
  if (k===specialId || x.name==='新年寻访组合包·中坚') return 2;
  if (x.g === 'n' || x.g === 'r' || x.limited) return 1;
  if (x.name === '月卡') return 3;
  return MONTHLY[x.name] ?? Infinity;
}

function limitText(k) {
  const max = purchaseLimit(k);
  if (max === Infinity) return '';
  if (PKM[k]?.name === '月卡') return '최대 90일';
  return PKM[k]?.g === 'mo' ? `매달 ${max}회` : `${max}회 한정`;
}

function enforceLimits() {
  let changed = false;
  // Keep quantities from the former β and γ rows. The combined row reuses α's ID.
  let migrated=false;
  for(const id of ['y2027010100004','y2027010100005']){
    if(!CART[id])continue;
    CART[specialId]=(CART[specialId]||0)+CART[id];
    delete CART[id];
    migrated=true;
  }
  for (const k of Object.keys(CART)) {
    const max = purchaseLimit(k);
    if (CART[k] > max) {
      CART[k] = max;
      changed = true
    }
  }
  if (changed||migrated)sv('cart', CART);
  if (changed) {
    toast('구매 한도를 넘은 수량은 뺐습니다.', 3500);
  }
}

function canAdd(k) {
  if (!atLimit(k)) return true;
  toast(`더 담을 수 없습니다. (${limitText(k)})`);
  return false;
}
let clearedCart = null,
  undoTimer;
addEventListener('storage', e => {
  if (e.key === 'pay5') {
    st.pay = storedPay(st.pay);
    render();
    return;
  }
  if (e.key === 'custom') {
    st.custom = customPacks();
    render();
    return;
  }
  if (e.key !== 'cart' && e.key !== null) return;
  clearTimeout(undoTimer);
  clearedCart = null;
  CART = storedCart();
  render();
});

function cartCurrency(code) {
  const convert = ['twd','hkd'].includes(code) && st.pay.p.pp === 'p';
  return code.toUpperCase() + (convert ? ' → USD' : '');
}

function cartB() {
  const bar = $('#cartbar'),
    items = cartL(),
    undo = !!clearedCart;
  bar.hidden = !undo && !items.length;
  $('#cartb').hidden = undo;
  $('#cleared').hidden = !undo;
  const action = $('#resetCart');
  action.textContent = undo ? '되돌리기' : '비우기';
  action.setAttribute('aria-label', undo ? '장바구니 비우기 취소' : '장바구니 비우기');
  if (!bar.hidden && !undo) {
    const count = items.reduce((a, x) => a + x.q, 0);
    const total = st.rate ? '약 '+fmt(cartTotal(items,st.cur))+'원' : '¥'+fmt(cartYuan(items));
    $('#cartb').innerHTML = `<span>장바구니 ${count}개 · ${st.rate?cartCurrency(st.cur):'위안'}</span><b>${total}</b>`;
  }
}

function clearCart() {
  clearTimeout(undoTimer);
  if (clearedCart) {
    CART = clearedCart;
    clearedCart = null;
  } else {
    clearedCart = CART;
    CART = {};
    undoTimer = setTimeout(() => {
      clearedCart = null;
      cartB()
    }, 6500);
  }
  sv('cart', CART);
  render();
}

function changeQuantity(k, delta) {
  if (!cItem(k) || (delta > 0 && !canAdd(k))) return false;
  const next = (CART[k] || 0) + delta;
  if (next > 0) CART[k] = next;
  else delete CART[k];
  clearedCart = null;
  clearTimeout(undoTimer);
  sv('cart', CART);
  render();
  return true;
}

function cartEstimate(L, c, f, convert, summary) {
  if (!st.rate) return `<div class="ctt">${summary}</div><div class="ds">${rateStatus()}</div>`;
  const totals = currencies.map(code => [code, Math.round(cartTotal(L, code))]);
  const w = totals.find(([code]) => code === c)[1],
    [lowCode,low] = totals.reduce((best,row)=>row[1]<best[1]?row:best);
  const base = Math.round(L.reduce((sum, x) => sum + baseWon(x.p, c) * x.q, 0));
  const options = totals.map(([code, v]) => `<button data-cart-cur="${code}" aria-pressed="${code===c}">
    <span>${cartCurrency(code)}</span><b>${fmt(v)}원</b></button>`).join('');
  return `<div class="ctt">${summary}${convert?`<div><span>USD 청구액 (환전 1% 포함)</span><b>약 US$${(f*st.rate.USD/st.rate[FX[c][2]]*PPF).toFixed(2)}</b></div>`:''}
    <div><span>수수료 전</span><b>${fmt(base)}원</b></div>
    <div><span>수수료 합계</span><b>${fmt(w-base)}원</b></div>
    <div class="tt"><span>예상 합계</span><b>약 ${fmt(w)}원</b></div></div>
    <div class="compare" role="group" aria-label="장바구니 결제 통화">${options}</div>
    ${w>low?`<div class="ds">최저 ${cartCurrency(lowCode)} · ${fmt(w-low)}원 절약</div>`:''}`;
}

function cartHTML() {
  const L = cartL(),
    c = st.cur,
    sym = FX[c] ? FX[c][1] : '¥',
    fx = v => FX[c] ? (c === 'twd' ? Math.round(v).toLocaleString() : v.toFixed(2)) : Math.round(v).toLocaleString();
  if (!L.length) return '<div class="nm cartTitle">장바구니<button class="shx" aria-label="닫기">×</button></div><div class="ds">장바구니가 비어 있습니다.</div>';
  const y = cartYuan(L),
    f = L.reduce((a, x) => a + amt(x.p) * x.q, 0);
  const pulls = L.reduce((total, item) => total + item.pu * item.q, 0);
  const kernel = L.reduce((n,x) => n + (x.kernel || 0) * x.q, 0);
  const regular = L.filter(x=>x.pass==='regular').reduce((n,x)=>n+x.q*30,0);
  const extra = L.some(x=>x.pass==='extra') ? 30 : 0;
  const convert = (c === 'twd' || c === 'hkd') && st.pay.p.pp === 'p';
  const summary = `${pulls>0?`<div><span>뽑기 합계</span><b>${fP(pulls)}뽑</b></div>`:""}
    ${kernel ? `<div><span>커널 헤드헌팅</span><b>${kernel}회</b></div>` : ''}
    ${regular+extra ? `<div><span>먼슬리 카드</span><b>${regular+extra}일${extra?' (신입 30일 포함)':''}</b></div>` : ''}
    <div><span>게임 내 가격</span><b>¥${y.toLocaleString()}</b></div>
    ${FX[c]?`<div><span>${c.toUpperCase()} ${convert?'상품 합계':'결제'}</span><b>${sym}${fx(f)}</b></div>`:''}`;
  return `<div class="nm cartTitle">장바구니<button class="shx" aria-label="닫기">×</button></div>
    ${L.map(x=>{
      const name=esc(x.nm),limit=limitText(x.k);
      return `<div class="cl"><div class="cn">${name}<small>¥${x.p}${FX[c]?' · '+sym+fx(amt(x.p)):''}</small>
        ${limit?`<small>${limit}</small>`:''}</div>
        <button class="qb" data-cq="${x.k}" data-d="-1" aria-label="${name} 빼기">−</button>
        <span class="q">${x.q}</span><button class="qb" data-cq="${x.k}" data-d="1" aria-label="${name} 더하기" ${atLimit(x.k)?'disabled':''}>+</button>
        <em>${st.rate ? fmt(krw(x.p)*x.q)+'원' : '¥'+fmt(x.p*x.q)}</em></div>`;
    }).join('')}
    ${cartEstimate(L,c,f,convert,summary)}
    <div class="sb"><button id="cclr">비우기</button><button class="p" id="cok">완료</button></div>`
}

function openCart() {
  const sheet = $('#sheet');
  sheet.innerHTML = cartHTML();
  openS();
  sheet.onchange = null;
  sheet.onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.matches('.shx,#cok')) return closeSheet();
    if (btn.id === 'cclr' || (btn.dataset.d==='-1' && CART[btn.dataset.cq]===1 && cartL().length===1)) {
      closeSheet();
      return clearCart()
    }
    const {
      cartCur,
      cq,
      d
    } = btn.dataset;
    if (cartCur) {
      st.cur = cartCur;
      save();
      render()
    } else if (!cq || !changeQuantity(cq, +d)) return;
    const next = [...sheet.querySelectorAll('button')].find(b => cartCur ? b.dataset.cartCur === cartCur : b.dataset.cq === cq && b.dataset.d === d);
    (next || sheet.querySelector('.shx')).focus({
      preventScroll: true
    });
  };
}
const ADD = {
  '新人组合包2023': {
    '资质凭证': 30,
    '桃金娘的信物': 1
  }
};

// 가격 자료의 상시 칩 8종 중 실제 한정 판매 중인 직군만 사용한다.
const decemberSale = {start:1796184000000,end:1797364800000};
// The bundled row lacks a start timestamp. Its observed ID/end pair identifies this occurrence only.
const isDecemberFunds=(id,name,start,end)=>name==='月夜梦城资金箱' && (Number(start)>0
  ? Number(start)===decemberSale.start
  : Number(id)===2394948173241000 && Number(end)===1797386919763);
const decemberChip = {...decemberSale,name:'术师芯片礼包',price:30};
// 공식 공지로 확인한 판매는 공개 게임 데이터에 올라오기 전에도 유지한다.
const mergeChips=rows=>[...new Map(rows.map(s=>[s.name+'|'+s.start,s])).values()];
let chipSales = mergeChips([...ANNOUNCED_CHIP_SALES,...ld('chipSales',[decemberChip]).filter(s =>
  typeof s?.name==='string' && positive(s.price) && positive(s.start) && s.end>s.start)]);
function chipSchedule(data) {
  return (data?.recommendList || []).flatMap(row=>{
    const sale = row?.templateParam?.normalGiftParam;
    if (!sale || !CHIP8.test(sale.giftPackageName) || !(sale.price>0 && sale.showEndTs>sale.showStartTs)) return [];
    return [{name:sale.giftPackageName,price:sale.price,start:sale.showStartTs*1000,end:(sale.showEndTs+1)*1000}];
  });
}
async function refreshChipSales() {
  const now = Date.now();
  if (chipSales.some(s=>s.start<=now && now<s.end) || now-ld('chipChecked',0)<6*3600000) return;
  const data = await J('https://cdn.jsdelivr.net/gh/Kengxxiao/ArknightsGameData@master/zh_CN/gamedata/excel/shop_client_table.json');
  if (!Array.isArray(data?.recommendList) || !data.recommendList.length) return;
  // Keep ended chip sales for historical composition records, not the active shop.
  const incoming=chipSchedule(data), key=s=>s.name+'|'+s.start;
  const prior=chipSales.filter(s=>s.end<=now||incoming.some(x=>key(x)===key(s)));
  chipSales=mergeChips([...ANNOUNCED_CHIP_SALES,...prior,...incoming]);
  sv('chipSales',chipSales);
  sv('chipChecked',now);
  pastPacks = saleRecords(saleRows,Date.now());
  render();
}
// Unknown / open-ended source periods remain available; only a finite documented
// timestamp may close an offer. Every documented end is exclusive.
const packStart=t=>Number.isFinite(Number(t))&&Number(t)>0?Number(t):-Infinity;
const packEnd=t=>Number.isFinite(Number(t))&&Number(t)>0&&Number(t)<4e12?Number(t):Infinity;
const packAvailable=(d,now)=>packStart(d[6])<=now&&now<packEnd(d[4]);
const archivePackRows=(oldRows,newRows)=>[...new Map([...oldRows,...newRows].map(d=>[String(d[0])+'|'+String(d[6]??''),d])).values()];
function packs() {
  const now = Date.now();
  const coveredBySchedule=d=>specialOption(d)||SCHEDULED_PACK_ROWS.some(s=>d[1]===s[1] && packStart(d[6])<s[4] && s[6]<packEnd(d[4]));
  return [...BASEP.filter(d=>!coveredBySchedule(d)),...SCHEDULED_PACK_ROWS].flatMap(d => {
    if (!/^\d+$/.test(String(d[0])) || st.hide.includes('y'+d[0]) || (d[3]==='lmd' && d[4]>4e12)) return [];
    const chip = CHIP8.test(d[1]);
    const sale = chip ? chipSales.find(s=>s.name===d[1] && s.start<=now && now<s.end)
      : isDecemberFunds(d[0],d[1],d[6],d[4]) ? decemberSale : SCHEDULED_PACK_ROWS.includes(d) ? {start:d[6],end:d[4]} : null;
    if ((chip && !sale) || (sale ? now<sale.start || now>=sale.end : !packAvailable(d,now))) return [];
    return {
    id: 'y' + d[0],
    name: d[1],
    price: sale?.price ?? d[2],
    limited: !!sale,
    items: {
      ...d[5],
      ...(ADD[d[1]] || {})
    },
    type: d[3],
    end: sale?.end ?? d[4],
    ...(st.ov['y' + d[0]] || {})
    };
  }).concat(st.custom)
}
const findP = id => packs().find(x => x.id === id);

function setP(id, q) {
  if (id[0] === 'y') st.ov[id] = {
    ...st.ov[id],
    ...q
  };
  else Object.assign(st.custom.find(x => x.id === id) || {}, q)
}

const EXPN = {
  '基础作战记录': 200,
  '初级作战记录': 400,
  '中级作战记录': 1000,
  '高级作战记录': 2000,
  '专业干员特训装置': 333800,
  '资深干员特训装置': 495000,
  '高级资深干员特训装置': 750000,
  '专业干员特训邀请函': 150200,
  '资深干员特训邀请函': 239400,
  '高级资深干员特训邀请函': 361400
};
// 일반 계정의 경험치 환산 기준. 육성권의 경험치 가중치는 원본 통계를 유지한다.
function ivOf(name) {
  if (name === '龙门币') return .0036;
  if (/作战记录/.test(name)) return (EXPN[name] || 0) * .0036;
  return IV[name] || 0;
}

function value(items, m) {
  let v = 0;
  for (const [k, c] of Object.entries(items)) {
    if (KERN(k)) continue;
    v += m === 'g' ? (PULL[k] || 0) * c : (PULL[k] != null ? PULL[k] * 450 : ivOf(k)) * c / 135
  }
  return v
}

// 게임 내 가격을 결제 통화로 변환한 뒤 결제수단별 수수료를 반영한다.
const FX = {
  twd: [p => Math.ceil(p * 4.61 - 1e-9), 'NT$', 'TWD', 0],
  hkd: [p => Math.round(p * 115) / 100, 'HK$', 'HKD', 2],
  usd: [p => Math.round(p * 15) / 100, 'US$', 'USD', 2]
};

function amt(p, c = st.cur) {
  return FX[c] ? FX[c][0](p) : p
}

if (!st.pay) {
  const o = ld('pay4', null, record) || {
    kind: 't',
    br: 'v',
    sv: .25,
    fee: 0,
    u: false,
    pp: 'c'
  };
  if (!o.kind) {
    o.kind = (+o.fee > 0) ? 'm' : 't';
    o.br = o.u ? 'u' : 'v';
    o.sv = .25
  }
  const b = {
    kind: o.kind,
    br: o.br || 'v',
    sv: o.sv ?? .25,
    fee: o.fee || 0
  };
  st.pay = {
    a: {
      ...b,
      u: !!o.u
    },
    p: {
      ...b,
      pp: o.pp || 'c'
    }
  }
}
const BRF = {
    v: 1.1,
    v0: 1,
    m: 1,
    u: .8,
    a: 1.4
  },
  BRN = {
    v: '비자 1.1%',
    v0: '비자 1% (구형)',
    m: '마스터 1%',
    u: '유니온 0.8%',
    a: '아멕스 1.4%'
  },
  PPF = 1.01,
  TTS = 1;
const SVO = [
  ['.18', '신한·현대 0.18%'],
  ['.2', '삼성·롯데·하나 0.2%'],
  ['.25', '국민·NH·씨티 0.25%'],
  ['.3', '우리 0.3%'],
  ['f', '체크 건당 $0.5']
];
const RT = cu => FX[cu] ? 'p' : 'a';
const feeP = (rt = RT(st.cur), P = st.pay[rt]) => {
  return P.kind === 't' ? 0 : P.kind === 'c' ? +((BRF[P.br] || 0) + (P.sv === 'f' ? 0 : +P.sv || 0) + TTS).toFixed(2) : Math.min(20, Math.max(0, +P.fee || 0))
};

function hasFixed(rt, p = st.pay[rt]) {
  return p.kind === 'c' ? p.sv === 'f' : p.kind === 'm' && !!p.fixed;
}
const fixK = (rt = RT(st.cur)) => hasFixed(rt) && st.rate ? 0.5 * st.rate.KRW / st.rate.USD : 0;
const isU = () => !!st.pay.a.u;
const ali3 = (p, c = st.cur) => !FX[c] && p > 200 && !isU();

function marketRate(c) {
  return st.rate.KRW / (FX[c] ? st.rate[FX[c][2]] : 1);
}

function baseWon(p, c) {
  return amt(p, c) * marketRate(c);
}

function krw(p, cu = st.cur, pp = st.pay.p.pp) {
  if (!st.rate) return NaN;
  const f = FX[cu], rt = RT(cu);
  let v = baseWon(p, cu);
  if (ali3(p, cu)) v *= 1.03;
  if (f && cu !== 'usd' && pp === 'p') v *= PPF;
  return v * (1 + feeP(rt) / 100) + fixK(rt)
}
const cost = p => krw(p);

function sub(p) {
  const f = FX[st.cur];
  return '¥' + p + (f ? ' (' + f[1] + amt(p).toLocaleString(undefined, {
    minimumFractionDigits: f[3],
    maximumFractionDigits: f[3]
  }) + ')' : '')
}

const OPEN = new Set();
const fP = n => (Math.round(n * 10) / 10).toLocaleString('ko-KR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});
const WPS = () => cost(648) / (185 * 135),
  UT = () => cost(648) / 55.5;
const parts = e => `뽑기 ${fmt(e.pu*UT())}원 · 재료 ${fmt(e.mw)}원`;

function evl(x, m) {
  const c = cost(x.p),
    pu = value(x.items, 'g'),
    mw = Math.max(0, value(x.items, 'a') * 135 - pu * 450) * WPS(),
    tot = (x.id===specialId?specialEquivalent:pu) * UT() + (m === 'a' ? mw : 0);
  return {
    c,
    pu,
    mw,
    tot,
    u: pu > 0 ? c / pu : NaN,
    r: c > 0 && tot > 0 ? tot / c - 1 : NaN
  }
}
const tpct = r => {
  if (!Number.isFinite(r)) return '—';
  const pct = Math.abs(r) * 100;
  if (pct < .05) return '0%';
  return (r > 0 ? '+' : '−') + (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + '%';
};
const tlab = r => Math.abs(r) < .03 ? '' : '효율 ' + tpct(r),
  GOOD = r => r >= .03,
  PL = r => r >= .03 ? 'gn' : r <= -.03 ? 'ls' : '';
const NA = '<span class="na">—</span>';

function vcell(x, m) {
  const pulls = x.pu>0 ? fP(x.pu) : NA;
  if(x.id===specialId && st.rate){
    const e=evl(x,m);
    const caption=m==='a'?'환산 '+fmt(e.tot)+'원':'1뽑 '+fmt(e.u)+'원';
    return `<i>${wonPrice(x.p)}<small>${caption}</small></i><i class="p">${pulls}</i><i class="${PL(e.r)}">${tpct(e.r)}</i>`;
  }
  if (!st.rate) return `<i>${NA}</i><i class="p">${pulls}</i><i>${NA}</i>`;
  const E = evl(x, m);
  if (m === 'a') return `<i>${wonPrice(x.p)}${E.tot>0?`<small>환산 ${fmt(E.tot)}원</small>`:''}</i><i class="p">${pulls}</i><i class="${PL(E.r)}">${isNaN(E.r)?NA:tpct(E.r)}</i>`;
  return `<i>${wonPrice(x.p)}</i><i class="p">${pulls}</i><i class="${GOOD(E.r)?'gn':''}">${isNaN(E.u)?NA:fmt(E.u)+'원'}${isNaN(E.r)||!tlab(E.r)?'':`<small class="${PL(E.r)}">${tlab(E.r)}</small>`}</i>`
}

const packArt = new Map([
  ['月卡', 'card'],
  ['每月寻访组合包', 'headhunt'],
  ['每月芯片自选组合包', 'chips'],
  ['每月资金组合包', 'lmd'],
  ['每月作战记录组合包', 'records'],
  ['每月材料自选组合包', 'materials'],
  ['新人组合包2023', 'start'],
  ['新人同调补给包', 'supply'],
  ['新人寻访组合包', 'hire'],
  ['新人月卡组合包', 'monthly'],
  ['新人养成组合包', 'growth'],
  ['新人特训组合包', 'train'],
  ['新人家具组合包', 'decor'],
  ['新人适应补给包', 'adapt'],
  ['归航定制礼盒', 'return'],
  ['归航适应礼盒', 'choice'],
  ['归航中坚寻访礼包', 'kernel'],
]);

// Actual official seasonal banners. Focal positions select their package art for the small
// thumbnail; the detail panel uses the whole banner at its intrinsic ratio.
const EVENT_PACK_ART = new Map([
  ['新年寻访组合包·中坚', {src:'i/events/newyear-kernelpack.webp',focus:'65% center',width:1000,height:321}],
  ['罗德岛新年组合包', {src:'i/events/newyear-rhodespack.webp',focus:'29% center',width:1200,height:385}],
  ['高级特训组合包', {src:'i/events/newyear-rhodespack.webp',focus:'76% center',width:1200,height:385}],
  [specialRow[1], {src:'i/events/newyear-specialpack.webp',focus:'center',width:1200,height:385}],
  ['时光缝具资金箱', {src:'i/events/pack-2027-01-05.webp',focus:'84% center',width:1560,height:500}],
  // 칩 패키지는 같은 이름으로 다시 팔리므로 날짜가 적힌 이 배너는 이번 판매 기간에만 쓴다.
  ...(Date.now()<Date.parse('2027-01-19T04:00:00+08:00') ? [['术师芯片礼包', {src:'i/events/pack-2027-01-05.webp',focus:'17% center',width:1560,height:500}]] : []),
]);
// Verified artwork for existing shop products; calculator/catalog semantics stay unchanged.
const OFFICIAL_PACK_ART = new Set(['supply','train','growth','decor','chips','lmd','records','materials','card','headhunt','start','monthly','hire']);
const officialPackArtwork = name => {
  const seasonal=EVENT_PACK_ART.get(name);
  if(seasonal)return seasonal.src;
  const cover=packArt.get(name);
  return OFFICIAL_PACK_ART.has(cover)?'i/official-pack/'+cover+'-back.png':'';
};
function packageRow(x, mode) {
  const cover = x.g !== 'u' && packArt.get(x.name);
  const seasonal = x.g !== 'u' && EVENT_PACK_ART.get(x.name);
  const official = x.g !== 'u' && officialPackArtwork(x.name);
  const art = official ? `<button type="button" class="packArt packOfficialThumb${seasonal?' packEventThumb':''}" data-pack-view="${esc(x.id)}" aria-label="${esc(pn(x.name))} 상품 상세" title="상품 상세" style="--cover:url('${official}')${seasonal?';--event-pack-focus:'+seasonal.focus:''}"></button>` : cover ? `<i class="packArt" aria-hidden="true" style="--cover:url('i/pack-${cover}.webp')"></i>` : '';
  const op = OPEN.has(x.id);
  const info = segs([x.sp, x.e, x.id===specialId?'α·β·γ 택 1 · 총 2회':'', x.d ? `<span class="nt">${x.d}</span>` : '']);
  const items = op ? chipsD(x) : x.ch;
  return `<div class="row${op?' open':''}" data-x="${x.id}" aria-expanded="${op}">
    <div class="n"><div>${art}<button class="expand" aria-expanded="${op}">
      <span>${x.nm}<svg class="cv" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></span>${x.cn}
    </button></div><small>${info}</small></div>
    <div class="v">${vcell(x,mode)}${adb(x.id)}</div>
    <div class="ic">${items}</div>
  </div>`;
}
const segs = a => {
  a = a.filter(Boolean);
  return a.map(t => `<span class="sg">${t}</span>`).join(' ')
};
const adb = k => {
  const n = CART[k] || 0,
    name = PKM[k]?.nm || esc(cItem(k)?.nm || '상품');
  return `<i class="ad">${n?`<button class="ca" data-rm="${k}" aria-label="${name} 하나 빼기">−</button><span class="qty">${n}</span>`:''}<button class="ca${n?' on':''}" data-ck="${k}" ${atLimit(k)?`disabled title="${limitText(k)}"`:""} aria-label="${name} 담기${n?', 현재 '+n+'개':''}">＋</button></i>`;
};
const a3m = p => ali3(p) ? '<span class="a3"> +3%</span>' : '';
const md = d => {
  const kst = new Date(d.getTime() + 9 * 3600000);
  return `${kst.getUTCMonth()+1}/${kst.getUTCDate()}`;
};
const TABN = {
  o: '오리지늄',
  all: '판매 중',
  a: '한정',
  mo: '월간',
  w: '주간',
  p: '상시',
  n: '신입',
  r: '복귀',
  u: '내 패키지',
  past: '판매 기록',
  s: '스킨',
  v: '환산표'
};

let PKREADY = false,
  PKSRC = '';

function payLine() {
  const rt = RT(st.cur),
    P = st.pay[rt];
  return `<span class="pl">${{t:'트래블',c:'신용·체크',m:'직접 입력'}[P.kind]} 수수료</span><span class="pi on">${feeP(rt)}%${fixK(rt)?' + 건당 $0.5':''}</span><u>변경</u>`
}
const VGRP = ['가챠', '육성권', '칩', '재료', '경험치', '스킬 개론', '용문폐', '이성', '꾸미기'];
const VGN = {
  '가챠': '뽑기 재화',
  '육성권': '육성권·특훈',
  '칩': '칩',
  '재료': '재료·기타',
  '경험치': '작전기록 (경험치)',
  '스킬 개론': '스킬 개론',
  '용문폐': '용문폐',
  '이성': '이성 회복',
  '꾸미기': '스킨'
};
let VQ = '', tierFilter = 'all';
let saleRows = SNAP, pastPacks = [];
const tiers = new Map(Object.entries(MATERIALS).flatMap(([tier,names])=>names.map(n=>[n,tier])));
const tickets = {'高级材料提货券':'3','特级材料提货券':'4','稀有材料提货券':'5'};
const training = {};
for (const [star,prefix,level] of [[4,'专业',70],[5,'资深',80],[6,'高级资深',90]]) {
  const add = (suffix,label,note,order) => {
    training[prefix+'干员'+suffix] = {title:star+'성 '+label, note, order:order*10+star};
  };
  add('特训邀请函','정예화권','미정예·1정 → 2정 1레벨',0);
  add('特训装置','특훈 장치',`2정 → 최대 ${level}레벨`,1);
  add('技巧集','스킬 컬렉션','2정 · 7레벨 이상 스킬 1개 → 3마',2);
}
const chipGuide = {
  '自助芯片组印刻仪':'직군 1개 선택 · 칩셋 8개 + 칩 5개',
  '自助芯片印刻仪':'직군 1개 선택 · 칩 5개',
  '芯片助剂':'칩셋 2개와 합성 → 듀얼 칩 1개'
};
const classNames = '뱅가드, 가드, 디펜더, 스나이퍼, 캐스터, 메딕, 서포터, 스페셜리스트';
function materialGroup(n) {
  return tiers.get(n) || (tickets[n] ? 'ticket' : 'other');
}
function itemNote(n) {
  if (training[n]) return training[n].note;
  if (chipGuide[n]) return chipGuide[n];
  if (tickets[n]) return `T${tickets[n]} 정예 재료 중 1개 선택`;
  if (tiers.has(n)) return 'T'+tiers.get(n);
  if (/作战记录/.test(n)) return '경험치 '+fmt(EXPN[n]);
  return '';
}


function vItems() {
  const U = new Set([...tiers.keys(), ...Object.keys(tickets), ...Object.keys(training),
    ...Object.keys(chipGuide), ...Object.keys(EXPN), ...Object.keys(IV).filter(n=>CLR.test(n))]);
  BASEP.forEach(d => Object.keys(d[5]).forEach(n => U.add(n)));
  Object.values(ADD).forEach(o => Object.keys(o).forEach(n => U.add(n)));
  return Object.keys(IV).filter(n => U.has(n) && KR[n] && !KERN(n) && ivOf(n) > 0 && !(ICO[n] && NOICO.has(ICO[n])))
}
const CLS = '先锋|近卫|重装|狙击|术师|医疗|辅助|特种',
  CLR = new RegExp('^(' + CLS + ')(双芯片|芯片组|芯片)$'),
  CLN = {
    '双芯片': '직군 듀얼 칩',
    '芯片组': '직군 칩셋',
    '芯片': '직군 칩'
  };
let VG = 'all';

function vEntries() {
  const E = [],
    seen = {};
  for (const n of vItems()) {
    const m = n.match(CLR);
    if (m) {
      const k = 'cls' + m[2];
      if (!seen[k]) {
        seen[k] = {
          k,
          ns: [],
          kr: CLN[m[2]],
          zh: m[2],
          rep: n
        };
        E.push(seen[k])
      }
      seen[k].ns.push(n)
    } else E.push({
      k: n,
      ns: [n],
      kr: training[n]?.title || KR[n],
      zh: n,
      rep: n
    })
  }
  return E
}
// https://arknights.wiki.gg/wiki/Shop#Outfit
const outfits = [
  [15, '일러스트 · SD'],
  [18, '이펙트'],
  [21, 'Live2D'],
  [24, 'Live2D + 전용 보이스'],
  [27, 'Live2D 2종 + 전용 보이스']
];

function outfitValues(query) {
  const key = query.toLowerCase().replace(/라투디|live\s*2d|라이브\s*(?:2d|투디)/g, 'live2d').replace(/더빙|음성/g, '보이스').replace(/^(\d+)돌$/, '$1');
  const rows = outfits.filter(row => [...row, '스킨', '时装'].join(' ').toLowerCase().includes(key));
  if (!rows.length) return '';
  return `<div class="skins"><div class="vth"><span>스킨</span><span>뽑</span><span>원화</span></div>
    ${rows.map(([n,title])=>`<div class="vr">
      <div class="n"><b class="stoneCost"><img src="${ICON('至纯源石')}" alt="순오리지늄 " width="18" height="18">${n}</b> ${title}</div>
      <span class="s">${fP(n*.3)}뽑</span><span class="w">${st.rate ? fmt(cost(648)*n/185)+'원' : NA}</span></div>`).join('')}</div>`;
}

function tierTabs() {
  const options = [['all','전체'],['ticket','수령권'],...Object.keys(MATERIALS).map(t=>[t,'T'+t]),['other','기타']];
  return `<div class="tierTabs" role="group" aria-label="재료 등급">${options.map(([t,label])=>
    `<button data-tier="${t}" aria-pressed="${tierFilter===t}">${label}</button>`).join('')}</div>`;
}

function valueInfo(e, current, custom) {
  const n = e.rep, tier = tickets[n];
  const unique = map => [...new Set(e.ns.flatMap(k => map.get(k) || []))];
  const live = unique(current);
  const zh = e.ns.length > 1 ? '' : `<span class="zh" lang="zh-CN">${esc(e.zh)}</span>`;
  const title = `${esc(e.kr)}${n==='龙门币'?' 1만':''} ${zh}`;
  const note = itemNote(n);
  const more = [];
  if (training[n]) more.push(KR[n]);
  if (n.includes('技巧集')) more.push('훈련 중인 스킬에는 못 씀');
  if (chipGuide[n] && n.startsWith('自助')) more.push(classNames);
  if (tier) more.push(`<button class="tierLink" data-tier="${tier}">T${tier} 재료 목록 · ${MATERIALS[tier].length}종 보기 →</button>`);
  if (live.length) more.push('판매 중 · '+live.join(' · '));
  const mine = unique(custom);
  if (mine.length) more.push('내 패키지 · '+mine.join(' · '));
  const label = title + (note ? `<small>${note}</small>` : '');
  return more.length ? `<details><summary>${label}</summary><small>${more.join('<br>')}</small></details>` : label;
}

function vlist() {
  const wps = WPS(), q = VQ.trim().toLowerCase(), key = searchKey(q);
  const index = packs => {
    const map = new Map();
    for (const p of packs) for (const n of Object.keys(p.items)) {
      if (!map.has(n)) map.set(n, []);
      map.get(n).push(pn(p.name));
    }
    return map;
  };
  const visible = packs();
  const current = index(visible.filter(p=>p.id.startsWith('y')));
  const custom = index(visible.filter(p=>!p.id.startsWith('y')));
  const it = vEntries().filter(e => {
    const n=e.rep, group=GRP(n);
    if (VG!=='all' && group!==VG) return false;
    if (VG==='재료' && tierFilter!=='all' && materialGroup(n)!==tierFilter) return false;
    if (!q) return true;
    return [e.kr,...e.ns.flatMap(itemKeywords)].some(word=>searchKey(word).includes(key));
  });
  let h = '';
  for (const g of VGRP) {
    const A = it.filter(e => GRP(e.rep) === g).sort((a, b) => {
      if (g==='육성권') return (training[a.rep]?.order??99)-(training[b.rep]?.order??99);
      if (g==='재료') {
        const rank = n => tickets[n] ? 6 : Number(tiers.get(n)||0);
        if (rank(a.rep)!==rank(b.rep)) return rank(b.rep)-rank(a.rep);
      }
      return ivOf(b.rep)-ivOf(a.rep);
    });
    if (!A.length) continue;
    const hints = {'가챠':'커널 제외','경험치':'경험치 1 = 용문폐 1'};
    const heading = `<div class="vh">${VGN[g]}${hints[g]?` <small>${hints[g]}</small>`:''}</div>`;
    let rows = '';
    for (const e of A) {
      const n = e.rep, gc = PULL[n] != null;
      const sv = ivOf(n) * (n==='龙门币'?10000:1);
      const w = gc ? PULL[n] * 450 * wps : sv * wps;
      const icon = ICON(n) ? `<img src="${ICON(n)}" loading="lazy" width="24" height="24" alt="">` : '<span style="flex:0 0 24px"></span>';
      rows += `<div class="vr">${icon}<div class="n">${valueInfo(e,current,custom)}</div>
        <span class="s">${gc?'—':sv<10?sv.toFixed(2):fP(sv)}</span><span class="w">${st.rate ? (w<100?w.toFixed(1):fmt(w))+'원' : NA}</span></div>`;
    }
    if (VG==='all' && !q && g==='재료') {
      h += '<button class="tierLink browseMaterials" data-tier="all">재료 보기 · 수령권, T1~T5 →</button>';
    } else h += heading + rows;
  }
  const skins = VG === '꾸미기' || (VG === 'all' && q) ? outfitValues(q) : '';
  const heading = h ? '<div class="vth"><span>아이템</span><span>이성</span><span>원화</span></div>' : '';
  return (VG==='재료'?tierTabs():'') + ((skins + heading + h) || '<p class="hint">검색 결과가 없습니다.</p>');
}

function vtab() {
  const r = st.rate;
  const wps = WPS(),
    E = vEntries(),
    gs = VGRP.filter(g => g === '꾸미기' || E.some(e => GRP(e.rep) === g));
  return `${r?`<div class="bx">이성 1 ≈ <span class="hi">${wps.toFixed(2)}원</span> <small>(1트럭 기준)</small></div>`:''}
  <input class="vq" id="vq" type="search" placeholder="아이템명 · 한국어 / 中文" aria-label="아이템 검색" value="${esc(VQ)}">
  <div class="vgs">${[['all','전체'],...gs.map(g=>[g,VGN[g].replace(/ \(.*\)$/,'')])].map(([g,t])=>`<button data-vg="${g}" aria-pressed="${VG===g}" class="${VG===g?'on':''}">${t}</button>`).join('')}</div>
  <div id="vl">${vlist()}</div>`
}

/* 상품 한 건의 결제액 비교. 합계는 장바구니에서 상품별로 계산한다. */
const bill = (p, c) => (FX[c]?.[1] || '¥') + amt(p, c).toLocaleString('ko-KR', {
  minimumFractionDigits: FX[c]?.[3] || 0,
  maximumFractionDigits: 2
});
const currencyNames = {cny:'위안', twd:'대만달러', hkd:'홍콩달러', usd:'미국달러'};

function renderRates() {
  const current = st.cur;
  $('#cur').innerHTML = currencies.map(c => {
    const rate = st.rate && baseWon(648, c) / 648;
    return `<button data-c="${c}" aria-pressed="${c===current}" class="${c===current?'on':''}">
      <b>${c.toUpperCase()}</b><small>${currencyNames[c]}</small>
      <strong>${rate ? fmtR(rate)+'원' : '—'}</strong></button>`;
  }).join('');
  $('#pay').innerHTML = payLine();
  const note = $('#feeNote');
  if (current === 'cny') note.textContent = isU() ? '알리페이 3% 면제 중' : '알리페이는 ¥200 넘으면 3% 추가';
  else if (current === 'usd') note.textContent = '';
  else if (st.pay.p.pp === 'p') note.textContent = '페이팔 환전 · USD 청구 (+1%)';
  else note.textContent = '';
}

function paypalDifference(price, settings = st.pay.p) {
  const amount = baseWon(price, st.cur) * (1 + feeP('p', settings) / 100);
  const fixed = hasFixed('p', settings) ? .5 * marketRate('usd') : 0;
  return Math.round(amount * PPF + fixed) - Math.round(amount + fixed);
}
function rateStatus() {
  return rateFailed ? '환율 조회 실패' : '환율 조회 중…';
}
function wonPrice(price) {
  if (!st.rate) return NA;
  return `<span class="price">${fmt(cost(price))}원</span>`;
}

function originiumTable() {
  const first = st.ot === 'f';
  const rows = TIERS.map(tier => {
    const {price, base, plus, total} = stoneOffer(tier, first);
    const pulls = total * .3;
    const label = plus ? `기본 ${base}개, ${first?'초회':'추가'} ${plus}개, 총 ${total}개` : `${base}개`;
    const name = price === 648 && !first;
    const key = 'o' + price + (first ? 'f' : '');
    return `<tr data-stone="${price}">
      <td><div class="product"><img src="${ICON('至纯源石')}" width="34" height="34" alt="">
        <span class="stoneInfo" title="${label}">
          <span class="offer${plus?'':' single'}" style="--offer:url('i/offer-${total}.webp')" aria-hidden="true"></span>
          <b class="amount" aria-label="${label}"><span class="pieces">${base}${plus?`<span>+${plus}</span>`:'개'}</span><span class="sum">${total}개</span>${name?'<span class="truckLabel"> · 1트럭</span>':''}</b>
          <small>¥${price}<span class="normalBill">${FX[st.cur]?' ('+bill(price,st.cur)+')':a3m(price)}</span></small></span></div></td>
      <td>${wonPrice(price)}<small class="mobileBill">${FX[st.cur]?bill(price,st.cur):a3m(price)}</small></td><td>${fP(pulls)}</td>
      <td>${st.rate ? fmt(cost(price)/pulls)+'원' : NA}</td><td>${adb(key)}</td>
    </tr>`;
  }).join('');
  return `<table class="og"><thead><tr><th>기본 + 추가</th><th>예상가</th><th>뽑</th><th>1뽑</th><th aria-label="수량"></th></tr></thead><tbody>${rows}</tbody></table>`;
}

let filterOpen = false;

const searchKey = text => String(text ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/헤드헌팅/g,'헤헌');
const itemAliases = {
  '至纯源石':'돌 순돌', '寻访凭证':'헤헌권 단챠권 1뽑', '十连寻访凭证':'헤헌권 10연권 10뽑 10연차',
  '龙门币':'용폐', '应急理智加强剂':'이성약'
};
function itemKeywords(n) {
  const words = [n,KR[n],itemAliases[n],itemNote(n),training[n]?.title];
  const star = training[n]?.title.slice(0,2);
  if (star) {
    const alias = n.includes('技巧集') ? '3마권' : n.includes('特训装置') ? '만렙권' : '2정권';
    words.push(star+alias);
    if (n.includes('技巧集')) words.push('스킬 10레벨 마스터리 3단계');
  }
  if (n.includes('技巧概要')) words.push('스킬북');
  if (n.includes('作战记录')) words.push('작전기록 경카');
  return words;
}
function matchesPack(query, name, items, price, day, group) {
  if (!query) return true;
  if (/^¥?\d+(?:위안)?$/.test(query)) return Number(query.replace(/\D/g,''))===price;
  const words = [name, pnR(name), TABN[group], ...(searchAliases[name]||[]), ...(SALE_EVENTS[day]||[])];
  if(name===specialRow[1] && (day==='2027-01-01'||!day))words.push(...specialPools,'알파','베타','감마','신년 특별 10연');
  if (name.includes('月卡') && name!=='月卡') words.push('월카','월정액','먼슬리 카드');
  const hit = w=>searchKey(w).includes(query);
  return words.some(hit) || Object.keys(items).some(n=>hit(pastLabel(n)) || itemKeywords(n).some(hit));
}

const inSales = x => !['n','r','u'].includes(x.g);
const limitedDay = x => x.g==='a' ? pastPacks.find(p=>p.name===x.name && p.end>Date.now())?.day : undefined;

function filterProducts() {
  if ($('#pastRows')) return updatePast();
  const query = searchKey($('#find').value);
  $('#list').classList.toggle('searching', !!query);
  let count = 0;
  for (const row of document.querySelectorAll('#list [data-x]')) {
    const x = PKM[row.dataset.x];
    row.hidden = !matchesPack(query,x.name,x.items,x.p,query && limitedDay(x),x.g);
    if (!row.hidden) count++;
  }
  const empty = $('#empty');
  if (empty) {
    empty.hidden = count>0;
    const more = $('#searchSales');
    if (more) more.hidden = count>0 || !Object.values(PKM).some(x=>
      inSales(x) && matchesPack(query,x.name,x.items,x.p,limitedDay(x),x.g));
  }
}

function toggleSearch(open) {
  filterOpen = open;
  $('#findBox').hidden = !open;
  $('#search').setAttribute('aria-expanded', open);
  if (open) $('#find').focus();
  else {
    $('#find').value = '';
    filterProducts()
  }
}
$('#search').onclick = () => toggleSearch(!filterOpen);
function closeSearch() {
  toggleSearch(false);
  $('#search').focus({preventScroll:true});
}
$('#endFind').onclick = closeSearch;
$('#find').oninput = filterProducts;
$('#find').onkeydown = e => {
  if (e.key==='Escape' && !e.isComposing) {
    e.preventDefault();
    closeSearch();
  }
};


function category(pack) {
  if (!pack.id.startsWith('y')) return 'u';
  if (pack.name === '月卡') return 'mo';
  if (pack.type === 'return' || pack.name.startsWith('归航')) return 'r';
  return ({
    newbie: 'n',
    activity: 'a',
    chip: 'a',
    monthly: 'mo',
    weekly: 'w'
  })[pack.type] || 'p';
}

// 가격은 낮은 순, 뽑기 수와 효율은 높은 순이 기본이다. 값이 없는 항목은 항상 마지막에 둔다.
function compareProducts(a, b) {
  const field = st.so === 'p' ? 'p' : st.so === 'n' ? 'pu' : 'r';
  const missing = x => !Number.isFinite(x[field]) || (field === 'pu' && x.pu === 0);
  if (missing(a) !== missing(b)) return missing(a) ? 1 : -1;
  const delta = field === 'p' ? a.p - b.p : b[field] - a[field];
  const tie = field === 'r' ? a.p - b.p : b.r - a.r;
  return (delta || tie || 0) * (st.sd ? -1 : 1);
}

function productSections(mode) {
  const products = [];
  for (const pack of packs()) {
    const g = category(pack),
      name = pack.name;
    const cn = name === '新人组合包2023' ? '新人组合包' : pnR(name) !== name ? name : '';
    const product = {
      id: pack.id,
      name,
      g,
      limited: pack.limited,
      p: pack.price,
      items: pack.items,
      nm: pn(name),
      cn: cn ? `<span class="shopName" lang="zh-CN">${esc(cn)}</span>` : '',
      sp: sub(pack.price) + a3m(pack.price),
      e: Number.isFinite(packEnd(pack.end)) ? koreaTime(pack.end)+' 종료' : '',
      d: g === 'mo' && MONTHLY[name] ? `매달 ${MONTHLY[name]}회` : NOTE[name],
      ch: pack.id===specialId?chips(pack.items,()=>specialTicket):chips(pack.items),
      pu: value(pack.items, 'g')
    };
    // 환율 수신 전에는 결제 통화당 구성 가치로 순서만 잡는다. 원화·효율은 환율 수신 후 표시한다.
    product.r = st.rate ? evl(product,mode).r
      : (pack.id===specialId?specialEquivalent*(mode==='g'?1:450/135):value(pack.items,mode)) / (amt(pack.price) * (ali3(pack.price) ? 1.03 : 1)) || NaN;
    products.push(product);
  }
  PKM = Object.fromEntries(products.map(x => [x.id, x]));
  products.sort(compareProducts);
  const sections = {
    o: []
  };
  for (const group of ['all', 'a', 'mo', 'w', 'p', 'n', 'r', 'u']) {
    const list = products.filter(x => group === 'all' ? inSales(x) : x.g === group);
    if (list.length) sections[group] = list;
  }
  sections.s = [];
  sections.past = [];
  sections.v = [];
  return sections;
}

let eventTimer, nextEventChange = Infinity, lastEventClock = Date.now();
function scheduleEventChange() {
  const now = Date.now();
  clearTimeout(eventTimer);
  const times = [...EVENT_WINDOWS,...PICKUPS,...OUTFIT_SALES,...NEWYEAR_ANNOUNCEMENTS,decemberSale,...chipSales].flatMap(s=>[s.start,s.end])
    .concat(announcedAt,Object.values(OFFICIAL_BULLETIN_ENDS),[...BASEP,...SCHEDULED_PACK_ROWS].flatMap(d=>[packStart(d[6]),packEnd(d[4])]));
  // The existing skin countdown floors remaining whole days (minimum one).
  // Re-render on the first millisecond where that visible day count changes.
  for (const g of OUTFIT_SALES.filter(g=>g.start<=now&&now<g.end)) {
    const days=Math.floor((g.end-now)/86400000);
    if(days>1)times.push(g.end-days*86400000+1);
  }
  lastEventClock=now;
  nextEventChange = Math.min(...times.filter(t=>Number.isFinite(t)&&t>now));
  if (Number.isFinite(nextEventChange)) {
    eventTimer = setTimeout(checkEventTime, Math.min(nextEventChange-now, 2147483647));
  }
}
function checkEventTime() {
  const now=Date.now();
  if (now>=nextEventChange || now<lastEventClock) {
    pastPacks = saleRecords(saleRows,now);
    render();
  } else scheduleEventChange();
}
addEventListener('pageshow',checkEventTime);
addEventListener('focus',checkEventTime);
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden) checkEventTime();
});

function koreaTime(ms) {
  const date = new Date(ms+9*3600000);
  return (date.getUTCMonth()+1)+'/'+date.getUTCDate()+' '+date.toISOString().slice(11,16);
}

function portrait(name) {
  const key = PICKUP_FACES.get(name);
  return key ? `<img src="i/events/face-${key}.webp" alt="" title="${esc(name)}" width="34" height="34" loading="lazy">` : '';
}
function lineup(stars, names) {
  const list = names.split(' · ').map(name=>`<span>${portrait(name)}${esc(name)}</span>`);
  return `<div class="rank"><b>${stars}★</b><div>${list.join('')}</div></div>`;
}

const EVENT_DESCRIPTION={
 '2026-12-23':{title:'영롱한 소원 이벤트 안내',krSource:'https://ark-kr-static-online-1300509597.yo-star.com/announce/Android/announcement/1447.html',source:'https://ak.hypergryph.com/news/0782',published:'12/23',text:['기념 PV 누적 조회수가 목표를 넘을 때마다 특집/길시용월, 바니바니 무드등, 토끼 선물 상자, 작전기록 같은 보상이 풀립니다.','12/23 22:00 전에 만든 계정에는 아미야의 감사 편지가 우편으로 옵니다. 우편은 10일 뒤에 사라집니다.']},
 '2026-12-16':{title:'SideStory 허락받지 못한 땅 복각',krSource:'https://ark-kr-static-online-1300509597.yo-star.com/announce/Android/announcement/1279.html',source:'https://ak.hypergryph.com/news/4912',published:'12/11',text:['메인 1-10을 클리어하면 참여할 수 있습니다. 복각이라 예전 스테이지 진행도와 첫 클리어 보상 기록이 그대로 이어집니다.','스테이지: 12/16 05:00 ~ 12/26 05:00. 교환소: 12/30 05:00까지.','이벤트 보상은 하늘 생활 전시회에서 받습니다. 컬럼비아 대탈출, 공중선실 점검표 같은 콘텐츠도 열립니다.']}
};
const NOTICE_DETAIL={
 'newyear-kernel':['처음 나오는 6성은 커널 대상 중 아직 없는 오퍼레이터로 확정입니다. 전부 갖고 있으면 대상 중 한 명이 랜덤으로 나옵니다.','다른 헤드헌팅과 천장을 공유하지 않습니다.'],
 'newyear-login':['1일 용문폐 30,000·이성 농축액 1개 / 2일 공개모집 허가증 5개·칩 첨가제 1개 / 3일 스킬개론 1권 30개·합성옥 200개.','4일 신년 기념 풍선 가구·스킬개론 2권 20개 / 5일 가구 부품 300·중급 작전기록 20 / 6일 순금 20·모듈 데이터 칩 1 / 7일 긴급채용권 5·스킬개론 3권 8.'],
 'newyear-unowned':['첫 6★ 미보유 오퍼레이터 확정 · 전원 보유 시 무작위','출시부터 진실 너머 600미터까지의 표준 헤드헌팅 대상 · 천장 별도'],
 'newyear-kernelpack':['68위안 · 2번까지 구매 가능 · 커널 10연차 허가증 1장'],
 'newyear-specialpack':['¥168 · α·β·γ 택 1 · 총 2회',specialRules[0],...specialPools,...specialRules.slice(1)],
 'newyear-rhodespack':['패키지마다 구성이 다릅니다. 로도스 198위안: 순오리지늄 51, 10연차 허가증 1, 합성옥 2,100, 모듈 데이터 칩 4. 고급 특훈 168위안: 5성 초대장 2, 6성 초대장 1.']
};
const noticeArt = k => 'i/events/'+(['2026-12-23','2026-12-16','skin-test23','skin-test18','skin-test14'].includes(k)?'kr-':'')+k+'.webp';
function articleDate(d){return d.slice(5).replace('-','/')}
function noticeMeta(a){return a.title==='허락받지 못한 땅 · 복각'?'12/11':'12/21'}
function renderShopNotices(groups,annual,now) {
  const skins = $('#skinSales'), notices = $('#upcomingSales');
  skins.hidden = !groups.length;
  if (skins.hidden) skins.open=false;
  $('#skinCount').textContent=groups.reduce((n,g)=>n+g.items.length,0)+'종';
  $('#skinSaleList').innerHTML=groups.map(g=>`
    <article class="outfitGroup" data-skin-group="${g.key}" data-bulletin-item="${g.key}" data-label="${({'skin-test23':'테스트 컬렉션\n신규 의상 판매','skin-test18':'테스트 컬렉션\nPart.1','skin-test14':'테스트 컬렉션\nPart.2','skin-epoque62':'시대 컬렉션\n신규 의상 판매'})[g.key]||g.title}" data-date="${g.key==='skin-epoque62'?'12/16':'12/23'}">
      <div class="outfitBanner">
        <h3>${g.key==='skin-epoque62'?'시대 컬렉션':'테스트 컬렉션'} · ${g.type==='신규'?'기간 한정 판매':'기간 한정 재판매'}</h3>
        <img src="${noticeArt(g.key)}" alt="${esc(g.title)} 공식 판매 배너" decoding="async">
        <p class="noticeTime"><b>중섭 판매 기간:</b> ${koreaTime(g.start)} ~ ${koreaTime(g.end)} (한국 시간)</p>
      </div>
      <div class="outfitRows">${g.items.map(([operator,name,price,note,korean])=>`
        <div class="outfitRow"><div><b>${esc(korean||name)}</b><span>${esc(operator)} · <span lang="zh-CN">${esc(name)}</span></span>${note&&note!=='기존 판매가 기준'?`<small>${esc(note)}</small>`:''}</div>
          <span class="outfitPrice"><img src="${ICON('至纯源石')}" alt="순오리지늄" width="18" height="18"> <b>${price}</b></span>
        </div>`).join('')}</div>
      <p class="articleSource"><a href="${g.source}" target="_blank" rel="noopener noreferrer">중국 공식 공지 원문 ↗</a></p>
    </article>`).join('');
  notices.hidden=!annual.length;
  if (notices.hidden) notices.open=false;
  $('#noticeCount').textContent=annual.length+'건';
  $('#annualList').innerHTML=annual.map((a,i)=>`
    <article class="annualNotice" data-bulletin-item="notice-${esc(a.key||a.start)}-${esc(a.title)}" data-label="${esc(a.title)}" data-date="${noticeMeta(a)}">
      <h3>${esc(a.title)} ${a.start>now?'개방 예정':'안내'}</h3>
      ${a.key?`<img src="${noticeArt(a.key)}" alt="" loading="lazy">`:''}
      <div class="noticeText">
        ${a.sections?a.sections.map(x=>`<section class="packNoticeSection"><h4>${esc(x.title)}</h4><p class="noticeTime"><b>판매 기간:</b> ${koreaTime(x.start)} ~ ${koreaTime(x.end)} (한국 시간)</p><p>${esc(x.desc.replace(' (게임 데이터)',''))}</p></section>`).join(''):`<p class="noticeTime"><b>기간:</b> ${koreaTime(a.start)} ~ ${koreaTime(a.end)} (한국 시간)</p><p>${esc(a.desc.replace(' (게임 데이터)','').replace(' (공식 배너)',''))}</p>${(NOTICE_DETAIL[a.key]||[]).map(t=>`<p>${esc(t)}</p>`).join('')}`}
        <p class="articleSource"><a href="${a.source}" target="_blank" rel="noopener noreferrer">중국 공식 공지 원문 ↗</a></p>
      </div>
    </article>`).join('');
}
let bulletinSelection='event', bulletinInvoking=null;
const bulletinItems={};
function chooseNotice(key,type){if(type)bulletinSelection=type;const nav=$('#bulletinList'),left=nav.scrollLeft,top=nav.scrollTop;bulletinItems[bulletinSelection]=key;syncBulletinPanel();nav.scrollTop=top;nav.scrollLeft=0;$('#bulletinDialog').dataset.mobileView='detail';nav.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});$('#bulletinDialog .bulletinBody').scrollTop=0;}
$('#bulletinBackList').onclick=()=>{$('#bulletinDialog').dataset.mobileView=$('#bulletinDialog').dataset.mobileView==='list'?'detail':'list';};
function stepMobileNotice(direction){
 const buttons=[...$('#bulletinList').querySelectorAll('[data-notice-choice]')];
 const idx=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'),next=buttons[(idx+direction+buttons.length)%buttons.length];
 if(next)chooseNotice(next.dataset.noticeChoice,next.dataset.noticeType);
}
$('#mobileNoticePrev').onclick=()=>stepMobileNotice(-1);
$('#mobileNoticeNext').onclick=()=>stepMobileNotice(1);
let noticeTouch=null;
const mobileBody=$('#bulletinDialog .bulletinBody');
mobileBody.addEventListener('touchstart',e=>{if(e.touches.length===1)noticeTouch=[e.touches[0].clientX,e.touches[0].clientY];else noticeTouch=null;},{passive:true});
mobileBody.addEventListener('touchend',e=>{if(!noticeTouch||e.changedTouches.length!==1)return;const [x,y]=noticeTouch;noticeTouch=null;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5&&matchMedia('(max-width:680px)').matches)stepMobileNotice(dx<0?1:-1);},{passive:true});
$('#bulletinList').onclick=e=>{const b=e.target.closest('[data-notice-choice]');if(b)chooseNotice(b.dataset.noticeChoice,b.dataset.noticeType);};
function syncBulletinPanel() {
  const targets={event:'#eventDetail',pickup:'#pickups',skin:'#skinSales',notice:'#upcomingSales'};
  const active=targets[bulletinSelection]||targets.event;
  let has=false;
  for(const sel of new Set(Object.values(targets))) {
    const el=$(sel), chosen=sel===active;
    const filled=sel==='#eventDetail'?!!el.innerHTML:sel==='#pickups'?!!el.dataset.pools:sel==='#skinSales'?!!el.querySelector('.outfitRow'):!!el.querySelector('.annualNotice');
    el.hidden=!(chosen&&filled);
    if(el.tagName==='DETAILS') el.open=chosen&&filled;
    if(chosen&&filled) has=true;
  }
  $('#bulletinEmpty').textContent='현재 표시할 일정이 없습니다.';
  $('#bulletinEmpty').hidden=has;
  const types=[bulletinSelection];
  const items=types.flatMap(type=>[...$(targets[type]).querySelectorAll('[data-bulletin-item]')].map(el=>({el,type}))).sort((a,b)=>b.el.dataset.date.localeCompare(a.el.dataset.date,'en',{numeric:true})||((a.el.dataset.label.includes('신년 기념 출석')?-2:a.el.dataset.label.includes('동심')?-1:0)-(b.el.dataset.label.includes('신년 기념 출석')?-2:b.el.dataset.label.includes('동심')?-1:0)));
  const categoryItems=items.filter(x=>x.type===bulletinSelection).map(x=>x.el);
  let key=bulletinItems[bulletinSelection];
  if(!categoryItems.some(el=>el.dataset.bulletinItem===key))key=categoryItems[0]?.dataset.bulletinItem;
  bulletinItems[bulletinSelection]=key;
  for(const {el:item,type} of items)item.hidden=type!==bulletinSelection||item.dataset.bulletinItem!==key;
  const nav=$('#bulletinList');
  nav.innerHTML=items.map(({el,type})=>{
    const [month,day]=(el.dataset.date||'/').split('/');
    return `<button data-notice-choice="${el.dataset.bulletinItem}" data-notice-type="${type}" aria-pressed="${type===bulletinSelection&&el.dataset.bulletinItem===key}"><time aria-label="${esc(month)}월 ${esc(day)}일"><b>${esc(day)}</b><small>${esc(month)}월</small></time><span class="noticeLabel">${esc(el.dataset.label||'')}</span></button>`;
  }).join('');
  nav.hidden=!items.length;
  const selectedIndex=items.findIndex(x=>x.type===bulletinSelection&&x.el.dataset.bulletinItem===key);
  $('#mobileNoticePrev').disabled=items.length<2;$('#mobileNoticeNext').disabled=items.length<2;

  const labels={event:'현재 이벤트',pickup:'현재 픽업',skin:'현재 판매 스킨',notice:'이벤트 · 상점 일정'};
  $('#bulletinTitle').textContent=labels[bulletinSelection];
  $('#bulletinDialog').querySelectorAll('[data-bulletin-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bulletinMode===bulletinSelection));
}
function openBulletin(kind,invoker) {
  const dialog=$('#bulletinDialog');
  const fromGallery=$('#mobileScheduleDialog').open;
  if(fromGallery)$('#mobileScheduleDialog').close();
  bulletinSelection=kind;dialog.dataset.mobileView='detail';
  if(invoker?.dataset.slideKey)bulletinItems[kind]=invoker.dataset.slideKey;
  if(!dialog.open) {
    bulletinInvoking=fromGallery?$('#moreTools summary'):invoker;
    dialog.showModal();
  }
  renderEvent(st.tab,!!$('#packGroups [data-j=a]'));
  dialog.querySelector('[data-close-dialog]').focus({preventScroll:true});
  const chosen=$('#bulletinList [aria-pressed=true]');if(chosen&&chosen.offsetParent)chosen.scrollIntoView({block:'nearest',inline:'nearest'});
}
document.addEventListener('click',e=>{
  const mode=e.target.closest('[data-bulletin-mode]');
  if(mode){bulletinSelection=mode.dataset.bulletinMode;$('#bulletinDialog').dataset.mobileView='detail';renderEvent(st.tab,!!$('#packGroups [data-j=a]'));$('#bulletinList').scrollTop=0;$('#bulletinDialog .bulletinBody').scrollTop=0;mode.focus({preventScroll:true});return;}
  const b=e.target.closest('[data-bulletin]');
  if(b)openBulletin(b.dataset.bulletin,b);
  const close=e.target.closest('[data-close-dialog]');
  if(close)close.closest('dialog').close();
});
$('#bulletinDialog').addEventListener('close',()=>{
  bulletinSelection='event';
  renderEvent(st.tab,!!$('#packGroups [data-j=a]'));
  bulletinInvoking?.focus({preventScroll:true});
  bulletinInvoking=null;
});
for(const id of ['bulletinDialog','characterDialog','mobileScheduleDialog','skinDetailDialog']) {
 const dialog=$('#'+id);
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}
let lobbySlideKey='';

// 끝이 없는 스킨 목록. 카드를 복제하지 않고 지나간 카드의 자리만 반대쪽으로 옮겨
// 처음과 끝이 한 줄로 이어진다. 끌기, 휠, 버튼, 방향키가 같은 위치 값을 쓴다.
function bindSkinRail(track){
 const cards=[...track.children],n=cards.length,buttons=track.parentElement.querySelectorAll('[data-skin-page]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let step=0,visible=1,pos=skinPage,target=pos,frame=0,drag=null,wheel=null,skipClick=false;
 const mod=x=>((x%n)+n)%n,loops=()=>n>visible;
 function paint(){
  const at=loops()?mod(pos):0;
  cards.forEach((card,i)=>{
   const slot=i-at<=-1?i-at+n:i-at;
   card.style.transform=slot===i?'':'translate3d('+(slot-i)*step+'px,0,0)';
   if(slot<visible+2||slot>n-3)card.querySelector('.officialSkinPortrait').loading='eager';
  });
 }
 function stop(){cancelAnimationFrame(frame);frame=0;}
 function glide(to){
  stop();target=to;skinPage=mod(to);
  const from=pos,distance=Math.abs(to-from),duration=Math.min(900,300+110*distance);let began=null;
  if(reduced.matches||distance<.001){pos=target=mod(to);paint();return;}
  frame=requestAnimationFrame(function tick(now){
   if(!track.isConnected)return;
   began??=now;
   const k=Math.min(1,(now-began)/duration);
   pos=from+(to-from)*(1-Math.pow(1-k,3));
   if(k<1)frame=requestAnimationFrame(tick);else{frame=0;pos=target=mod(to);}
   paint();
  });
 }
 const nudge=delta=>{if(loops())glide((frame?target:Math.round(pos))+delta);};
 // 짧게 밀어도 한 장은 넘어가고, 빠르게 밀면 속도만큼 여러 장이 이어서 지나간다.
 const landing=(from,speed,moved)=>{const to=Math.round(pos+speed*260);return to===Math.round(from)&&moved?to+Math.sign(pos-from):to;};
 track.addEventListener('pointerdown',e=>{
  skipClick=false;
  if(!loops()||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
  const caught=frame&&Math.abs(target-pos)>.1;
  stop();
  drag={id:e.pointerId,x:e.clientX,from:pos,origin:caught?target:Math.round(pos),caught,locked:false,trail:[[e.timeStamp,e.clientX]]};
 });
 track.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.locked){
   if(Math.abs(dx)<6)return;
   drag.locked=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging');
  }
  drag.trail.push([e.timeStamp,e.clientX]);
  while(drag.trail.length>2&&e.timeStamp-drag.trail[0][0]>100)drag.trail.shift();
  pos=drag.from-dx/(step*(track.currentCSSZoom||1));paint();
 });
 function release(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;track.classList.remove('dragging');
  skipClick=d.locked||d.caught;
  if(!d.locked){glide(d.origin);return;}
  const [t,x]=d.trail[0],last=d.trail.at(-1);
  const speed=cancel||e.timeStamp-last[0]>80?0:-(last[1]-x)/(step*(track.currentCSSZoom||1))/Math.max(8,last[0]-t);
  glide(landing(d.from,speed,!cancel&&Math.abs(pos-d.from)*step>=Math.min(50,step*.16)));
 }
 track.addEventListener('pointerup',e=>release(e));
 track.addEventListener('pointercancel',e=>release(e,true));
 // 손가락은 누른 카드가 먼저 잡고 있다가 목록으로 넘어온다. 그때 카드가 놓는 신호는 끝이 아니다.
 track.addEventListener('lostpointercapture',e=>{if(e.target===track)release(e,true)});
 track.addEventListener('pointerleave',e=>{if(drag&&!drag.locked)release(e,true)});
 track.addEventListener('click',e=>{if(skipClick&&e.detail){skipClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 track.addEventListener('dragstart',e=>e.preventDefault());
 track.addEventListener('wheel',e=>{
  const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.shiftKey?e.deltaY:0;
  if(!raw||!loops()||drag)return;
  e.preventDefault();stop();
  if(wheel)clearTimeout(wheel.timer);else wheel={from:pos};
  pos+=raw*(e.deltaMode===1?16:1)/step;paint();
  wheel.timer=setTimeout(()=>{const from=wheel.from;wheel=null;if(track.isConnected&&!drag)glide(landing(from,0,Math.abs(pos-from)>.12));},130);
 },{passive:false});
 track.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||!loops())return;
  e.preventDefault();
  if(e.key==='Home'||e.key==='End'){const base=Math.round(pos),gap=mod((e.key==='Home'?0:n-1)-base);glide(base+(gap>n/2?gap-n:gap));}
  else nudge(e.key==='ArrowLeft'?-1:1);
 });
 track.addEventListener('focusin',e=>{
  const i=cards.indexOf(e.target.closest('.skinShopCard'));
  if(i<0||!loops()||!e.target.matches(':focus-visible'))return;
  const slot=mod(i-Math.round(frame?target:pos));
  if(slot>=visible)nudge(slot===n-1?-1:slot-visible+1);
 });
 track.addEventListener('scroll',()=>{track.scrollLeft=0;});
 buttons.forEach(b=>b.onclick=()=>nudge(Number(b.dataset.skinPage)));
 new ResizeObserver(()=>{
  if(!track.isConnected||!track.clientWidth)return;
  const gap=parseFloat(getComputedStyle(track).columnGap)||0;
  step=parseFloat(getComputedStyle(cards[0]).width)+gap;visible=Math.max(1,Math.round((track.clientWidth+gap)/step));
  buttons.forEach(b=>b.disabled=!loops());
  paint();
 }).observe(track);
}
// One transform rail; dragging and settling share the same coordinate space.
// The first/last clones are visual only. Reset is invisible after arrival.
function bindLobbyRail(box,track,cards,selected){
 const slides=[...track.children],n=slides.length;
 let pos=n>1?selected+1:0,drag=null,moving=false,timer=0,settleTimer=0,skipClickUntil=0,hover=false;
 let width=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(n>1){
  const clone=el=>{const c=document.createElement('div');c.className='lobbySlide';c.innerHTML=el.innerHTML;c.inert=true;c.setAttribute('aria-hidden','true');return c};
  track.prepend(clone(slides[n-1]));track.append(clone(slides[0]));
 }
 const active=()=>n===1?0:(pos-1+n)%n;
 function update(){
  lobbySlideKey=cards[active()].key;
  slides.forEach((b,i)=>{b.tabIndex=i===active()?0:-1;b.setAttribute('aria-hidden',String(i!==active()));});
  box.dataset.activeSlide=String(active());
 }
 function paint(x=0,transition=false){
 track.style.transition=transition&&!reduced.matches?'transform 480ms cubic-bezier(.22,.66,.25,1)':'none';
 track.style.transform='translate3d('+(-pos*width+x)+'px,0,0)';
 }
 function canAuto(){
  return box.isConnected&&box.getClientRects().length&&n>1&&!document.hidden&&!reduced.matches&&!hover&&!drag&&!moving&&
   !['bulletinDialog','characterDialog','skinDetailDialog','arkSceneDialog','themeGalleryDialog'].some(id=>$('#'+id)?.open)&&
   !box.matches(':focus-within:has(:focus-visible)');
 }
 function schedule(){
  clearTimeout(timer);
  if(!track.isConnected||n<2)return;
  timer=setTimeout(()=>{if(!track.isConnected)return;if(canAuto())go(1);else schedule();},6200);
 }
 function finish(){
  if(!moving)return;
  clearTimeout(settleTimer);moving=false;
  if(pos===0)pos=n;else if(pos===n+1)pos=1;
  paint();update();schedule();
 }
 function go(delta){
  if(n<2||moving||!width)return;
  pos+=delta;moving=true;paint(0,true);
  if(reduced.matches){finish();return;}
  settleTimer=setTimeout(finish,480);
 }
 function jump(index){
  if(moving||!width)return;
  pos=n>1?index+1:0;moving=true;paint(0,true);
  if(reduced.matches){finish();return;}
  settleTimer=setTimeout(finish,480);
 }
 track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')finish()});
 track.addEventListener('pointerdown',e=>{
  if(moving||n<2||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,t:performance.now(),locked:false};
  clearTimeout(timer);paint();
 });
 track.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.locked){
   if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;schedule();return;}
   if(Math.abs(dx)<6)return;
   drag.locked=true;track.setPointerCapture(e.pointerId);track.classList.add('rail-dragging');
  }
  e.preventDefault();drag.dx=Math.max(-width,Math.min(width,dx));paint(drag.dx);
 },{passive:false});
 function release(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;track.classList.remove('rail-dragging');
  if(!d.locked){schedule();return;}
  skipClickUntil=performance.now()+450;
  const dist=Math.abs(d.dx),speed=dist/Math.max(1,performance.now()-d.t);
  const delta=!cancel&&(dist>=width*.18||(dist>22&&speed>.42))?(d.dx<0?1:-1):0;
  go(delta);
 }
 track.addEventListener('pointerup',e=>release(e));
 track.addEventListener('pointercancel',e=>release(e,true));
 track.addEventListener('lostpointercapture',e=>{if(e.target===track)release(e,true)});
 track.addEventListener('pointerleave',e=>{if(drag&&!drag.locked&&e.pointerType==='mouse')release(e,true)});
 track.addEventListener('click',e=>{if(performance.now()<skipClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
 track.addEventListener('dragstart',e=>e.preventDefault());
 track.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();if(e.key==='Home'||e.key==='End')jump(e.key==='Home'?0:n-1);else go(e.key==='ArrowLeft'?-1:1);
 });
 box.querySelectorAll('[data-carousel-dir]').forEach(b=>b.onclick=()=>go(Number(b.dataset.carouselDir)));
 const enter=e=>{if(e.pointerType==='mouse'){hover=true;clearTimeout(timer)}};
 const leave=e=>{if(e.pointerType==='mouse'){hover=false;schedule()}};
 box.addEventListener('pointerenter',enter);box.addEventListener('pointerleave',leave);
 // Observe the actual viewport, not rail content, so only real resizes reset.
 const observer=new ResizeObserver(()=>{if(!track.isConnected)return;const w=box.clientWidth;if(!w||w===width)return;if(moving)finish();width=w;paint();update();schedule();});observer.observe(box);
 width=box.clientWidth;paint();update();schedule();
 box._disposeRail=()=>{clearTimeout(timer);clearTimeout(settleTimer);observer.disconnect();box.removeEventListener('pointerenter',enter);box.removeEventListener('pointerleave',leave)};
}
function renderLobbyCarousel(events,pools,tab,limited){
 const box=$('#eventBanner'),cards=[
  ...events.map(e=>({key:'event-'+e.day,kind:'event',art:noticeArt(e.day),name:e.name,end:e.end,rerun:e.rerun,packages:e.packages})),
  ...pools.map(p=>({key:'pool-'+p.day,kind:'pickup',art:p.art||'i/events/pickup-'+p.day+'.webp',name:p.title,end:p.end}))
 ];
 box.hidden=!cards.length;
 syncEmptyMobileSchedule(cards.length);
 $('#smallEventTitle').hidden=true;

 const signature=JSON.stringify(cards.map(c=>[c.key,c.end,c.packages&&limited&&tab!=='a']));
 if(box.dataset.signature===signature)return;
 box._disposeRail?.();
 box.dataset.signature=signature;
 if(!cards.length){box.replaceChildren();lobbySlideKey='';return;}
 const selected=Math.max(0,cards.findIndex(c=>c.key===lobbySlideKey));
 box.innerHTML=`<div class="lobbyTrack" tabindex="0" aria-label="이벤트 및 픽업 배너">${cards.map(c=>{
  const media='<div class="lobbyMedia"><img src="'+esc(c.art)+'" alt="" draggable="false"></div>';
  const body=media+`<span class="lobbyMeta"><strong>${c.rerun?'<em>복각</em>':''}${esc(c.name)}</strong><small>${koreaTime(c.end)} 종료</small></span>`;
  return c.packages&&limited&&tab!=='a'?`<a class="lobbySlide" data-slide-key="${c.key}" href="#a" aria-label="${esc(c.name)} 한정 패키지 보기">${body}</a>`:`<button class="lobbySlide eventOpen" data-slide-key="${c.key}" data-bulletin="${c.kind}" aria-label="${esc(c.name)} 공지 열기">${body}</button>`;
 }).join('')}</div>${cards.length>1?`<button class="lobbyPrev" data-carousel-dir="-1" aria-label="이전 배너">‹</button><button class="lobbyNext" data-carousel-dir="1" aria-label="다음 배너">›</button>`:''}`;
 const track=box.querySelector('.lobbyTrack');
 bindLobbyRail(box,track,cards,selected);
}

const compactSchedule=matchMedia('(max-width:899px), (max-width:1079px) and (orientation:portrait), (max-height:450px)');
function restoreSchedule(){
 const box=$('#eventBanner'), panel=$('#schedule');
 if(box.parentElement!==panel)panel.prepend(box);
}
$('#shopNoticeMenu').onclick=e=>{dismissTools();e.stopPropagation();openBulletin('notice',$('#moreTools summary'));};
function syncEmptyMobileSchedule(count){
 const modal=$('#mobileScheduleDialog'),gallery=$('#mobileScheduleGallery'),existing=gallery.querySelector('.noCurrentSchedule');
 if(!modal.open||count){existing?.remove();return;}
 if(!existing){const message=document.createElement('p');message.className='noCurrentSchedule';message.textContent='현재 진행 중인 이벤트·픽업이 없습니다.';gallery.append(message);}
}
$('#mobileScheduleMenu').onclick=()=>{
 dismissTools();
 const modal=$('#mobileScheduleDialog');
 $('#mobileScheduleGallery').append($('#eventBanner'));
 modal.showModal();
 syncEmptyMobileSchedule($('#eventBanner').querySelectorAll('.lobbySlide').length);
};
$('#mobileScheduleGallery').addEventListener('click',e=>{if(e.target.closest('a.lobbySlide'))$('#mobileScheduleDialog').close();});
$('#mobileScheduleDialog').addEventListener('close',()=>{
 $('#mobileScheduleGallery .noCurrentSchedule')?.remove();restoreSchedule();
 if(compactSchedule.matches&&!$('#bulletinDialog').open)$('#moreTools summary').focus({preventScroll:true});
});
compactSchedule.addEventListener('change',e=>{if(!e.matches&&$('#mobileScheduleDialog').open)$('#mobileScheduleDialog').close();});
function renderEvent(tab, limited) {
  scheduleEventChange();
  const now = Date.now();
  const active = item => item.start <= now && now < item.end;
  const event = EVENT_WINDOWS.find(active);
  const pools = PICKUPS.filter(active);
  const skinGroups = OUTFIT_SALES.filter(active);
  let annual = now >= announcedAt ? NEWYEAR_ANNOUNCEMENTS.filter(a=>now<a.end) : [];
  const newyearPacks=annual.filter(a=>a.key==='newyear-rhodespack');
  if(newyearPacks.length){annual=annual.filter(a=>a.key!=='newyear-rhodespack');annual.push({...newyearPacks[0],title:'신년 한정 패키지',end:Math.max(...newyearPacks.map(x=>x.end)),sections:newyearPacks});}
  if (now>=Date.parse('2026-12-26T04:00:00+08:00') && now<Date.parse('2026-12-30T04:00:00+08:00')) annual.unshift({
    key:'2026-12-16',title:'허락받지 못한 땅 · 복각',start:Date.parse('2026-12-16T04:00:00+08:00'),
    end:Date.parse('2026-12-30T04:00:00+08:00'),source:'https://ak.hypergryph.com/news/4912',
    desc: now < Date.parse('2026-12-26T04:00:00+08:00') ? '스테이지 12/26 05:00 마감 · 상점 12/30 05:00 마감' : '스테이지 종료 · 교환소 12/30 05:00 마감'
  });
  const panel=$('#schedule');
  if($('#jn').nextElementSibling!==panel)$('#jn').after(panel);
  panel.hidden=false;
  renderShopNotices(skinGroups,annual,now);
  $('#schedule').dataset.pickupCount=String(pools.length);
  $('#schedule').dataset.skinCount=String(OUTFIT_SALES.filter(active).reduce((n,g)=>n+g.items.length,0));
  $('#schedule').dataset.noticeCount=String(annual.length);
  $('#eventDetail').innerHTML=EVENT_WINDOWS.filter(active).map(e=>{
    const meta=EVENT_DESCRIPTION[e.day];
    return `<article class="eventDetailCard" data-bulletin-item="event-${e.day}" data-label="${esc(meta?.title||e.name)}" data-date="${meta?.published||articleDate(e.day)}">
      <h3>${esc(meta?.title||e.name)}</h3>
      <img src="${noticeArt(e.day)}" alt="" loading="lazy">
      
      <p class="noticeTime"><b>중섭 이벤트 기간:</b> ${koreaTime(e.start)} ~ ${koreaTime(e.end)} (한국 시간)</p>
      ${(meta?.text||[]).map((t,i)=>`<p>${i===0?'<b>이벤트 설명:</b> ':''}${esc(t)}</p>`).join('')}
      ${meta?.source?`<p class="articleSource">${meta.krSource?`<a href="${meta.krSource}" target="_blank" rel="noopener noreferrer">${e.day==='2026-12-16'?'한국 초회 공식 공지':'한국 공식 공지'} ↗</a> · `:''}<a href="${meta.source}" target="_blank" rel="noopener noreferrer">중국 공식 공지 원문 ↗</a></p>`:''}</article>`;
    }).join('');
  if(!event) $('#eventDetail').innerHTML='';
  renderLobbyCarousel(EVENT_WINDOWS.filter(active),pools,tab,limited);

  const details = $('#pickups');
  details.hidden = !pools.length;
  if (details.hidden) details.open = false;
  // 통화나 수량을 바꿔도 열린 목록과 키보드 초점을 유지한다.
  const key = pools.map(p=>p.day).join(',');
  if (details.dataset.pools !== key) {
    details.dataset.pools = key;
    const labels = pools.map(p=>p.label || p.six);
    $('#pickups summary').setAttribute('aria-label','현재 픽업 '+labels.join(' · '));
    $('.poolNames').textContent = labels.join(' · ');
    $('.poolFaces').innerHTML = pools.flatMap(p=>p.six.split(' · ').filter(Boolean)).map(portrait).join('');
    $('#pickups summary b').textContent = labels.length>1 ? `픽업 ${labels.length}종` : '현재 픽업';
    $('#pickups summary em').textContent = labels[0] || '';
    $('#pickupList').innerHTML = pools.map(p=>`
      <div class="pool" data-pool="${p.day}" data-bulletin-item="pool-${p.day}" data-label="${esc(p.title)}" data-date="${articleDate(p.day)}">
        <div class="poolHead">
          <h3>${p.title} 개최 안내</h3>
          <img loading="lazy" src="${esc(p.detailArt||p.art||'i/events/pickup-'+p.day+'.webp')}" alt="">
          <section class="poolFacts"><div class="poolPeriod"><strong>헤드헌팅 기간</strong><small>${koreaTime(p.start)} ~ ${koreaTime(p.end)}<br>한국 시간</small></div><div class="operators">${p.summary?'<p>'+esc(p.summary)+'</p>':lineup(6,p.six)+lineup(5,p.five)}</div></section>
        </div>
        ${p.day==='2026-12-16'?'<p>6성이 나오면 50%로 내스티, 5성이 나오면 50%로 케언이나 재신타입니다. 픽업 6성이 150번 연속으로 안 나오면 그다음 6성은 내스티로 확정됩니다.</p><p class="articleSource"><a href="https://ak.hypergryph.com/news/4912" target="_blank" rel="noopener noreferrer">중국 공식 공지 원문 ↗</a></p>':''}
      </div>`).join('');
  }
  syncBulletinPanel();
}

function renderNav(tab, sections) {
  const groups = $('#packGroups');
  const keys = Object.keys(sections).filter(k=>!['o','past','v'].includes(k));
  const active = keys.includes(tab);
  groups.hidden = !active;
  $('#packages').hidden = !keys.length;
  if (groups.dataset.keys !== keys.join(',')) {
    groups.dataset.keys = keys.join(',');
    groups.innerHTML = keys.map(k=>`<button data-j="${k}">${TABN[k]}</button>`).join('');
  }
  for (const button of document.querySelectorAll('#jn button,#packGroups button')) {
    const selected = button.id === 'packages' ? active : button.dataset.j === tab;
    button.classList.toggle('on',selected);
    button.setAttribute('aria-pressed',selected);
  }
}

function render() {
  const r = st.rate;
  $('#crl').textContent = r ? '' : rateFailed ? '연결 실패' : '불러오는 중';
  if (r && r.t) {
    const d = new Date(r.d || r.t), t = new Date(r.t);
    $('#crl').innerHTML = '<span class="rateBasis" title="환율 기준일 · '+ '마지막 갱신 '+koreanRateTime(t)+' (한국 시간)">'+(rateFailed?'저장본 ':'')+md(d)+'</span>'
  }
  $('#pkt').textContent = PKSRC;
  document.querySelectorAll('#mode button').forEach(b => b.classList.toggle('on', b.dataset.m === st.mode));
  const m = st.mode,
    SEC = productSections(m);
  enforceLimits();
  let h = r ? '' : `<div class="bx" role="status">${rateStatus()}${rateFailed?' <button class="inlineAction" id="rateRetry">다시 시도</button>':''}</div>`;
  let tab = st.tab === 'mc' ? 'mo' : st.tab;
  if (!Object.hasOwn(SEC, tab)) {
    tab = tab==='a' && SEC.all ? 'all' : 'o';
    if (PKREADY) {
      st.tab = tab;
      history.replaceState(history.state, '', '#'+tab)
    }
  }
  renderEvent(tab, SEC.a);
  $('.ph h2').textContent = ({
    all:'판매 중인 패키지', v:'아이템 환산표', o:TABN.o, u:TABN.u, past:TABN.past, s:TABN.s
  })[tab] || TABN[tab] + ' 패키지';
  const basis = $('#packBasis');
  basis.hidden = !r || ['o','v','past','s'].includes(tab);
  $('.ph h2').hidden = !basis.hidden;
  $('#find').placeholder = tab==='past' ? '이벤트·패키지·구성품·위안 가격' : '상품명·구성품·위안 가격';
  $('#find').setAttribute('aria-label',$('#find').placeholder);
  $('#mode').style.display = ['o','v','past','s'].includes(tab) ? 'none' : '';
  $('#ots').style.display = tab === 'o' ? '' : 'none';
  document.querySelectorAll('#ots button').forEach(b => b.classList.toggle('on', b.dataset.ot === st.ot));
  document.title = (tab === 'o' ? '' : TABN[tab] + ' · ') + '명일방주 환율 계산기 · 중국 서버 · 비리비리';
  if (tab === 'o') h += originiumTable();
  else if (tab === 'v') h += vtab();
  else if (tab === 'past') h += pastPage();
  else if (tab === 's') h += skinShopPage();
  else {
    const so = st.so || 'e',
      UP = {
        p: 1,
        n: 0,
        e: m === 'a' ? 0 : 1
      },
      sb = (k, t) => `<button data-so="${k}" class="${so===k?'on':''}">${t}${so===k?`<span class="ar">${UP[k]^st.sd?'↑':'↓'}</span>`:''}</button>`;
    if (r) basis.innerHTML = `1트럭 기준 1뽑 <span class="hi">${fmt(UT())}원</span>`;
    h += `<div class="row thg"><div class="n">상품</div><div class="v"><i>${sb('p','예상가')}</i><i class="p">${sb('n','뽑')}</i><i>${sb('e',m==='a'?'효율':'1뽑')}</i><i class="ad" aria-label="수량"></i></div></div>` + SEC[tab].map(x=>packageRow(x,m)).join('') + `<div id="empty" role="status" hidden>검색 결과가 없습니다.${tab==='all'?'':'<button class="inlineAction" id="searchSales">판매 중에서 검색</button>'}</div>`;
  }
  renderNav(tab, SEC);
  const editingValue = tab==='v' && document.activeElement?.id==='vq';
  const selection = editingValue && [$('#vq').selectionStart,$('#vq').selectionEnd];
  const panelList = $('#list'), previousPanelTab = panelList.dataset.renderedTab, previousPanelScroll = panelList.scrollTop;
  panelList.innerHTML = h;
  panelList.dataset.renderedTab = tab;
  if(tab==='s'){
    const track=$('#list .skinShopGrid');
    if(track?.firstElementChild)bindSkinRail(track);
  }

  if (editingValue) {
    $('#vq').focus({preventScroll:true});
    $('#vq').setSelectionRange(...selection);
  }

  $('#search').hidden = ['o', 'v', 's'].includes(tab);
  if ($('#search').hidden && filterOpen) toggleSearch(false);
  else if (filterOpen && tab!=='past') filterProducts();
  renderRates();
  document.querySelectorAll('main .seg button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  cartB();
  if (getComputedStyle(panelList).overflowY === 'auto') panelList.scrollTop = previousPanelTab === tab ? previousPanelScroll : 0;
  if (!$('#sbg').hidden && $('#sheet .cartTitle')) $('#sheet').innerHTML = cartHTML();
  refreshExpiryViews();
}
function refreshExpiryViews(){
  syncAssistant();
  const d=$('#skinDetailDialog');
  if(d?.open&&d.dataset.activeSkinKey){
    const items=activeSkinItems(),key=d.dataset.activeSkinKey,signature=items.map(i=>i.key).join(',');
    if(!items.some(i=>i.key===key)){d._skinStopMotion?.();d.close();}
    else if(signature!==d.dataset.activeSkinKeys)openSkinDetail(key);
  }
  const sheet=$('#sheet'),preview=sheet?.dataset.activePackId;
  if(preview&&!$('#sbg').hidden&&sheet.querySelector('.officialPackPreview')&&!findP(preview))hideSheet();
  window.OfficialBulletin?.refreshTime?.();
}

function paypalNotice() {
  return '페이팔 결제창 → <b>사용 가능한 통화 옵션</b>에서 변경';
}

function openHelp() {
  const sections = [
    ['1위안당 원화', '¥648 결제 금액(원) ÷ 648<br>상품 예상가와 장바구니에는 수수료 포함'],
    ['페이팔 통화 옵션', 'USD로 뜨면 '+paypalNotice()+'<br><b>TWD·HKD</b> 카드사 환율<br><b>USD</b> 페이팔 환율 + 환전 수수료 1%'],
    ['통화별 가격', '위안 가격 × 비리비리 배율<br><b>TWD</b> ×4.61 (건별 정수 올림)<br><b>HKD</b> ×1.15 · <b>USD</b> ×0.15 (소수 둘째 자리 반올림)<br>예: ¥30 → NT$139 · HK$34.50 · US$4.50<br>알리페이는 한 번에 ¥200을 넘으면 전체 금액의 3% 추가'],
    ['카드 수수료', '<b>트래블</b> 0%<br><b>신용·체크</b> 브랜드 + 카드사 수수료 + 환율 차이 약 1%<br><b>청구액으로 계산</b> 실제 청구된 금액으로 수수료율 계산'],
    ['1뽑과 1트럭', '1뽑 = 합성옥 600개 또는 일반 헤드헌팅 허가증 1장<br>1트럭 = 일반 ¥648 상품 · 순오리지늄 185개 · 55.5뽑<br>커널 허가증은 뽑기 수와 효율에서 제외'],
    ['패키지 효율', '효율(%) = (환산 가치 ÷ 예상가 − 1) × 100<br><b>뽑기만</b> 일반 뽑기 재화만 계산<br><b>재료 포함</b> 재료 가치까지 계산<br>재료 가치는 一图流 기준 (순오리지늄 1개 = 이성 135)'],
    ['신년 특별 10연 (α·β·γ)', '효율 환산 · 목표 확률 1/3 ≈ 단독 픽업 1% 기준 40.3뽑'],
    ['장바구니와 한도', '수수료는 상품마다 따로 결제하는 기준<br>초회 오리지늄 금액별 1회 · 먼슬리 카드 3장(90일)까지<br>게임에서 이미 산 횟수와 남은 먼슬리 카드 기간은 반영 안 됨'],
    ['스크린샷 추가', '1. 상품명, 가격, 구성품, 수량이 보이게 캡처<br>2. 오른쪽 위 메뉴 → <b>스크린샷 추가</b> 또는 Ctrl+V<br>3. 인식 결과 확인 후 <b>목록에 추가</b><br>클립보드 자동 인식은 새로고침하면 꺼짐<img class="helpExample" src="i/guide/package-example.png" alt="중국 서버 상점 패키지 상세 화면 예시" loading="lazy">'],
  ];
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="nm helpTitle">사용법<button type="button" class="shx" aria-label="닫기">×</button></div>
    <div class="help help--guide"><div class="helpTopicList">${sections.map(([title,body],i)=>`<details name="help-topic" ${i===0?'open':''}><summary>${title}</summary><p>${body}</p></details>`).join('')}</div></div>
    <div class="sb helpActions"><button type="button" class="p" id="pok">닫기</button></div>`;
  sheet.onchange = null;
  sheet.onclick = e => {
    if (e.target.closest('button')) closeSheet()
  };
  openS();
}

const med = a => {
  // 숫자 문자열이 섞여도 중앙 두 값을 더할 때 문자열이 이어 붙지 않게 한다.
  a = a.map(x => typeof x === 'string' ? Number(x) : x).filter(positive).sort((x,y) => x-y);
  const n = a.length;
  return n ? (n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0
};
const publicData = (url,ms=8000) => fetch(url, {
  credentials:'omit', referrerPolicy:'no-referrer',
  signal: AbortSignal.timeout?.(ms)
});
const J = u => publicData(u).then(r => r.ok ? r.json() : null).catch(() => null);
const FZ = d => J(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.min.json`).then(j => j && j.usd && {
  KRW: j.usd.krw,
  CNY: j.usd.cny,
  TWD: j.usd.twd,
  HKD: j.usd.hkd,
  _d: Date.parse(j.date)
});
const FR = d => J(`https://api.frankfurter.dev/v1/${d}?base=USD&symbols=KRW,CNY,HKD`).then(j => j && {
  ...j.rates,
  _d: Date.parse(j.date)
});
const ER = () => J('https://open.er-api.com/v6/latest/USD').then(j => j && {
  ...j.rates,
  _d: j.time_last_update_unix * 1000
});

function usdMed(L, all = 1) {
  L = L.filter(Boolean);
  const o = {};
  for (const k of ['KRW', 'CNY', 'TWD', 'HKD']) o[k] = med(L.map(x => x[k]));
  return o.KRW && o.CNY && (!all || o.TWD && o.HKD) ? o : null
}
let rateFailed = false,rateFeedbackTimer=0;
function koreanRateTime(t) {
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t).map(x=>[x.type,x.value]));
 return parts.month+'/'+parts.day+' '+parts.hour+':'+parts.minute;
}
function rateFeedback(msg,kind,ms=3500) {
 const el=$('#rateFeedback');clearTimeout(rateFeedbackTimer);if(!el)return;
 el.textContent=msg;el.dataset.kind=kind;el.hidden=false;
 if(ms)rateFeedbackTimer=setTimeout(()=>{el.hidden=true},ms);
}

async function fetchRate(u) {
  if ($('#rf').classList.contains('spin')) return;
  rateFailed = false;
  if (!st.rate) render();
  $('#rf').classList.add('spin');
  if(u)rateFeedback('환율 갱신 중…','loading',0);
  const S = await Promise.all([ER(), FZ('latest'), FR('latest')]),
    o = usdMed(S),
    dd = S.filter(Boolean).map(x => x._d).filter(x => x > 0);
  if (o) {
    st.rate = {
      KRW: o.KRW / o.CNY,
      TWD: o.TWD / o.CNY,
      HKD: o.HKD / o.CNY,
      USD: 1 / o.CNY,
      t: Date.now(),
      d: dd.length ? Math.max(...dd) : 0
    };
    sv('rate', st.rate)
  }
  rateFailed = !o;
  // 조회 중 인식 결과를 열었어도 사용자가 수정 중인 입력란은 유지한다.
  document.querySelectorAll('#sheet .rp').forEach((box,i)=>{
    const pack = RES[i];
    if (!pack) return;
    box.querySelector('.resultTotals').innerHTML = resultTotals(pack);
    for (const row of box.querySelectorAll('.rl')) {
      row.querySelector('em').innerHTML = resultItem(row.dataset.n,pack.items[row.dataset.n] || 0);
    }
  });
  $('#rf').classList.remove('spin');
  render();
  if (u) rateFeedback(o ? '환율 갱신 완료' : '환율 갱신 실패',o?'success':'error');
}

/* ---------- OCR ---------- */
let tess;

function loadTess() {
  if (!tess) {
    tess = new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve();
      const script = document.createElement('script');
      script.src = 'vendor/tesseract.min.js';
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('OCR')); };
      document.head.appendChild(script);
    }).then(() => {
      const base = new URL('vendor/',document.baseURI).href;
      return Tesseract.createWorker('chi_sim+eng',1,{
        workerPath:base+'worker.min.js', workerBlobURL:false, corePath:base, langPath:base
      });
    }).catch(error => {
      tess = null;
      throw error;
    });
  }
  return tess;
}
const NAMES = Array.from(new Set([...Object.keys(IV), ...Object.keys(PULL)])).sort((a, b) => b.length - a.length);
const nz = s => s.replace(/[·・.。'’"“”:：\s]/g, '');

function matchItem(raw) {
  raw = nz(raw).replace(/[^一-鿿A-Za-z0-9\-]/g, '');
  if (!raw) return null;
  let hit = null;
  for (const n of NAMES)
    if (raw.includes(nz(n))) {
      hit = n;
      break
    }
  let best = null,
    bs = 0;
  for (const n of NAMES) {
    const m = nz(n);
    let c = 0;
    for (const ch of new Set(m))
      if (raw.includes(ch)) c++;
    const s = c / Math.max(m.length, raw.length);
    if (s > bs) {
      bs = s;
      best = n
    }
  }
  if (hit) {
    if (best && bs >= .6 && nz(best).length > nz(hit).length && nz(best).includes(nz(hit)) && [...nz(best).replace(nz(hit), '')].some(ch => raw.includes(ch))) return best;
    return hit
  }
  return bs >= .6 ? best : null;
}
const PRICES = [1, 3, 6, 12, 18, 24, 25, 30, 38, 45, 48, 58, 68, 88, 98, 108, 118, 128, 148, 168, 188, 198, 228, 258, 288, 298, 328, 388, 448, 488, 648];
const qn = s => +String(s).replace(/[lI|!]/g, '1').replace(/[oO]/g, '0').replace(/[^\d]/g, '');
const PKRE = /[一-鿿]{2,}?(组合包|礼包|资金箱|月卡|补给包|礼盒|组合)/g;

function packByName(n) {
  if (!n) return null;
  const L = BASEP;
  let d = L.find(x => x[1] === n);
  if (d) return d;
  let best = null,
    bs = 0;
  for (const x of L) {
    let c = 0;
    for (const ch of new Set(x[1]))
      if (n.includes(ch)) c++;
    const s = c / Math.max(x[1].length, n.length);
    if (s > bs) {
      bs = s;
      best = x
    }
  }
  return bs >= .75 ? best : null
}

// 공지에서는 색이 옅은 제목보다 구성품 행이 선명하다. 날짜와 다른 배너의 가격은 사용하지 않는다.
function noticeItems(line) {
  const items = {};
  const body = line.split(/组合包内容|包内容|礼包内容|内含/).pop();
  const pattern = /([一-鿿A-Za-z·.]+(?:\s*\d(?=\s*[*×xX]))?)\s*[*×xX✕]\s*([0-9lI|oO]+(?:,\d{3})*)/g;
  for (const [,label,amount] of body.matchAll(pattern)) {
    const item = matchItem(label), qty = qn(amount);
    if (item && Number.isSafeInteger(qty) && qty>0) items[item] = (items[item]||0)+qty;
  }
  return items;
}

function parseNotices(lines) {
  const result = [];
  let title = '', price = 0, current;
  for (const line of lines) {
    const header = /组合包内容|包内容|礼包内容|内含/.test(line);
    const name = line.split(/组合包内容|包内容|礼包内容/)[0].match(PKRE)?.[0];
    if (name || yen(line)) {
      if (current) { title=''; price=0; current=null; }
      if (name) title=name;
      if (yen(line)) price=yen(line);
    }
    const items = noticeItems(line);
    const count = Object.keys(items).length;
    if (!header && !current && count<2 && !(count && /[*✕]/.test(line))) continue;
    if (header || !current) {
      current = {name:title,price,items:{},unsure:[],notice:true};
      result.push(current);
      title=''; price=0;
    }
    if (!count && header) {
      // 일부 캡처에서 수량 앞의 곱하기 기호가 사라진다.
      for (const part of line.split(/[、,，]/)) {
        const m = part.match(/([一-鿿]+)\s*(\d+)$/);
        const item = m && matchItem(m[1]);
        if (item && +m[2]>0) items[item]=+m[2];
      }
    }
    for (const [item,qty] of Object.entries(items)) current.items[item]=(current.items[item]||0)+qty;
  }
  return result.filter(p=>Object.keys(p.items).length);
}

function parse(text) {
  const lines = text.normalize('NFKC').split('\n').map(l => l.replace(/([一-鿿])\s+(?=[一-鿿])/g, '$1').trim()).filter(Boolean);
  for (let i = lines.length - 1; i > 0; i--)
    if (/^[xX×]\s?[\dlIoO]+$/.test(lines[i])) {
      lines[i - 1] += ' ' + lines[i];
      lines.splice(i, 1)
    }
  const notices = parseNotices(lines);
  if (notices.length) return notices;
  // 2) 상세형: 售价 ¥30 · 이름 x4
  const items = {};
  let name = null,
    price = 0;
  for (const l of lines) {
    const m = l.match(/^(.*[一-鿿].*?)\s*[xX×]\s?([\dlIoO][\d,lIoO]*)\s*[|\]]?\s*$/);
    if (m) {
      const it = matchItem(m[1]);
      if (it) {
        items[it] = (items[it] || 0) + qn(m[2]);
        continue
      }
    }
    if (!price) price = yen(l) || (/售|价/.test(l) && !/[xX×]\s?[\dlI]/.test(l) ? ((l.match(/\d{1,3}/g) || []).map(Number).filter(n => PRICES.includes(n) && n >= 6)[0] || 0) : 0);
    if (!name) {
      const n = l.match(PKRE);
      if (n && !/售价|商品内容|购买|全部/.test(l)) name = n[0]
    }
  }
  if (Object.keys(items).length) return [{
    name: name || '',
    price,
    items,
    known: '',
    unsure: []
  }]
  // 3) 목록형: 이름들 + ¥가격들
  const names = [],
    prices = [];
  for (const l of lines) {
    (l.match(PKRE) || []).forEach(x => {
      if (!/商店|全部|查看/.test(x)) names.push(x)
    });
    const ps = l.match(/[¥￥]\s?\d+/g);
    if (ps) ps.forEach(x => prices.push(+x.replace(/\D/g, '')))
  }
  if (names.length) return names.map((n, i) => {
    const d = packByName(n);
    return {
      name: d ? d[1] : n,
      price: prices[i] || (d ? d[2] : 0),
      items: d ? {
        ...d[5]
      } : {},
      unsure: []
    }
  });
  return [];
}

function mergeAll(L) {
  L = L.filter(r => r.length);
  // 구성품이 나온 공지와 주변 추천 이미지에서 읽은 상품 목록을 섞지 않는다.
  if (L.some(r=>r[0].notice)) L=L.filter(r=>r[0].notice);
  if (!L.length) return [];
  const n = Math.max(...L.map(r => r.length)),
    G = L.filter(r => r.length === n);
  return G[0].map((_, i) => {
    const P = G.map(r => r[i]),
      V = {};
    for (const p of P)
      for (const [k, q] of Object.entries(p.items))((V[k] = V[k] || {})[q] = (V[k][q] || 0) + 1);
    const items = {};
    for (const k in V) {
      const e = Object.entries(V[k]).sort((a, b) => b[1] - a[1]);
      items[k] = +e[0][0]
    }
    const unsure = [...new Set(P.flatMap(p => p.unsure || []))].filter(k => !P.some(p => p.items[k] && !(p.unsure || []).includes(k)));
    return known({
      name: P.map(p => p.name).find(Boolean) || '',
      price: P.map(p => p.price).find(Boolean) || 0,
      items,
      unsure,
      notice: P.some(p => p.notice)
    })
  })
}

function known(p) {
  if (p.notice) {
    // 같은 이름으로 다시 판매해도 구성은 달라질 수 있어 이미지에서 읽은 수량을 보존한다.
    if (!p.price && Object.keys(p.items).length>=2) {
      const key = compositionKey(0,p.items);
      const prices = new Set(saleRows.filter(row=>compositionKey(0,row[5])===key).map(row=>row[2]));
      if (prices.size===1) p.price=[...prices][0];
    }
    p.known = '';
    return p;
  }
  let d = packByName(p.name);
  const ks = Object.keys(p.items);
  if (!d && ks.length) {
    const C = BASEP.filter(x => ks.every(k => x[5][k] != null) && ks.filter(k => !p.unsure.includes(k)).every(k => x[5][k] === p.items[k]) && (!p.price || x[2] === p.price));
    if (C.length === 1) d = C[0]
  }
  if (d && ks.every(k => d[5][k] != null)) {
    p.items = {
      ...d[5]
    };
    p.unsure = [];
    if (!p.price) p.price = d[2];
    p.known = d[1]
  } else p.known = '';
  return p
}
async function upscale(f) {
  try {
    const bm = await createImageBitmap(f),
      k = Math.min(3, Math.max(1, 2000 / bm.width));
    if (k < 1.2) return f;
    const c = document.createElement('canvas');
    c.width = bm.width * k;
    c.height = bm.height * k;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(bm, 0, 0, c.width, c.height);
    return c
  } catch {
    return f
  }
}
const yen = l => {
  const m = String(l).match(/[¥￥]\s?(\d{1,3})(?!\d)/);
  return m && PRICES.includes(+m[1]) ? +m[1] : 0
};

function hiC(bm) {
  const k = Math.min(3, Math.max(1, 2000 / bm.width)),
    c = document.createElement('canvas');
  c.width = bm.width * k;
  c.height = bm.height * k;
  const x = c.getContext('2d');
  x.filter = 'saturate(0) brightness(1.2) contrast(2.5)';
  x.drawImage(bm, 0, 0, c.width, c.height);
  return c
}
// 공지 본문 바로 위의 가로 배너만 읽는다. 검색창이나 하단 추천 상품은 제외한다.
async function readNoticeBanner(worker, file, lines, pack) {
  const row = lines.find(l=>Object.keys(noticeItems(nz(l.text))).length>=2);
  if (!row) return;
  const banners = lines.filter(l=>{
    const {x0,x1,y0,y1} = l.bbox, h=y1-y0;
    return !l.text.trim() && h>=60 && x1-x0>h*1.8 && x1-x0>=(row.bbox.x1-row.bbox.x0)*.7 &&
      y1<=row.bbox.y0 && row.bbox.y0-y1<h*1.5;
  });
  if (!banners.length) return;
  // 작은 캡처는 배너의 위아래가 겹치는 두 영역으로 분리되기도 한다.
  const {x0,x1,y1} = banners.at(-1).bbox;
  let {y0} = banners.at(-1).bbox;
  for (const {bbox:b} of banners) {
    if (b.y1>y0 && b.y0<y0 && Math.abs(b.x0-x0)<(x1-x0)*.1) y0=b.y0;
  }
  const width=x1-x0, height=y1-y0;
  const image = await createImageBitmap(file);
  // 가격은 진한 바탕의 흰 글자, 제목은 흰 바탕의 유색 글자다.
  async function read(x,y,w,h,kind) {
    const canvas = document.createElement('canvas');
    canvas.width=w*width; canvas.height=h*height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,x0+x*width,y0+y*height,w*width,h*height,0,0,w*width,h*height);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height), p=pixels.data;
    for (let i=0;i<p.length;i+=4) {
      const low=Math.min(p[i],p[i+1],p[i+2]), high=Math.max(p[i],p[i+1],p[i+2]);
      const ink=kind==='title' ? high-low>40 : low>195;
      p[i]=p[i+1]=p[i+2]=ink ? 0 : 255;
    }
    ctx.putImageData(pixels,0,0);
    const padded = document.createElement('canvas'), scale=kind==='price' ? .85 : 1;
    padded.width=w*width*scale+20; padded.height=h*height*scale+20;
    const out=padded.getContext('2d');
    out.fillStyle='white';
    out.fillRect(0,0,padded.width,padded.height);
    out.drawImage(canvas,10,10,padded.width-20,padded.height-20);
    const raw=nz((await worker.recognize(padded)).data.text);
    if (kind!=='price') return raw.replace(/[^一-鿿]/g,'');
    // 작은 가격표에서 ¥가 Y로 읽히거나 획이 뭉치면 별도로 확대해 다시 읽는다.
    const value=yen(raw.replace(/^[_-]*[Yy](?=\d+$)/,'¥'));
    if (value) return value;
    canvas.width=240;
    canvas.height=Math.round(padded.height*240/padded.width);
    ctx.drawImage(padded,0,0,canvas.width,canvas.height);
    return yen(nz((await worker.recognize(canvas)).data.text));
  }
  try {
    await worker.setParameters({tessedit_pageseg_mode:'7'});
    const price=await read(.74,.60,.25,.37,'price');
    if (price) pack.price=price;
    const titles = new Set([...Object.keys(PN),...Object.keys(PK),...saleRows.map(row=>row[1])]);
    const identify = (raw, alt='') => {
      if (raw.length<4) return '';
      if (titles.has(raw)) return raw;
      // 두 위치에서 서로 다른 글자가 뭉칠 때 양쪽에서 확인된 글자를 합쳐 대조한다.
      const close=[...titles].filter(n=>n.length===raw.length &&
        [...n].filter((ch,i)=>ch!==raw[i] && ch!==alt[i]).length<=(alt ? 0 : 1));
      return close.length===1 ? close[0] : '';
    };
    const heading=await read(0,1.04,.9,.26,'title');
    let name=identify(heading);
    if (!name) {
      const label=await read(.015,.51,.41,.155,'banner');
      name=identify(label) || (heading.length===label.length && identify(heading,label));
    }
    if (name) pack.name=name;
    else if (heading.match(PKRE)) pack.name=heading;
  } finally {
    image.close();
  }
}

async function ocrPass(w, img, psm) {
  await w.setParameters({
    tessedit_pageseg_mode: psm
  });
  const {
    data
  } = await w.recognize(img);
  const parsed=parse(data.text);
  if (psm==='3' && parsed.length===1 && parsed[0].notice && data.lines) {
    try { await readNoticeBanner(w,img,data.lines,parsed[0]); }
    catch { /* 배너를 읽지 못해도 구성품은 편집할 수 있다. */ }
  }
  return parsed;
}
let SCANNING = false;
async function scan(files) {
  if (SCANNING || !$('#sbg').hidden) return;
  SCANNING = true;
  const fab = $('#fab');
  fab.classList.add('busy');
  try {
    if (!tess) toast('이미지 인식 준비 중…', 0);
    const w = await loadTess();
    toast('인식 중…', 0);
    let R = [];
    for (const f of files) {
      const first = await ocrPass(w,f,'3');
      if (first.length===1 && first[0].notice && first[0].name && first[0].price && Object.keys(first[0].items).length>=2) {
        R.push(known(first[0]));
        continue;
      }
      const up = await upscale(f);
      const P = [first, await ocrPass(w,up,'6')];
      let r = mergeAll(P);
      if (!r.length || r.some(p => !p.known && (!p.price || p.unsure.length))) {
        P.push(await ocrPass(w, up, '11'));
        r = mergeAll(P)
      }
      if (r.length === 1 && !r[0].notice && !r[0].price) {
        try {
          await w.setParameters({
            tessedit_pageseg_mode: '11'
          });
          const {
            data
          } = await w.recognize(hiC(await createImageBitmap(f)));
          r[0].price = data.text.split('\n').map(yen).find(Boolean) || 0
        } catch {}
      }
      R.push(...r)
    }
    await w.setParameters({
      tessedit_pageseg_mode: '3'
    });
    $('#toast').classList.remove('on');
    if (!$('#sbg').hidden) return;
    if (R.length) openResult(R);
    else toast('패키지 구성품이 보이는 화면을 올려 주세요.');
  } catch (e) {
    toast(tess ? '이미지를 읽지 못했습니다.' : '인식 기능을 불러오지 못했습니다. 다시 시도해 주세요.', 3500)
  } finally {
    fab.classList.remove('busy');
    SCANNING = false;
  }
}
/* 인식 결과: 가치·효율 */
let RES = [];

function resultTotals(p) {
  if (invalidPackField(p)) return '<div class="ds" role="status">가격과 수량을 확인해 주세요.</div>';
  if (!st.rate) return `<div class="ds">${fP(value(p.items,'g'))}뽑 · ${rateStatus()}</div>`;
  const A = evl({
      p: p.price,
      items: p.items
    }, 'a'),
    G = evl({
      p: p.price,
      items: p.items
    }, 'g');
  return `<div class="rs"><div><span>예상가</span><b>${fmt(A.c)}원</b></div><div><span>뽑</span><b>${A.pu>0?fP(A.pu):'—'}</b><small>${A.pu>0?'1뽑 '+fmt(G.u)+'원':''}</small></div><div><span>재료 가치</span><b>${fmt(A.mw)}원</b></div><div><span>효율</span><b class="${PL(A.r)}">${tpct(A.r)}</b><small>재료 포함</small></div></div><div class="ds">환산액 ${fmt(A.tot)}원</div>`
}

function resultItem(n, c) {
  const sv = value({
    [n]: c
  }, 'a') * 135;
  return `${sv<10?sv.toFixed(1):fP(sv)} 이성<br>${st.rate?fmt(sv*WPS())+'원':'—'}`;
}

function resHTML() {
  return `<div class="nm">인식 결과</div>` + RES.map((p, i) => {
      const rows = Object.entries(p.items).map(([n, c]) => {
        return `<div class="rl" data-i="${i}" data-n="${esc(n)}">${ICON(n)?`<img src="${ICON(n)}" width="22" height="22" alt="">`:''}<span>${kn(n)}</span><input class="rq${(p.unsure||[]).includes(n)?' uq':''}" inputmode="numeric" value="${c}" aria-label="${kn(n)} 수량"><em>${resultItem(n,c)}</em><button class="rx" aria-label="${kn(n)} 빼기">×</button></div>`
      }).join('');
      return `<div class="rp"><div class="rh"><input class="rn" data-i="${i}" value="${esc(p.known?pnR(p.known):p.name?pnR(p.name):'')}" placeholder="패키지 이름"><span class="fi">¥<input class="rpr" data-i="${i}" inputmode="numeric" value="${p.price||''}" placeholder="가격"></span></div>
    ${p.known?`<div class="ds">${esc(p.known)} · 등록된 상품</div>`:p.notice && p.name && pnR(p.name)!==p.name?`<div class="ds" lang="zh-CN">${esc(p.name)}</div>`:''}
    ${p.unsure?.length?'<div class="ds a3">빨간색 수량을 확인해 주세요.</div>':''}${rows}
    <div class="ln"><input class="ra" data-i="${i}" list="ivl" placeholder="+ 아이템 추가"></div>
    <div class="resultTotals">${resultTotals(p)}</div></div>`
    }).join('') +
    `<datalist id="ivl">${NAMES.filter(n=>KR[n]).map(n=>`<option value="${kn(n)}">`).join('')}</datalist><div class="sb"><button id="rcx">닫기</button><button class="p" id="rok">목록에 추가</button></div>`
}

function openResult(R) {
  RES = R.map(p => ({
    ...p,
    items: {
      ...p.items
    }
  }));
  $('#sheet').innerHTML = resHTML();
  openS();
  $('#sheet').onclick = resClick;
  $('#sheet').onchange = e => {
    if (e.target.matches('.ra')) resChange(e)
  }
}
const reRes = () => {
  $('#sheet').innerHTML = resHTML()
};

function newPackId() {
  return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
}

function showCustom() {
  hideSheet();
  if (history.state?.sh) history.replaceState(null, '', '#u');
  else history.pushState(null, '', '#u');
  goTab('u', false);
  toast('내 패키지에 추가했습니다.');
}

// 이미지 인식용 문자 보정(qn)은 사용자가 직접 고친 값에 적용하지 않는다.
function packNumber(raw, max=Number.MAX_SAFE_INTEGER) {
  const n = receiptNumber(raw);
  return Number.isSafeInteger(n) && n>0 && n<=max ? n : 0;
}
function invalidPackField(p) {
  if (!packNumber(p.price,999999)) return '.rpr';
  if (!Object.keys(p.items).length) return '.ra';
  if (Object.values(p.items).some(v=>!packNumber(v))) return '.rq';
  return '';
}

function resClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'rcx') return closeSheet();
  if (b.id === 'rok') {
    const invalid = RES.findIndex(invalidPackField);
    if (invalid >= 0) {
      const field = invalidPackField(RES[invalid]);
      const box = document.querySelectorAll('#sheet .rp')[invalid];
      const input = field==='.rq' ? [...box.querySelectorAll(field)].find(el=>!packNumber(el.value)) : box.querySelector(field);
      input?.focus();
      const message = {'.rpr':'위안 가격을 확인해 주세요', '.rq':'수량을 확인해 주세요', '.ra':'구성품을 추가해 주세요'};
      toast(`${RES.length>1?(invalid+1)+'번째 패키지 · ':''}${message[field]}`);
      return;
    }
    for (const p of RES) st.custom.push({
      id: newPackId(),
      name: p.known || p.name || '새 패키지',
      price: p.price,
      items: p.items
    });
    return showCustom();
  }
  if (b.classList.contains('rx')) {
    const r = b.closest('.rl');
    delete RES[r.dataset.i].items[r.dataset.n];
    reRes()
  }
}

function resChange(e) {
  const t = e.target,
    i = +(t.dataset.i ?? t.closest('.rl')?.dataset.i);
  if (isNaN(i)) return;
  const p = RES[i];
  if (t.classList.contains('rq')) {
    const n = t.closest('.rl').dataset.n;
    p.items[n] = packNumber(t.value);
    t.setAttribute('aria-invalid', !p.items[n]);
    p.unsure = (p.unsure || []).filter(x => x !== n)
  } else if (t.classList.contains('rpr')) {
    p.price = packNumber(t.value,999999);
    t.setAttribute('aria-invalid', !p.price);
  }
  else if (t.classList.contains('rn')) p.name = t.value.trim(), p.known = '';
  else if (t.classList.contains('ra')) {
    const n = CN[t.value.trim()] || matchItem(t.value);
    if (n) {
      p.items[n] = (p.items[n] || 0) + 1
    }
  }
  if (t.classList.contains('ra')) {
    const tmp = document.createElement('template');
    tmp.innerHTML = resHTML();
    t.closest('.rp').replaceWith(tmp.content.querySelectorAll('.rp')[i]);
    return;
  }
  const box = t.closest('.rp');
  if (t.classList.contains('rq')) {
    const row = t.closest('.rl'),
      name = row.dataset.n;
    row.querySelector('em').innerHTML = resultItem(name, p.items[name] || 0);
    t.classList.remove('uq');
  }
  if (t.classList.contains('rn')) box.querySelector('.rh + .ds')?.remove();
  box.querySelector('.resultTotals').innerHTML = resultTotals(p);
}
$('#sheet').addEventListener('input', e => {
  if (e.target.matches('.rp .rq,.rp .rpr,.rp .rn')) resChange(e);
});
/* 자동 인식(클립보드) */
// 클립보드 권한이 브라우저에 남더라도 자동 인식은 매번 직접 켜야 한다.
LS.removeItem('radar');
let RADAR = false,
  CLIP = '';
const PCI = matchMedia('(pointer:fine)').matches;
async function clipSig() {
  if (!navigator.clipboard?.read) return null;
  const its = await navigator.clipboard.read();
  for (const it of its) {
    const t = it.types.find(x => x.startsWith('image/'));
    if (t) {
      const b = await it.getType(t);
      const h = await crypto.subtle.digest('SHA-1', await b.arrayBuffer());
      return {
        b,
        s: [...new Uint8Array(h)].join(',')
      }
    }
  }
  return {
    b: null,
    s: ''
  }
}
async function radar() {
  if (!RADAR || SCANNING || !document.hasFocus() || !$('#sbg').hidden) return;
  try {
    const r = await clipSig();
    if (RADAR && document.hasFocus() && $('#sbg').hidden && r?.b && r.s !== CLIP) {
      CLIP = r.s;
      scan([r.b])
    }
  } catch {}
}
addEventListener('focus', () => setTimeout(radar, 150));
setInterval(radar, 2000);
async function setRadar(on) {
  RADAR = on;
  CLIP = '';
  let initial;
  if (on) {
    try {
      const r = await clipSig();
      if (!RADAR) return;
      if (r === null) {
        RADAR = false;
        toast('이 브라우저는 자동 인식을 지원하지 않습니다.')
      } else initial = r
    } catch {
      RADAR = false;
      toast('클립보드 권한을 허용해 주세요')
    }
  }
  reflectRadar();
  if (RADAR && initial?.b && document.hasFocus() && $('#sbg').hidden) {
    CLIP=initial.s;
    scan([initial.b]);
  } else if (RADAR) toast('클립보드 이미지를 자동으로 읽습니다.')
  else if (!on) toast('자동 인식을 껐습니다.')
}

function toast(t, ms = 1800) {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(e._t);
  if (ms) e._t = setTimeout(() => e.classList.remove('on'), ms)
}

/* ---------- edit sheet ---------- */
function openPackPreview(p,id) {
  const art=officialPackArtwork(p.name),x=PKM[id],seasonal=EVENT_PACK_ART.get(p.name);
  if(!art||!x)return;
  const sheet=$('#sheet');
  sheet.onclick=null;sheet.onchange=null;sheet.dataset.activePackId=id;
  sheet.innerHTML=`<div class="nm">${esc(pn(p.name))}<button class="shx" aria-label="닫기">×</button></div>
    <div class="officialPackPreview${seasonal?' eventPackPreview':''}">
      <figure><img src="${art}" alt="${esc(pn(p.name))} ${seasonal?'공식 판매 배너':'공식 상품 이미지'}" width="${seasonal?.width||478}" height="${seasonal?.height||360}" decoding="async"></figure>
      <section class="officialPackDetails">
        <p class="officialPackPrice">¥${esc(String(p.price))}</p>
        <div class="officialPackQuote"><span>예상가</span><span>뽑</span><span>${st.mode==='a'?'효율':'1뽑 · 효율'}</span>${vcell(x,st.mode)}</div>
        <div class="ic officialPackItems">${chipsD(x)}</div>
      </section>
    </div>
    <div class="sb"><button id="packViewClose">닫기</button></div>`;
  openS();
  sheet.querySelector('.shx').onclick=$('#packViewClose').onclick=closeSheet;
}
function openSheet(id,officialView=false) {
  const p = findP(id);
  if (!p) return;
  if(officialView&&officialPackArtwork(p.name)&&PKM[id])return openPackPreview(p,id);
  $('#sheet').onclick = null;
  $('#sheet').onchange = null;
  const lines = Object.entries(p.items);
  const ln = ([a, b] = ['', '']) => `<div class="ln"><input list="ivl" aria-label="구성품" value="${kn(a)}" placeholder="구성품 검색"><input inputmode="numeric" aria-label="수량" value="${b}" placeholder="수량"><button aria-label="이 줄 지우기">×</button></div>`;
  $('#sheet').innerHTML = `<div class="nm">패키지 수정<button class="shx" aria-label="닫기">×</button></div>
  <input class="packName" aria-label="패키지 이름" placeholder="패키지 이름" value="${p.name?pn(p.name):''}"><div class="ln"><span>¥</span><input inputmode="numeric" id="pp" placeholder="게임 내 가격" aria-label="가격 위안" value="${p.price}" style="width:100%;text-align:left"></div>
  <div id="lns">${lines.length?lines.map(ln).join(''):ln()}</div><button class="add" id="al">＋ 구성품 추가</button>
  <datalist id="ivl">${NAMES.map(n=>`<option value="${kn(n)}" label="${esc(n)}">`).join('')}</datalist>
  <div class="sb"><button class="d" id="del">삭제</button><button id="cx">취소</button><button class="p" id="ok">저장</button></div>`;
  openS();
  $('#al').onclick = () => {
    $('#lns').insertAdjacentHTML('beforeend', ln());
  };
  $('#lns').onclick = e => {
    if (e.target.tagName === 'BUTTON') e.target.parentNode.remove()
  };
  $('#sheet .shx').onclick = $('#cx').onclick = closeSheet;
  $('#del').onclick = () => {
    if (!confirm('이 패키지를 삭제할까요?')) return;
    if (id[0] === 'y') st.hide.push(id);
    else st.custom = st.custom.filter(x => x.id !== id);
    if (CART[id]) {
      delete CART[id];
      sv('cart', CART)
    }
    save();
    closeSheet();
    render()
  };
  $('#ok').onclick = () => {
    const name = $('.sheet .packName').value.trim(),
      price = packNumber($('#pp').value,999999),
      items = {};
    if (!name || !price) return toast('이름과 위안 가격을 확인해 주세요');
    for (const line of document.querySelectorAll('#lns .ln')) {
      const [input, quantity] = line.querySelectorAll('input');
      const label = input.value.trim(),
        n = CN[label] || label,
        c = packNumber(quantity.value);
      if (!label && !quantity.value) continue;
      if (!Object.hasOwn(KR, n) && !Object.hasOwn(IV, n) && !Object.hasOwn(PULL, n) && !Object.hasOwn(p.items, n)) {
        input.focus();
        return toast('목록에 있는 구성품을 선택해 주세요')
      }
      if (!c) {
        quantity.focus();
        return toast('수량을 확인해 주세요')
      }
      items[n] = (items[n] || 0) + c;
    }
    if (!Object.keys(items).length) return toast('구성품을 하나 이상 입력해 주세요');
    setP(id, {price, items, ...(name !== pnR(p.name) ? {name} : {})});
    save();
    closeSheet();
    render();
  };
}
let PKM = {};

// 판매 기록은 이벤트 시작일 기준으로만 표시한다.
const pastView = {year:'', range:'', type:'', limit:8};
const saleDay = ms => new Date(ms + 8*3600000).toISOString().slice(0,10);
function compositionKey(price, items) {
  return JSON.stringify([price,Object.keys(items).sort().map(k=>[k,items[k]])]);
}
function saleRecords(rows, now) {
  const seen = new Set(), result = [];
  // 상시 칩 항목은 구성만 사용하고, 실제 판매 기간은 상점 일정에서 가져온다.
  const scheduled = [];
  for (const sale of [decemberChip,...chipSales]) {
    const item = rows.find(d=>d[3]==='chip' && d[1]===sale.name && d[4]>4e12);
    if (item) scheduled.push([item[0],sale.name,sale.price,'chip',sale.end,item[5],sale.start]);
  }
  for (let [rowId,raw,price,type,end,items,start] of [...scheduled,...SCHEDULED_PACK_ROWS,...rows.filter(d=>!specialOption(d)&&!SCHEDULED_PACK_ROWS.some(a=>a[1]===d[1]&&a[6]===d[6]))]) {
    if (isDecemberFunds(rowId,raw,start,end)) ({start,end}=decemberSale);
    const boundary=packEnd(end),active=boundary>now;
    // Validate before saleDay: older cached rows may have no start.
    if(!Number.isFinite(start)||start<=0||start>now)continue;
    // A known finite historical sale remains unchanged. Unknown/sentinel ends
    // cannot create history unless the original verified historical exception applies.
    if(active&&Number.isFinite(boundary)&&!['activity','chip'].includes(type))continue;
    if(!Number.isFinite(boundary)&&!(end<=start&&VERIFIED_SALES[saleDay(start)]?.includes(raw)))continue;
    if (!(start>0 && start<=now && price>0) || /测试|模板|技巧集综合礼包-\d/.test(raw) ||
        !Object.keys(items).length || type==='outOfPrint') continue;
    const day = saleDay(start);
    if (end<=start && !VERIFIED_SALES[day]?.includes(raw)) continue;
    const name = raw.replace(/\]$/, '');
    const key = compositionKey(price,items);
    const id = day+name+key;
    if (seen.has(id)) continue;
    seen.add(id);
    const kinds = [];
    const names = Object.keys(items).join(' ');
    if (value(items,'g')>0) kinds.push('뽑기');
    if (/特训|技巧集/.test(names)) kinds.push('육성권');
    if (/芯片/.test(names)) kinds.push('칩');
    if (/模组|数据增补/.test(names)) kinds.push('모듈');
    if (items['龙门币']) kinds.push('용문폐');
    if (type==='newbie' || type==='return' || /^(新人|归航)/.test(name)) kinds.push('신입·복귀');
    if (!kinds.length) kinds.push('기타');
    result.push({name,price,day,items,key,kinds,end});
  }
  return result.sort((a,b)=>(b.end>now)-(a.end>now)||b.day.localeCompare(a.day)||a.price-b.price);
}

// The owner excludes the standalone New Year kernel pack from event-history
// presentation. Keep the original saleRecords/pack/archive data intact, including
// the active offer until its exact end. Do not suppress unrelated same-day items.
const visibleEventHistory=()=>pastPacks.filter(p=>!(p.day==='2026-12-24'&&p.name==='新年寻访组合包·中坚'));
function pastPage() {
  if (!PKREADY || !pastPacks.length) return '<p class="hint">'+(!PKREADY?'기록을 불러오는 중…':'판매 기록을 불러오지 못했습니다. 새로고침해 주세요.')+'</p>';
  const select = (id,label,options) => '<select aria-label="'+label+'" data-pick="'+id+'"><option value="">'+label+'</option>'+
    options.map(x=>'<option'+(pastView[id]===x?' selected':'')+'>'+x+'</option>').join('')+'</select>';
  const history=visibleEventHistory();
  const years = [...new Set(history.map(p=>p.day.slice(0,4)))];
  const prices = [...new Set(history.map(p=>p.price))].sort((a,b)=>a-b).map(x=>'¥'+x);
  const notice = saleRows===SNAP ? '<p class="hint">이전 판매 기록을 불러오지 못했습니다.</p>' : '';
  return '<section class="past">'+notice+'<div class="picks">'+select('year','전체 연도',years)+
    select('range','전체 가격',prices)+
    select('type','구성품',['뽑기','육성권','칩','모듈','용문폐','신입·복귀','기타'])+
    '</div><div id="pastRows">'+pastRows()+'</div></section>';
}

function pastLabel(n) {
  if (training[n]) return training[n].title;
  if (KR[n]) return KR[n];
  if (/^名片主题/.test(n)) return '명함 테마';
  if (/^头像|个人名片头像/.test(n)) return '프로필 아이콘';
  if (/^收藏贴/.test(n)) return '스티커';
  if (/^卫戍协议/.test(n)) return '단말기 테마';
  if (/^播放器/.test(n)) return '음악 플레이어';
  if (/^信息板/.test(n)) return '메시지 보드';
  if (/家具收藏包/.test(n)) return '가구 세트';
  if (/六星自选|高级干员调用凭证/.test(n)) return (KERN(n)?'커널 ':'')+'6성 선택권';
  if (/^\d+源石时装$/.test(n)) return n.match(/^\d+/)[0]+'돌 스킨';
  return ({'主题场景':'배경','界面主题':'화면 테마','主题场景+界面主题':'배경·화면 테마',
    '动态头像':'움직이는 프로필 아이콘','新年寻访凭证':'신년 헤드헌팅 허가증','能天使':'엑시아','清流':'퓨어스트림'})[n] || n;
}
// 표시명만 같은 프로필 아이콘은 한 줄로 합친다. 원본 아이템 데이터는 유지한다.
function pastChips(p) {
  if(p.day==='2027-01-01'&&p.name===specialRow[1])return chips(p.items,()=>specialTicket+' · α·β·γ 택 1');
  const items = {};
  for (const [name,count] of Object.entries(p.items)) {
    const key = pastLabel(name)==='프로필 아이콘' ? '头像' : name;
    items[key] = (items[key] || 0) + count;
  }
  return chips(items,n=>esc(pastLabel(n)));
}

function eventSummary(day, fallback, end, status) {
  const names = SALE_EVENTS[day];
  const title = names?.[0] || fallback;
  const original = LOCAL_EVENT_NAMES.has(day) ? '<small lang="zh-CN">'+names[1]+'</small>' : '';
  const art = SHARED_BANNERS[day] || day;
  const banner = names
    ? `<img src="i/events/${art}.webp" loading="lazy" alt="">` : '';
  const date = end ? saleDay(end) : day;
  return `<summary class="eventTitle">${banner}<span>${status}${title}${original}</span><time datetime="${date}">${date.replaceAll('-','.')}${end?'까지':''}</time></summary>`;
}

function pastRows(start=0) {
  const {year,range,type,limit} = pastView;
  const query = searchKey($('#find').value);
  const now = Date.now();
  const opened = new Set([...document.querySelectorAll('#pastRows > details[open]')].map(el=>el.dataset.sale));
  const details = key => '<details name="past-event" data-sale="'+esc(key)+'"'+(opened.has(key)?' open':'')+'>';
  const groups = new Map();
  for (const p of visibleEventHistory()) {
    if (year && !p.day.startsWith(year)) continue;
    if (range && range!=='¥'+p.price) continue;
    if (type && !p.kinds.includes(type)) continue;
    const k = p.day;
    if (!groups.has(k)) groups.set(k,[]);
    groups.get(k).push(p);
  }
  const match = p => !query || (p.end>now && ['진행중','판매중'].includes(query)) ||
    matchesPack(query,p.name,p.items,p.price,p.day);
  const rows = [...groups.values()].map(group=>query ? group.filter(match) : group).filter(group=>group.length);
  if (!rows.length) return '<p class="hint">일치하는 패키지가 없습니다.</p>';
  const price = p => {
    const pulls = value(p.items,'g'), won = cost(p.price);
    const kernel = kernelPulls(p.items);
    const other = kernel ? '커널 '+kernel+'뽑' : p.items['新年寻访凭证'] ? '신년 헤드헌팅 전용' : '뽑기 재화 없음';
    if (!st.rate) return '<div class="pastCost"><b>¥'+p.price+'</b><small>'+(pulls?fP(pulls)+'뽑':other)+'</small></div>';
    return '<div class="pastCost"><b>¥'+p.price+'</b> · '+fmt(won)+'원<small>'+
      (pulls ? fP(pulls)+'뽑 · 1뽑 '+fmt(won/pulls)+'원' : other)+'</small></div>';
  };
  const title = p => '<strong>'+pn(p.name)+'</strong>'+(pnR(p.name)===p.name?'':'<small lang="zh-CN">'+esc(p.name)+'</small>');
  const badge = '<b class="ongoing">진행 중</b>';
  const cards = rows.slice(start,limit).map(group=>{
    const p=group[0];
    const items = group.map(x=>'<div class="pastItem"><div class="pair"><div>'+title(x)+'</div>'+price(x)+'</div><div class="ic">'+pastChips(x)+'</div></div>').join('');
    const end = Math.max(...group.map(x=>x.end));
    return details(p.day)+eventSummary(p.day,pn(p.name),end>now?end:0,end>now?badge:'')+items+'</details>';
  }).join('');
  return (start||!st.rate?'':'<p class="pastNote">현재 환율 기준</p>')+cards+(rows.length>limit?'<button class="pastMore">더 보기</button>':'');
}
function updatePast() {
  pastView.limit=8;
  if ($('#pastRows')) $('#pastRows').innerHTML=pastRows();
}
$('#list').addEventListener('change',e=>{
  if (!e.target.matches('.picks select')) return;
  pastView[e.target.dataset.pick]=e.target.value;
  updatePast();
});

function limitedNote(x) {
  if (x.g!=='a') return '';
  return ['月夜梦城资金箱','时光缝具资金箱'].includes(x.name)?'<div class="original">임시 번역</div>':'';
}

function specialDetails(){
  return `<div class="sm specialPack">
    <b>${specialRules[0]}</b>
    <div class="specialPools">${specialPools.map(line=>`<div>${line}</div>`).join('')}</div>
    ${specialRules[1]}<br>
    목표 1명 획득 확률 · 1회 <b>33.33%</b> · 같은 유형 2회 <b>55.56%</b><br>
    ${specialRules[2]}</div>`;
}

function chipsD(x) {
  if(x.id===specialId)return specialDetails();
  if (!st.rate) return limitedNote(x) + x.ch + (x.g==='u' ? `<button class="ed" data-e="${x.id}">수정</button>` : '');
  const wps = WPS(),
    ut = UT(),
    E = evl(x, 'a');
  const it = Object.entries(x.items).map(([n, c]) => {
    const k = KERN(n),
      g = PULL[n] != null,
      w = k ? 0 : g ? (PULL[n] || 0) * c * ut : ivOf(n) * c * wps,
      ic = ICON(n);
    return `<i class="dt">${ic?`<img src="${ICON(n)}" width="18" height="18" alt="">`:'<span class="ipx"></span>'}<span>${kn(n)} <b>${cnt(c)}</b></span><em>${k?'커널 전용':st.mode==='g'&&!g?'효율 제외':fmt(w)+'원'}</em></i>`
  }).join('');
  return `${limitedNote(x)}<div class="dg">${it}</div>${st.mode==='a'||(x.id&&x.id[0]!=='y')?`<div class="sm">${st.mode==='a'?`환산액 <b>${fmt(E.tot)}원</b> · ${parts(E)}`:''}${x.id&&x.id[0]!=='y'?` <button class="ed" data-e="${x.id}">수정</button>`:''}</div>`:''}`
}

function togPk(row) {
  const id = row.dataset.x,
    x = PKM[id];
  if (!x) return;
  const op = !OPEN.has(id),
    ic = row.querySelector('.ic');
  if(op){
    for(const other of [...document.querySelectorAll('#list .row.open')])if(other!==row)togPk(other);
    OPEN.clear();OPEN.add(id);
  }else OPEN.delete(id);
  row.classList.toggle('open', op);
  row.setAttribute('aria-expanded', op);
  row.querySelector('.expand').setAttribute('aria-expanded', op);
  if (ic) {
    ic.innerHTML = op ? chipsD(x) : x.ch;
    ic.classList.remove('fin');
    ic.offsetWidth;
    ic.classList.add('fin')
  }
}
let LAST = null;

function openS() {
  const sheet = $('#sheet'),
    title = sheet.querySelector('.nm');
  sheet.setAttribute('aria-label', title?.firstChild?.textContent.trim() || '패키지 수정');
  $('#toast').classList.remove('on');
  if ($('#sbg').hidden) {
    dismissTools();
    LAST = document.activeElement;
    $('#sbg').hidden = false;
    $('main').inert = $('#cartbar').inert = true;
    history.pushState({
      sh: 1
    }, '');
    sheet.scrollTop = 0;
  }
  sheet.focus({
    preventScroll: true
  });
}

function hideSheet() {
  if ($('#sbg').hidden) return;
  feeRequest++;
  $('#sheet').onscroll = null;
  feeDraft = null;
  Object.assign(CALC,{a:'',k:'',d:TODAY(),other:null,p:null});
  RES = [];
  $('#sheet').replaceChildren();
  delete $('#sheet').dataset.activePackId;
  $('#sheet').onclick = $('#sheet').onchange = null;
  $('#sbg').hidden = true;
  $('main').inert = $('#cartbar').inert = false;
  LAST?.focus({
    preventScroll: true
  });
}

function closeSheet() {
  if ($('#sbg').hidden) return;
  hideSheet();
  if (history.state?.sh) history.back();
}
addEventListener('popstate', hideSheet);
$('#sbg').onclick = e => {
  if (e.target.id === 'sbg') closeSheet()
};
addEventListener('keydown', e => {
  if ($('#sbg').hidden) return;
  if (e.key === 'Escape') {
    const tip = $('#fxTip');
    if (!tip || tip.hidden) return closeSheet();
    tip.hidden = true;
    $('#sheet .qm').setAttribute('aria-expanded','false');
    return;
  }
  if (e.key !== 'Tab') return;
  const sheet = $('#sheet'),
    items = [...sheet.querySelectorAll(sheet.querySelector('.help--guide')?'input,select,button,a[href],summary':'input,select,button,a[href]')].filter(el => !el.disabled && el.getClientRects().length);
  const first = items[0],
    last = items.at(-1);
  if (e.shiftKey && (e.target === first || e.target === sheet || !sheet.contains(e.target))) {
    e.preventDefault();
    last?.focus()
  } else if (!e.shiftKey && (e.target === last || !sheet.contains(e.target))) {
    e.preventDefault();
    first?.focus()
  }
});
const TODAY = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10);
const CALC = {
  c: 'twd',
  u: 'y',
  a: '',
  k: '',
  d: TODAY()
};
const num = v => {
  const n = +String(v).replace(/[,\s]/g, '');
  return Number.isFinite(n) ? n : 0
};
// 청구서에서 복사한 천 단위 쉼표는 허용하되 잘못된 구분자는 거부한다.
function receiptNumber(value) {
  const s = String(value).trim();
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s) ? num(s) : NaN;
}
let feeRequest = 0;

function feeSelect(key, label, options, current) {
  return `<label class="lb" for="fee-${key}">${label}</label><select class="choice" id="fee-${key}" data-field="${key}">${options.map(([v,t])=>`<option value="${v}" ${v==current?'selected':''}>${t}</option>`).join('')}</select>`;
}
let PRT = 's', feeDraft = null;

function paypalOptions(P, sg) {
  const [,symbol,c] = FX[st.cur];
  const price = 648, n = amt(price);
  const usd = st.rate ? (n * st.rate.USD / st.rate[c] * PPF).toFixed(2) : '—';
  const diff = st.rate ? '약 ' + fmt(paypalDifference(price,P)) + '원 추가' : '—';
  return `<div class="lb">페이팔 청구 통화<button class="qm" type="button" aria-label="통화 옵션 설명" aria-expanded="false" aria-describedby="fxTip">?</button>
    <div class="qp" id="fxTip" role="tooltip" hidden><b>¥648 기준</b>
    <div class="qo${P.pp==='c'?' on':''}"><i></i><span>${c} 사용 · ${bill(price,st.cur)}<br><small>카드사 환율</small></span></div>
    <div class="qo${P.pp==='p'?' on':''}"><i></i><span>USD 사용 · US$${usd}<br><small>페이팔 환율</small></span><small class="r">${diff}</small></div></div></div>
    ${sg('pp',[['c',c+' 사용'],['p','USD 사용 · +1%']],P.pp)}
    <div class="ds">${paypalNotice()}</div>`;
}

// 시트 높이와 스크롤 영역에 영향을 주지 않는 설명 레이어
function bindTip() {
  const trigger = $('#sheet .qm'), tip = $('#fxTip');
  if (!trigger || !tip) return;
  const toggle = open => {
    tip.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const rect = trigger.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, rect.left - 28)) + 'px';
    const above = rect.top - tip.offsetHeight - 8;
    tip.style.top = Math.max(4, above >= 4 ? above : rect.bottom + 8) + 'px';
  };
  trigger.onpointerenter = e => { if (e.pointerType === 'mouse') toggle(true); };
  trigger.onpointerleave = e => { if (e.pointerType === 'mouse') toggle(false); };
  trigger.onfocus = () => { if (trigger.matches(':focus-visible')) toggle(true); };
  trigger.onblur = () => toggle(false);
  trigger.onclick = e => toggle(e.pointerType === 'mouse' || tip.hidden);
  $('#sheet').onscroll = () => toggle(false);
}

function openPay(mo = PRT) {
  PRT = mo;
  feeRequest++;
  const rt = RT(st.cur),
    sg = (k, o, cur) => `<div class="seg">${o.map(([v,t])=>`<button aria-pressed="${cur==v}" data-${k}="${v}" class="${cur==v?'on':''}">${t}</button>`).join('')}</div>`;
  if (mo === 'c' && CALC.c !== st.cur) {
    if (CALC.u === 'f') CALC.a = '';
    CALC.other = null;
    CALC.k = '';
    CALC.c = st.cur;
    if (st.cur === 'cny') CALC.u = 'y'
  }
  const P = mo === 'c' ? null : feeDraft;
  let h = `<div class="nm">${rt==='a'?'알리페이':'페이팔'} 수수료<small>${mo==='c'||rt==='a'?st.cur.toUpperCase():'TWD · HKD · USD'}</small><button class="shx" aria-label="닫기">×</button></div><div class="seg ptab">${[['s','수수료 설정'],['c','청구액으로 계산']].map(([k,t])=>`<button data-pt="${k}" aria-pressed="${mo===k}" class="${mo===k?'on':''}">${t}</button>`).join('')}</div>`;
  if (P) {
    h += `${sg('kind',[['t','트래블 0%'],['c','신용·체크'],['m','직접 입력']],P.kind)}
  ${P.kind==='c'?`${feeSelect('br','국제 브랜드',Object.entries(BRN),P.br)}${feeSelect('sv','카드사 수수료',SVO,P.sv)}<div class="ds">예상 수수료 ${feeP(rt,P)}%${P.sv==='f'?' + 건당 $0.5':''} · 카드사 환율 차이 약 1% 포함</div>`:''}
  ${P.kind==='m'?`<div class="dl r1"><span>수수료</span><span class="fi"><input id="pfee" aria-label="카드 수수료율" inputmode="decimal" autocomplete="off" aria-describedby="ferr" value="${P.fee||0}">%</span></div><div class="ds" id="ferr" role="status"></div><label class="ds" style="display:block;margin-top:8px"><input type="checkbox" id="fixedFee" ${P.fixed?'checked':''}> 건당 $0.5 추가</label>`:''}
  ${rt==='a'?`<div class="lb">¥200 초과 3% 면제 프로모션</div>${sg('u',[['0','미적용'],['1','적용']],P.u?'1':'0')}`:st.cur==='usd'?'':paypalOptions(P,sg)}`
  } else h += `<div class="ds">입력한 금액은 전송되지 않음</div><div class="dl"><span>가격${st.cur==='cny'?'':`<span class="useg">${[['y','¥'],['f',FX[st.cur][1]]].map(([k,t])=>`<button data-cu="${k}" aria-pressed="${CALC.u===k}" class="${CALC.u===k?'on':''}">${t}</button>`).join('')}</span>`}</span><span class="fi">${st.cur!=='cny'&&CALC.u==='f'?FX[st.cur][1]:'¥'}<input id="ca" aria-label="가격" inputmode="decimal" autocomplete="off" value="${esc(CALC.a)}"></span></div>
  <div class="dl"><span>청구된 원화</span><span class="fi"><input id="ck" aria-label="청구된 원화" inputmode="numeric" autocomplete="off" value="${esc(CALC.k)}">원</span></div>
  <div class="dl"><span>결제한 날</span><span class="fi"><input id="cd" aria-label="결제한 날" type="date" max="${TODAY()}" value="${esc(CALC.d)}" style="width:140px!important"></span></div>
  <div id="cr" aria-live="polite"></div>`;
  $('#sheet').innerHTML = h + `<div class="sb"><button class="p" id="pok" ${P?'':'disabled'}>${P?'완료':'금액과 날짜를 입력해 주세요'}</button></div>`;
  $('#sheet').onchange = e => {
    if (e.target.id === 'fixedFee') {
      P.fixed = e.target.checked;
      refreshDifference();
      return
    }
    const key = e.target.dataset.field;
    if (!P || !key) return;
    P[key] = key === 'sv' && e.target.value !== 'f' ? +e.target.value : e.target.value;
    openPay('s');
    $('#fee-' + key).focus({
      preventScroll: true
    });
  };
  openS();
  bindTip();
  $('#sheet').onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('shx')) return closeSheet();
    if (P && b.id === 'pok') {
      if (b.disabled) return;
      st.pay[rt] = {...P};
      sv('pay5', st.pay);
      render();
      return closeSheet();
    }
    if (b.classList.contains('qm')) return;
    const d = b.dataset;
    if (d.pt) {
      if (P && $('#pok').disabled) return $('#pfee').focus();
      return openPay(d.pt);
    }
    if (d.cu) {
      if (d.cu === CALC.u) return;
      const v = receiptNumber(CALC.a),
        R = {
          twd: 4.61,
          hkd: 1.15,
          usd: .15
        } [st.cur];
      if (CALC.a && !Number.isFinite(v)) return $('#ca').focus();
      const next = CALC.other ?? (v > 0 ? String(d.cu === 'f' ? amt(v) : Math.round(v / R)) : '');
      CALC.other = CALC.a;
      CALC.a = next;
      CALC.u = d.cu;
      return openPay('c');
    }
    if (!P && (b.id === 'pok' || b.id === 'capply') && !$('#pok').disabled) {
      const both = b.id === 'capply';
      const fixed = hasFixed(rt, feeDraft);
      st.pay[rt] = {...feeDraft};
      for (const k of both ? ['a', 'p'] : [rt]) Object.assign(st.pay[k], {
        kind: 'm',
        fee: CALC.p,
        fixed
      });
      sv('pay5', st.pay);
      render();
      closeSheet();
      toast(`${both?'두 결제수단':rt==='a'?'알리페이':'페이팔'}에 ${CALC.p}%${fixed?' + 건당 $0.5':''} 적용`);
      return;
    }
    if (!P) return;
    if (!d.kind && $('#pok').disabled) return $('#pfee').focus();
    if (d.kind === P.kind) return;
    if (d.kind) P.kind = d.kind;
    else if (d.pp) P.pp = d.pp;
    else if (d.u) P.u = d.u === '1';
    else return;
    openPay();
    const field = d.kind ? 'kind' : d.pp ? 'pp' : 'u';
    $('#sheet [aria-pressed=true][data-' + field + ']')?.focus({preventScroll:true});
  };
  function refreshDifference() {
    const label = $('#sheet .qo .r');
    if (label) label.textContent = st.rate && !$('#pok').disabled
      ? `약 ${fmt(paypalDifference(648, P))}원 추가` : '—';
  }
  const fi = $('#pfee');
  if (fi) {
    fi.oninput = () => {
      const raw = fi.value.trim().replace(',', '.');
      const valid = /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw) && Number(raw) <= 20;
      $('#pok').disabled = !valid;
      fi.setAttribute('aria-invalid', !valid);
      $('#ferr').textContent = valid ? '' : '0~20% 사이의 숫자를 입력해 주세요.';
      if (valid) P.fee = Number(raw);
      refreshDifference();
    };
    fi.onfocus = () => fi.select();
  }
  if (P) return;
  let tm;
  const ac = (delay = 0) => {
    clearTimeout(tm);
    const id = ++feeRequest,
      button = $('#pok');
    $('#cr').innerHTML = '';
    button.disabled = true;
    button.textContent = '금액과 날짜를 입력해 주세요';
    if (num(CALC.a) > 0 && num(CALC.k) > 0 && CALC.d) {
      button.textContent = '계산 중…';
      tm = setTimeout(() => {
        if (id === feeRequest) calcFee(id, button)
      }, delay);
    }
  };
  for (const key of ['a', 'k', 'd']) $('#c' + key).oninput = e => {
    if (key === 'a') CALC.other = null;
    CALC[key] = e.target.value;
    ac(400)
  };
  ac();
}
async function calcFee(id, button) {
  const show = (h, p) => {
    if (id !== feeRequest || !button.isConnected || $('#sbg').hidden) return;
    $('#cr').innerHTML = h;
    button.disabled = p === undefined;
    if (!button.disabled) CALC.p = p;
    button.textContent = button.disabled ? (h === '계산 중…' ? h : '입력 내용을 확인해 주세요') : `${CALC.c==='cny'?'알리페이':'페이팔'}에 ${p}%${hasFixed(RT(CALC.c), feeDraft)?' + 건당 $0.5':''} 적용`;
  };
  const y = receiptNumber(CALC.a),
    k0 = receiptNumber(CALC.k),
    c = CALC.c;
  if (!(y > 0) || !(k0 > 0)) return show('결제 금액과 원화 청구액을 입력해 주세요.');
  if (!/^\d{4}-\d\d-\d\d$/.test(CALC.d)) return show('결제일을 입력해 주세요.');
  const T = TODAY();
  if (CALC.d > T) return show('오늘 또는 이전 날짜를 선택해 주세요.');
  const a = c === 'cny' || CALC.u === 'f' ? y : amt(y, c);
  if (!(a > 0 && Number.isFinite(a))) return show('결제 금액을 확인해 주세요');
  show('계산 중…');
  // 지난 결제는 해당 날짜의 고시값만 쓴다. 휴일에 직전 영업일을 반환하는 출처도 제외한다.
  const day = CALC.d, today = day === T;
  const quotes = await Promise.all(today ? [ER(), FZ('latest'), FR('latest')] : [FZ(day), FR(day)]);
  const o = usdMed(today ? quotes : quotes.filter(q=>q?._d===Date.parse(day)), 0);
  if (id !== feeRequest || !feeDraft) return;
  const C = c.toUpperCase(),
    m = o && (C === 'USD' ? o.KRW : o[C] ? o.KRW / o[C] : 0);
  if (!m) return show(today?'환율을 불러오지 못했습니다.':'해당 날짜의 환율이 없습니다.');
  const fixed = hasFixed(RT(c), feeDraft) ? o.KRW * .5 : 0;
  if (k0 <= fixed) return show('청구된 금액이 건당 수수료보다 커야 합니다.');
  const ar = (k0 - fixed) / a;
  let x = ar / m;
  const a3 = c === 'cny' && y > 200 && !feeDraft.u;
  if (a3) x /= 1.03;
  const pp = c !== 'cny' && c !== 'usd' && feeDraft.pp === 'p';
  if (pp) x /= PPF;
  const raw = (x - 1) * 100,
    p = Math.abs(raw) < .15 ? 0 : +raw.toFixed(1);
  if (p < -3 || p > 20) return show(`기준 ${m.toFixed(2)}원 · 청구 ${ar.toFixed(2)}원<br>금액과 결제일, 통화를 확인해 주세요.`);
  const sym = c === 'cny' ? '¥' : FX[c][1],
    ex = a * m * (a3 ? 1.03 : 1) * (pp ? PPF : 1),
    df = Math.round(k0) - Math.round(ex + fixed);
  show(`<div class="cres">${c==='cny'?'':`<div><span>결제 금액</span><b>${sym}${a.toLocaleString(undefined,{minimumFractionDigits:FX[c][3],maximumFractionDigits:FX[c][3]})}</b></div>`}<div><span>${today?'최근 환율':'결제일 환율'}</span><b>${sym}1 = ${m.toFixed(2)}원</b></div><div><span>카드 수수료 제외${a3?' (알리페이 3% 포함)':''}${pp?' (페이팔 환전 1% 포함)':''}</span><b>${fmt(ex)}원</b></div>${fixed?`<div><span>건당 수수료 $0.5</span><b>${fmt(fixed)}원</b></div>`:''}<div><span>청구된 원화</span><b>${fmt(k0)}원</b></div><div><span>차이${fixed?' (정액 제외)':''}</span><b>${df===0?'':df>0?'+':'−'}${fmt(Math.abs(df))}원</b></div><div class="cfx"><span>카드 수수료</span><b>${Math.max(0,p)}%${fixed?' + $0.5':''}</b></div></div>${p<0?'<div class="ds">청구액이 더 적어 0%로 적용</div>':''}<button class="applyBoth" id="capply">알리페이와 페이팔에 모두 적용</button>`, Math.max(0, p))
}
$('#rf').onclick = () => fetchRate(1);
$('#pay').onclick = () => {
  feeDraft = {...st.pay[RT(st.cur)]};
  openPay('s');
};

// 탭 표시가 없는 첫 주소도 뒤로 가기에서 방문 당시의 탭을 복원한다.
if (!location.hash && !history.state?.sh) history.replaceState({tab:st.tab}, '');
function goTab(g, push, keepSearch=false) {
  if (filterOpen && !keepSearch) toggleSearch(false);
  if (push && location.hash !== '#' + g) history.pushState(null, '', '#' + g);
  st.tab = g;
  save();
  render()
}

function syncHash() {
  const h = location.hash.slice(1) || history.state?.tab || st.tab;
  if (h && h !== st.tab) {
    if (filterOpen) toggleSearch(false);
    st.tab = h;
    save();
    render()
  }
}
addEventListener('hashchange', syncHash);
addEventListener('popstate', syncHash);
const toolsMenu = $('#moreTools');
function dismissTools() {
  if (!toolsMenu.open) return;
  toolsMenu.open = false;
  toolsMenu.querySelector('summary').focus({preventScroll:true});
}
toolsMenu.addEventListener('keydown', e=>{
  if (e.key === 'Escape') dismissTools();
});
document.addEventListener('click', e=>{
  if (!toolsMenu.contains(e.target)) toolsMenu.open = false;
});
document.addEventListener('focusin', e=>{
  if (!toolsMenu.contains(e.target)) toolsMenu.open = false;
});
$('#hlp').onclick = () => { dismissTools(); $('#moreTools summary')?.focus({preventScroll:true}); openHelp(); };
$('#packages').onclick = () => {
  const first = $('#packGroups [data-j]');
  if (first && st.tab !== first.dataset.j) goTab(first.dataset.j, 1);
};
$('#packGroups').onclick = e => {
  const tab = e.target.closest('[data-j]');
  if (!tab) return;
  goTab(tab.dataset.j, 1);
  $('#packGroups .on')?.focus({preventScroll:true});
};
$('#jn').onclick = e => {
  const b = e.target.closest('[data-j]');
  if (!b) return;
  goTab(b.dataset.j, 1);
  $('#jn .on')?.focus({preventScroll:true});
};
function syncTheme() {
  document.documentElement.classList.add('rhodes');
  document.querySelector('meta[name=theme-color]').content='#192229';
  sv('theme','rhodes');
  const url=new URL(location.href);
  if(url.searchParams.has('theme')){url.searchParams.delete('theme');history.replaceState(history.state,'',url);}
}
const LOBBY_CHARACTERS = [
 ['amiya','아미야','기본'], ['logos','로고스','기본'], ['ascalon','아스카론','기본'],
 ['moon','아미야 (캐스터)','일렁이는 달빛',21],
 ['logos-new','로고스','검은 날개 아래',21],
 ['ascalon-new','아스카론','옥빛 누대 위에',18],
 ['skybox','스카이박스','하늘 탐색',18],
 ['zuole','좌락','적막의 파국',18],
 ['amiya-guard','아미야 (가드)','천만 개의 우주 속에서',27],
 ['amiya-guard-alt','아미야 (가드)','천만 개의 우주 속에서 · 하마',27],
 ['rosmontis','로즈몬티스','산들바람 같은 꿈',21],
 ['amiya-medic','아미야 (메딕)','우주에 울리는 독주',21]
];
let skinPage=0;
const skinPortrait = key => 'i/skin-'+key+'.webp';
function orderedCharacters(now=Date.now()){
 const keys=new Set(['amiya']);
 for(const {key} of activeSkinItems(now)){
   keys.add(key);
   if(key==='amiya-guard')keys.add('amiya-guard-alt');
 }
 const byKey=new Map(LOBBY_CHARACTERS.map(row=>[row[0],row]));
 return [...keys].map(key=>byKey.get(key));
}
let assistantKeys='';
function syncAssistant(key=document.documentElement.dataset.character){
 const keys=orderedCharacters().map(row=>row[0]);
 const valid=keys.includes(key);
 const next=valid?key:'amiya';
 if(document.documentElement.dataset.character!==next)document.documentElement.dataset.character=next;
 if(!valid)sv('lobbyCharacter','amiya');
 if(assistantKeys!==keys.join(',')){
   assistantKeys=keys.join(',');
   document.dispatchEvent(new Event('assistantAvailability'));
 }
}
// Use the complete transparent frames from the skin viewer in both views.
const LOCAL_FULL_MOTION=Object.freeze(Object.fromEntries(['amiya-guard','amiya-guard-alt','rosmontis','amiya-medic','moon','logos-new'].map(k=>[k,'i/motion/full-'+k+'.webm'])));
const lobbyVideo=$('#lobbyMotion'),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let playingLobby='',lobbyGeneration=0,lobbyAttempt=0,lobbyTimer=0,lobbyDecoded=false,lobbyFailed='',lastLobbyKey='';
function videoHasAlpha(v){
 try{
  const c=document.createElement('canvas');c.width=80;c.height=64;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(v,0,0,c.width,c.height);
  const a=ctx.getImageData(0,0,c.width,c.height).data;let clear=false,solid=false;
  for(let i=3;i<a.length;i+=4){if(a[i]<15)clear=true;if(a[i]>200)solid=true;}
  return clear&&solid;
 }catch{return false;}
}
function stopLobbyMotion(){
 if(!playingLobby&&!lobbyVideo.hasAttribute('src'))return;
 ++lobbyGeneration;++lobbyAttempt;clearTimeout(lobbyTimer);lobbyTimer=0;playingLobby='';lobbyDecoded=false;
 delete document.documentElement.dataset.lobbyMotionReady;lobbyVideo.hidden=true;unloadVideo(lobbyVideo);
 lobbyVideo.preload='none';
}
function lobbyCovered(){
 const sheet=$('#sbg'),adjust=$('#lobbyAdjustPanel');
 return Boolean(document.querySelector('dialog[open]:not(#lobbyViewDialog)')||(sheet&&!sheet.hidden)||(adjust&&!adjust.hidden));
}
function lobbyEligible(key){
 return Boolean(LOCAL_FULL_MOTION[key]&&!document.hidden&&!compactSchedule.matches&&!reducedMotion.matches&&!navigator.connection?.saveData&&!['slow-2g','2g'].includes(navigator.connection?.effectiveType)&&
 (lobbyVideo.canPlayType('video/webm; codecs="vp9"')||lobbyVideo.canPlayType('video/webm')));
}
function syncLobbyMotion(){
 const key=document.documentElement.dataset.character;
 if(lastLobbyKey!==key){lastLobbyKey=key;lobbyFailed='';}
 if(!lobbyEligible(key)){stopLobbyMotion();return;}
 if(playingLobby&&playingLobby!==key)stopLobbyMotion();
 if(lobbyCovered()){
  if(playingLobby===key&&!lobbyVideo.paused){++lobbyAttempt;lobbyVideo.pause();}
  return;
 }
 if(lobbyFailed===key)return;
 if(playingLobby===key){
  if(lobbyDecoded&&lobbyVideo.paused)playLobbyFrame(lobbyGeneration);
  return;
 }
 playingLobby=key;lobbyDecoded=false;const gen=++lobbyGeneration;
 const fail=()=>{if(gen!==lobbyGeneration)return;lobbyFailed=key;stopLobbyMotion();};
 lobbyVideo.onloadeddata=()=>{
  if(gen!==lobbyGeneration)return;
  clearTimeout(lobbyTimer);lobbyTimer=0;
  if(lobbyVideo.videoWidth!==1024||lobbyVideo.videoHeight!==1024||!videoHasAlpha(lobbyVideo)){fail();return;}
  lobbyDecoded=true;playLobbyFrame(gen);
 };
 lobbyVideo.onerror=fail;
 lobbyVideo.defaultMuted=true;lobbyVideo.muted=true;lobbyVideo.volume=0;
 lobbyVideo.preload='auto';
 lobbyTimer=setTimeout(fail,20000);
 lobbyVideo.src=LOCAL_FULL_MOTION[key];lobbyVideo.load();
}
function playLobbyFrame(gen){
 if(gen!==lobbyGeneration||!lobbyDecoded||lobbyCovered()||!lobbyEligible(playingLobby))return;
 const attempt=++lobbyAttempt,key=playingLobby;
 lobbyVideo.play().then(()=>{
  if(gen!==lobbyGeneration||attempt!==lobbyAttempt)return;
  if(lobbyCovered()||!lobbyEligible(key)){lobbyVideo.pause();return;}
  lobbyVideo.hidden=false;document.documentElement.dataset.lobbyMotionReady='true';
 }).catch(e=>{
  if(gen!==lobbyGeneration||attempt!==lobbyAttempt||lobbyCovered())return;
  lobbyFailed=key;stopLobbyMotion();
 });
}
compactSchedule.addEventListener('change',syncLobbyMotion);
reducedMotion.addEventListener('change',syncLobbyMotion);
navigator.connection?.addEventListener?.('change',syncLobbyMotion);
document.addEventListener('visibilitychange',syncLobbyMotion);
window.addEventListener('pagehide',stopLobbyMotion);
window.addEventListener('pageshow',syncLobbyMotion);
new MutationObserver(syncLobbyMotion).observe(document.documentElement,{attributes:true,attributeFilter:['data-character']});
new MutationObserver(records=>{
 if(records.some(({target,type,addedNodes})=>type==='attributes'?
   (target.tagName==='DIALOG'||target.id==='sbg'||target.id==='lobbyAdjustPanel'):
   [...addedNodes].some(n=>n.nodeType===1&&(n.tagName==='DIALOG'||n.id==='lobbyAdjustPanel'||n.querySelector?.('dialog,#lobbyAdjustPanel')))))syncLobbyMotion();
}).observe(document.body,{attributes:true,attributeFilter:['open','hidden'],childList:true,subtree:true});
function unloadVideo(v){if(!v)return;v.pause();v.onloadeddata=null;v.onerror=null;if(v.hasAttribute('src')){v.removeAttribute('src');v.load();}}
// Extracted client localization; Skybox is not in the KR skin table (CN-derived provisional translation).
const SKIN_OFFICIAL_DATA=Object.freeze({"moon":{"locale":"kr","name":"일렁이는 달빛","group":"테스트 컬렉션/XXIII","model":"Amiya","drawer":["温泉瓜"],"colors":["#76a480","#f0ab92","#99bba1","#76a480","#faa180"],"dialog":"테스트 컬렉션 시리즈 - 일렁이는 달빛. 우정을 띠로 삼고 축복을 비단으로 삼아, 모두의 마음을 엮어 만든 새 옷을 걸쳤습니다. 은은한 달빛 아래 마음은 따뜻해지고, 기뻐서 살짝 흔들리는 아미야의 두 귀는 한층 더 복슬복슬해졌습니다."},"logos-new":{"locale":"kr","name":"검은 날개 아래","group":"테스트 컬렉션/XXIII","model":"Logos","drawer":["Skade"],"colors":["#242e46","#ff9a46","#242e46","#242e46","#f58340"],"dialog":"테스트 컬렉션 시리즈 - 검은 날개 아래. 노래가 두 날개에 깃들어 협곡 사이로 피어오른 옅은 안개를 걷어냅니다. 젊은 밴시는 우산을 쓰고 나직이 영창하며 방황하는 여행자를 위로합니다."},"ascalon-new":{"locale":"kr","name":"옥빛 누대 위에","group":"테스트 컬렉션/XXIII","model":"Ascalon","drawer":["若干爪"],"colors":["#3db5b6","#c05286","#1f4773","#1f4773","#c05286"],"dialog":"테스트 컬렉션 시리즈 - 옥빛 누대 위에. 뒤돌아보지 않아도 아스카론은 등 뒤의 풍경을 알고 있습니다. 자잘한 웃음소리와 서로를 쫓으며 스쳐 지나가는 기류, 그 모든 것이 바로 그녀의 친구들입니다. 그래서 그녀는 이곳에 조용히 앉아 잠시나마 평안을 누리기로 합니다."},"skybox":{"locale":"zh_CN","name":"하늘 탐색","group":"EPOQUE LXII","model":"Skybox","drawer":["臼"],"colors":["#a85131","#2f9084","#8a3f23","#335965","#1f3638"],"dialog":"교대 시간, 좋아하는 바이커 재킷을 걸친 스카이박스가 국경 초소에서 압수한 천체망원경을 꺼냅니다."},"zuole":{"locale":"kr","name":"적막의 파국","group":"테스트 컬렉션/XVIII","model":"Zuo Le","drawer":["九日九号"],"colors":["#5d7284","#eff0ee","#903152","#172434","#546e81"],"dialog":"테스트 컬렉션 시리즈 - 적막의 파국. 좌락이 둔 신의 한 수. 바둑판의 19줄에서 흑백의 64칸에 이르기까지, 이 칼을 쥔 자는 오래도록 자신과 대국하며, 드디어 대국마다 천차만별이지만 그 이치는 하나로 통한다는 걸 깨달았습니다."},"rosmontis":{"locale":"kr","name":"산들바람 같은 꿈","group":"테스트 컬렉션/XVIII","model":"Rosmontis","drawer":["Liyu黎"],"colors":["#9281b0","#eafbfe","#2a3b52","#172434","#9281b0"],"dialog":"테스트 컬렉션 시리즈 - 산들바람 같은 꿈. 이건 로즈몬티스의 연보랏빛 꿈입니다. 꿈속에서, 기억의 깊은 곳에는 부드러운 꽃들이 만개했고, 로즈몬티스는 치맛자락을 나부끼며 동료들과 함께 그 설레는 미래로 향합니다."},"amiya-guard":{"locale":"kr","name":"천만 개의 우주 속에서","group":"테스트 컬렉션/XVIII","model":"Amiya","drawer":["三目YYB"],"colors":["#3b7d9a","#eaf0f9","#2a3349","#1b1e31","#3b7d9a"],"dialog":"테스트 컬렉션 시리즈 - 천만 개의 우주 속에서. 아미야는 희망을 찾는 길에 올랐습니다. 설령 오리지늄으로 인해 세상이 파괴된다 해도, 그녀는 수천수만 개의 우주 속에서 당신을, 그리고 희망을 찾아낼 것입니다."},"amiya-medic":{"locale":"kr","name":"우주에 울리는 독주","group":"테스트 컬렉션/XIV","model":"Amiya","drawer":["min"],"colors":["#010625","#0524e3","#3c0513","#323145","#826c76"],"dialog":"테스트 탄생 기념 컬렉션 1101 - 우주에 울리는 독주. 방주가 실은 꿈의 고치가 은하수로 날아가 빛나는 실이 되었고, 모두의 사랑이 그 실을 엮어 아미야만을 위한 옷을 만들었습니다. 그리고 남은 실은 소원과 함께 바이올린이 되었습니다."}});
const SKIN_DESCRIPTION=Object.freeze(Object.fromEntries(Object.entries(SKIN_OFFICIAL_DATA).map(([k,v])=>[k,v.dialog])));
const MOON_GIFT={name:'바니 계화사탕',cn:'兔兔桂花糖',image:'i/events/amiya-moon-gift.webp',source:'https://www.taptap.cn/moment/884828190894197043?group_id=53933'};
// Official game Sprite sources: 292×552 shop, 180×180 avatar, 180×360 detail.
const OFFICIAL_SHOP='i/official-shop/';
const SKIN_GROUP_ORDER=['skin-test23','skin-epoque62','skin-test18','skin-test14'];
const SKIN_GROUP_ASSET={'skin-test23':'2026-sale-5','skin-epoque62':'2026-epoque-13','skin-test18':'2025-sale-4','skin-test14':'2024-sale-4'};
const skinGroupAsset=g=>SKIN_GROUP_ASSET[g.key]||'2026-sale-5';
const skinBrandAsset=g=>g.key==='skin-epoque62'?'brand-epoque':'brand-sale';
const skinBrand=g=>g.key==='skin-epoque62'?'EPOQUE':'Test Collection';
const skinPortraitAsset=(key,kind='portrait')=>OFFICIAL_SHOP+kind+'-'+key+'.png';
function activeSkinItems(now=Date.now()){
 return OUTFIT_SALES.filter(g=>g.start<=now&&now<g.end).sort((a,b)=>SKIN_GROUP_ORDER.indexOf(a.key)-SKIN_GROUP_ORDER.indexOf(b.key)).flatMap(g=>g.items.map(([op,cn,price,note,kr])=>({group:g,op,cn,price,note,kr,key:LOBBY_CHARACTERS.find(r=>r[2]===kr)?.[0]}))).filter(r=>r.key);
}
function skinShopPage(){
 const now=Date.now(),active=activeSkinItems(now);
 if(!active.length)return '<p class="skinShopEmpty">현재 판매 중인 스킨이 없습니다.</p>';
 const cards=active.map(({group:g,op,kr,key,price})=>{
 const days=Math.max(1,Math.floor((g.end-now)/86400000));
 return `<button type="button" class="skinShopCard" data-skin-detail="${key}" aria-label="${esc(op+' '+kr+' 상세 보기')}"><div class="skinShopArt"><img class="officialSkinPortrait" src="${skinPortraitAsset(key)}" alt="${esc(op+' '+kr)}" loading="lazy"><span class="skinDays">잔여 ${days}일</span>${key==='moon'?'<span class="skinGift" aria-label="프로필 아이콘 선물"><img src="'+MOON_GIFT.image+'" alt=""><b>GIFT</b></span>':''}<div class="skinShopLabel"><img class="skinBrandLogo" src="${OFFICIAL_SHOP+skinBrandAsset(g)}.png" alt="${skinBrand(g)}"><b>${esc(kr)}</b><small>${esc(op)}</small></div></div><div class="skinShopPrice"><img src="${OFFICIAL_SHOP}shop-icon-diamond.png" alt="순오리지늄"> ${price}</div></button>`;
 });
 skinPage=Math.max(0,Math.min(skinPage,cards.length-1));
 return '<div class="skinShopShell"><div class="skinShopGrid" tabindex="0" aria-label="판매 스킨 목록">'+cards.join('')+'</div>'+(cards.length>2?`<div class="skinPager"><button data-skin-page="-1" aria-label="이전 스킨">‹</button><button data-skin-page="1" aria-label="다음 스킨">›</button></div>`:'')+'</div>';
}
let skinDetailInvoker=null,skinDetailGeneration=0;
const skinArtAsset=key=>OFFICIAL_SHOP+'art-'+key+'.webp';
// Crop registration in full-frame pixels mapped to the 2080 x 1664 clips.
// [scale, left, top, phase in frames at 30 fps]. Keep the entire outer illustration.
const skinDetailCrops={
 'logos-new':[3.358,1010,612,40],moon:[2.549,537,364,44],
 rosmontis:[2.991,693,832,22],'amiya-medic':[2.703,610,511,13],
 'amiya-guard':[4.196,1693,710,7],'amiya-guard-alt':[2.36,503,14,100]
};
function addSkinDetailLayer(base,key){
 const crop=skinDetailCrops[key];
 if(!crop||navigator.connection?.saveData||!base.requestVideoFrameCallback||
    !CSS.supports('mask-image','radial-gradient(black,transparent)'))return;
 const [scale,x,y,frames]=crop,unit=100/(1024*scale);
 const frame=document.createElement('div'),hd=document.createElement('video');
 frame.className='skinHDFrame';frame.setAttribute('aria-hidden','true');
 hd.preload="auto";hd.muted=true;hd.playsInline=true;hd.loop=true;hd.disablePictureInPicture=true;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 Object.assign(canvas.style,{left:x*unit+'%',top:y*unit+'%',width:2080*unit+'%',height:1664*unit+'%',opacity:'0'});
 frame.append(canvas);base.after(frame);
 const resize=new ResizeObserver(()=>{
  canvas.width=Math.min(2080,Math.ceil(canvas.clientWidth*devicePixelRatio*1.5));
  canvas.height=Math.round(canvas.width*.8);
  ctx.imageSmoothingQuality='medium';
  ctx.globalCompositeOperation='copy';
 });
 resize.observe(canvas);
 let callback,active=true;
 function dispose(){
  if(!active)return;
  active=false;resize.disconnect();if(callback!=null)base.cancelVideoFrameCallback(callback);frame.remove();unloadVideo(hd);
 }
 function sync(){
  if(!active)return;
  callback=base.requestVideoFrameCallback(sync);
  if(!hd.duration||hd.seeking||hd.readyState<2){canvas.style.opacity='0';return;}
  const target=(base.currentTime+frames/30)%hd.duration;
  const drift=target-hd.currentTime,delta=drift-Math.round(drift/hd.duration)*hd.duration;
  if(Math.abs(delta)<.05){
   ctx.drawImage(hd,0,0,canvas.width,canvas.height);
   canvas.style.opacity='1';
  }else canvas.style.opacity='0';
  if(Math.abs(delta)>1)hd.currentTime=(target+.2)%hd.duration;
  else hd.playbackRate=1+Math.max(-.5,Math.min(.5,delta*5));
 }
 hd.onerror=dispose;
 hd.onloadeddata=()=>{
  if(!active)return;
  hd.currentTime=(base.currentTime+frames/30)%hd.duration;
  hd.play().then(()=>{if(active)sync();},dispose);
 };
 hd.src='i/motion/adjust-'+key+'.webm';
 return dispose;
}
const SKIN_PREVIEW=LOCAL_FULL_MOTION;
const skinPreview=(key)=>SKIN_PREVIEW[key]||null;
// Standard play/stop vector; same white square and dark glyph treatment as the original zoom/form icons.
const skinMotionIcon='<svg class="skinPlayGlyph" viewBox="0 0 60 60" aria-hidden="true" focusable="false"><path d="M23 16.5 43.5 30 23 43.5Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg><svg class="skinStopGlyph" viewBox="0 0 60 60" aria-hidden="true" focusable="false"><rect x="19" y="19" width="22" height="22" rx="0.5" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
function openSkinDetail(key,invoker){
 const items=activeSkinItems(),index=items.findIndex(r=>r.key===key);
 if(index<0)return;
 const {group,op,cn,kr}=items[index],dialog=$('#skinDetailDialog'),alreadyOpen=dialog.open;
 dialog.dataset.activeSkinKey=key;dialog.dataset.activeSkinKeys=items.map(i=>i.key).join(',');
 const meta=SKIN_OFFICIAL_DATA[key],palette=meta.colors;
 if(!alreadyOpen)skinDetailInvoker=invoker;
 dialog._skinZoomCleanup?.();
 dialog._skinStopMotion?.();
 dialog.classList.remove('art-only');dialog.querySelector('.skinGameBack').setAttribute('aria-label','뒤로가기');
 unloadVideo($('#skinDetailVideo'));
 const gen=++skinDetailGeneration,relative=n=>items[(index+n+items.length)%items.length];
 const offsets=items.length>=5?[-2,-1,0,1,2]:items.length>=3?[-1,0,1]:[0];
 const carousel=offsets.map(n=>{
 const r=relative(n);
 return `<button type="button" data-detail-select="${r.key}" class="skinDetailSlide ${n===0?'current':Math.abs(n)===2?'outer':'near'}" aria-label="${esc(r.op+' '+r.kr)}" aria-current="${n===0?'true':'false'}" ${n===0?'data-detail-current':''}><img class="skinSlidePortrait" src="${skinPortraitAsset(r.key)}" alt=""><img class="skinSlideBrand" src="${OFFICIAL_SHOP+skinBrandAsset(r.group)}.png" alt=""><span>${esc(r.kr)}</span></button>`;
 }).join('');
 $('#skinDetailTitle').textContent=op+' · '+kr;
 $('#skinDetailBody').innerHTML=`<div class="skinDetailMedia" data-skin-group-theme="${skinGroupAsset(group)}" style="--skin-main:${palette[0]};--skin-accent:${palette[1]};--skin-card:${palette[3]};--skin-name:${palette[4]}"><img class="skinBackdropBrand" src="${OFFICIAL_SHOP+skinGroupAsset(group)}.png" alt="" aria-hidden="true"><button type="button" id="skinViewAdjust" class="skinDetailCrosshair" aria-label="위치 조정" title="위치 조정" aria-pressed="false"><img src="${OFFICIAL_SHOP}select-deco-static.png" alt=""></button>
 <div class="skinDetailVisual"><div class="skinDetailRender"><img class="skinDetailArtwork" src="${skinArtAsset(key)}" alt="${esc(op+' '+kr+' 전체 일러스트')}"><video id="skinDetailVideo" muted playsinline preload="none" loop disablepictureinpicture disableremoteplayback hidden aria-label="Live2D"></video></div></div>
 <aside class="skinDetailPortraits" aria-label="게임 속 초상화"><img id="skinDetailAvatar" src="${skinPortraitAsset(key,'avatar')}" alt="${esc(op+' 정사각 초상화')}"><img id="skinDetailTall" src="${skinPortraitAsset(key,'tall')}" alt="${esc(op+' 세로 초상화')}"></aside>
 <div class="skinDetailCaption"><img class="skinDetailDeco" src="${OFFICIAL_SHOP+skinGroupAsset(group)}-deco.png" alt="${skinBrand(group)}"><p class="skinDetailCaptionName"><span>${esc(meta.model)}</span><small>일러스트 · ${esc(meta.drawer.join(", "))}</small></p><p class="skinDescription" data-source="${meta.locale}">${esc(SKIN_DESCRIPTION[key]||'')}</p>${key==='moon'?'<div class="skinDetailGift"><img src="'+MOON_GIFT.image+'" alt=""><div><b>'+MOON_GIFT.name+' ×1</b><small>프로필 아이콘</small></div></div>':''}</div>
 <div class="skinDetailToolbar"><div class="skinGameControls"><button type="button" id="skinDetailZoom" aria-label="일러스트 확대" title="일러스트 확대" aria-pressed="false"><img src="i/official-ui/zoom.png" alt=""></button>${key==='amiya-guard'?'<button type="button" id="skinFormSwitch" aria-label="말에서 내린 모습으로 전환" title="말에서 내린 모습으로 전환" data-form="amiya-guard"><img src="i/official-ui/form-mount.png" alt=""></button>':''}<span id="skinMotionSlot"></span></div></div><p id="skinDetailMotionNote" role="status" hidden></p>
 <div class="skinViewAdjustTools" hidden role="group" aria-label="위치 조정"><button type="button" id="skinViewSmaller" aria-label="축소" title="축소">−</button><button type="button" id="skinViewReset" aria-label="처음 위치로" title="처음 위치로"><img src="i/official-ui/adjust-reset.png" alt=""></button><button type="button" id="skinViewLarger" aria-label="확대" title="확대">+</button></div>
 <div class="skinZoomControls" hidden role="group" aria-label="일러스트 확대 조절"><button type="button" id="skinZoomOut" aria-label="축소" title="축소">−</button><button type="button" id="skinZoomFit" aria-label="전체 맞춤" title="전체 맞춤"><img src="i/official-ui/adjust-reset.png" alt=""></button><button type="button" id="skinZoomIn" aria-label="확대" title="확대">+</button></div>
 </div>
 <div class="skinDetailInfo"><div class="skinDetailCollection" style="--skin-main:${palette[0]}"><small>#OUTFIT OF THE DAY</small><b>${esc(meta.group)}</b></div>
 <div class="skinDetailCarousel" role="group" aria-label="다른 의상 선택"><div class="skinDetailRail">${carousel}</div>
 ${items.length>1?'<button type="button" class="skinDetailArrow prev" data-detail-step="-1" aria-label="이전 스킨"><img src="i/official-shop/select-skin-back.png" alt=""></button><button type="button" class="skinDetailArrow next" data-detail-step="1" aria-label="다음 스킨"><img src="i/official-shop/select-skin-back.png" alt=""></button>':''}</div><img class="skinDetailPointer" src="i/official-shop/select-right-tri.png" alt="" aria-hidden="true"><p class="skinDetailOperator">오퍼레이터 <b>${esc(op)}</b> 의상</p></div>`;
 let selectedForm=key,revision=0,down=null,playing=false,loadingTimer=0,scale=1,panX=0,panY=0;
 const body=$('#skinDetailBody'),v=$('#skinDetailVideo'),noteEl=$('#skinDetailMotionNote'),visual=body.querySelector('.skinDetailVisual'),media=body.querySelector('.skinDetailMedia'),art=body.querySelector('.skinDetailArtwork');
 const caption=body.querySelector('.skinDetailCaption'),info=body.querySelector('.skinDetailInfo');
 // Retain the existing popup and full illustration. Only the right carousel and viewer tools change.
 for(const name of ['--skin-main','--skin-accent','--skin-card','--skin-name'])info.style.setProperty(name,media.style.getPropertyValue(name));
 info.prepend(caption);
 // Real fit from available modal dimensions and the full natural description content.
 // The selected portrait is proportionally sized by the resulting rail, not viewport height.
 body.scrollTop=0;caption.scrollTop=0;
 const px=value=>Number.parseFloat(value)||0;
 let fitFrame=0;
 function fitSkinDetail(){
  fitFrame=0;
  if(!dialog.open||dialog.classList.contains('art-only')||skinDetailGeneration!==gen)return;
  const H=body.clientHeight,W=body.clientWidth;
  if(!H||!W||!info.clientWidth)return;
  const stack=getComputedStyle(body).getPropertyValue('--skin-stacked').trim()==='1';
  const cs=getComputedStyle(caption),is=getComputedStyle(info);
  const kids=[...caption.children].filter(e=>getComputedStyle(e).display!=='none');
  // Children never flex-shrink, so the intrinsic description height remains measurable
  // even when the caption is its own scrollable region. Recomputes on width/font/image change.
  const natural=Math.ceil(px(cs.paddingTop)+px(cs.paddingBottom)+px(cs.borderTopWidth)+px(cs.borderBottomWidth)
    +kids.reduce((sum,e)=>{const s=getComputedStyle(e);return sum+e.getBoundingClientRect().height+px(s.marginTop)+px(s.marginBottom)},0)
    +Math.max(0,kids.length-1)*px(cs.rowGap))+1;
  const paddingY=px(is.paddingTop)+px(is.paddingBottom),paddingX=px(is.paddingLeft)+px(is.paddingRight);
  const gap=px(is.rowGap);
  const avail=Math.max(1,Math.floor(H-paddingY-gap)-2);
  const railMax=Math.max(105,Math.floor((info.clientWidth-paddingX)*1.05));
  const railMin=Math.min(railMax,Math.max(110,Math.min(180,Math.round(H*(stack?.18:.29)))));
  let stage=H,rail=railMin,cap=natural,mode='none',infoHeight=H;
  if(stack){
   const stageMin=Math.max(132,Math.min(235,Math.round(H*.23)));
   const captionMin=Math.min(natural,96);
   if(avail<stageMin+railMin+captionMin){
    // Truly tiny view: explicit scrollable body. Nothing is cut off.
    mode='body';stage=Math.max(150,Math.min(W,Math.round(H*.65)));
    rail=Math.min(railMax,Math.max(125,Math.round(H*.35)));cap=natural;
    infoHeight=cap+rail+paddingY+gap+2;
   }else{
    cap=Math.min(natural,avail-stageMin-railMin);
    const remaining=avail-cap;
    rail=Math.max(railMin,Math.min(railMax,remaining-stageMin,Math.round(remaining*(W<=480?.42:.46))));
    stage=remaining-rail;
    infoHeight=H-stage;
    if(cap<natural-1)mode='caption';
   }
  }else{
   if(avail<railMin+Math.min(natural,80)){mode='info';rail=railMin;cap=natural;}
   else{
    rail=Math.min(railMax,Math.max(railMin,avail-natural));
    cap=Math.min(natural,avail-rail);
    if(cap<natural-1)mode='caption';
   }
  }
  const sizes={'--skin-stage-h':stage,'--skin-caption-h':cap,'--skin-rail-h':rail,'--skin-info-h':infoHeight};
  for(const [key,value] of Object.entries(sizes)){const val=Math.max(1,Math.floor(value))+'px';if(body.style.getPropertyValue(key)!==val)body.style.setProperty(key,val);}
  if(body.dataset.skinScroll!==mode)body.dataset.skinScroll=mode;
  body.dataset.skinRailCompact=String(rail<180);
  if(mode==='caption'){caption.tabIndex=0;caption.setAttribute('role','region');caption.setAttribute('aria-label','의상 설명 스크롤');}
  else{caption.removeAttribute('tabindex');caption.removeAttribute('role');caption.removeAttribute('aria-label');}
  if(mode==='body')body.tabIndex=0;else body.removeAttribute('tabindex');
  if(mode==='info')info.tabIndex=0;else info.removeAttribute('tabindex');
 }
 function scheduleSkinFit(){
  if(fitFrame)cancelAnimationFrame(fitFrame);
  fitFrame=requestAnimationFrame(fitSkinDetail);
 }
 const zoom=$('#skinDetailZoom'),form=$('#skinFormSwitch'),slot=$('#skinMotionSlot'),zoomTools=body.querySelector('.skinZoomControls');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pointers=new Map();
  const crosshair=body.querySelector('#skinViewAdjust'),viewTools=body.querySelector('.skinViewAdjustTools'),renderLayer=visual.querySelector('.skinDetailRender');
 let viewScale=1,viewX=0,viewY=0,viewAdjust=false;
 const releasePointers=()=>{for(const id of pointers.keys()){try{if(visual.hasPointerCapture(id))visual.releasePointerCapture(id)}catch{}}pointers.clear();visual.classList.remove('skinZoomDragging');};
 function paintViewAdjust(){
  const lim=.26+Math.max(0,(viewScale-1)*.5);
  viewX=clamp(viewX,-lim,lim);viewY=clamp(viewY,-lim,lim);
  renderLayer.style.setProperty('--preview-x',(viewX*100)+'%');renderLayer.style.setProperty('--preview-y',(viewY*100)+'%');
  renderLayer.style.setProperty('--preview-scale',viewScale);
  $('#skinViewSmaller').disabled=viewScale<=.7001;$('#skinViewLarger').disabled=viewScale>=2.4999;
 }
 function resetViewAdjust(){viewScale=1;viewX=viewY=0;paintViewAdjust();}
 function viewScaleAt(next,clientX,clientY,toX=clientX,toY=clientY){
  const r=visual.getBoundingClientRect();if(!r.width||!r.height)return;
  const cx=r.left+r.width/2,cy=r.top+r.height/2;next=clamp(next,.7,2.5);
  viewX=((toX-cx)-(clientX-cx-viewX*r.width)*(next/viewScale))/r.width;
  viewY=((toY-cy)-(clientY-cy-viewY*r.height)*(next/viewScale))/r.height;
  viewScale=next;paintViewAdjust();
 }
 function viewCenterScale(next){const r=visual.getBoundingClientRect();viewScaleAt(next,r.left+r.width/2,r.top+r.height/2);}
 function setViewAdjust(on,focus=false){
  releasePointers();viewAdjust=on;visual.classList.toggle('is-preview-adjusting',on);viewTools.hidden=!on;
  crosshair.setAttribute('aria-pressed',String(on));
  crosshair.setAttribute('aria-label',on?'위치 조정 끝내기':'위치 조정');crosshair.title=crosshair.getAttribute('aria-label');
  if(on){visual.tabIndex=0;visual.setAttribute('role','group');visual.setAttribute('aria-label','위치 조정: 드래그로 옮기고, 휠이나 두 손가락으로 확대·축소');if(focus)visual.focus({preventScroll:true});}
  else if(!dialog.classList.contains('art-only')){visual.removeAttribute('tabindex');visual.removeAttribute('role');visual.removeAttribute('aria-label');if(focus)crosshair.focus({preventScroll:true});}
 }
 crosshair.onclick=()=>{setViewAdjust(!viewAdjust,true);};
 $('#skinViewSmaller').onclick=()=>viewCenterScale(viewScale/1.15);
 $('#skinViewLarger').onclick=()=>viewCenterScale(viewScale*1.15);
 $('#skinViewReset').onclick=resetViewAdjust;
 paintViewAdjust();

 function paintZoom(){
  const w=visual.clientWidth,h=visual.clientHeight,nw=art.naturalWidth||w,nh=art.naturalHeight||h,fit=Math.min(w/nw,h/nh);
  const bx=Math.max(0,(nw*fit*scale-w)/2),by=Math.max(0,(nh*fit*scale-h)/2);
  panX=clamp(panX,-bx,bx);panY=clamp(panY,-by,by);
  visual.style.setProperty('--skin-zoom',scale);visual.style.setProperty('--skin-pan-x',panX+'px');visual.style.setProperty('--skin-pan-y',panY+'px');
  $('#skinZoomOut').disabled=scale<=1.001;$('#skinZoomIn').disabled=scale>=3.999;
 }
 function scaleAt(next,clientX,clientY,toX=clientX,toY=clientY){
  const r=visual.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  next=clamp(next,1,4);
  panX=(toX-cx)-(clientX-cx-panX)*(next/scale);
  panY=(toY-cy)-(clientY-cy-panY)*(next/scale);
  scale=next;paintZoom();
 }
 function setZoom(on){
  if(on)setViewAdjust(false);releasePointers();
  visual.classList.toggle('is-zoomed',on);media.classList.toggle('show-zoom',on);dialog.classList.toggle('art-only',on);zoomTools.hidden=!on;
  dialog.querySelector('.skinGameBack').setAttribute('aria-label',on?'상세로 돌아가기':'뒤로가기');
  zoom.setAttribute('aria-pressed',String(on));zoom.setAttribute('aria-label',on?'확대 끝내기':'일러스트 확대');zoom.title=on?'확대 끝내기':'일러스트 확대';
  scale=on?1.55:1;panX=panY=0;
  if(on){visual.tabIndex=0;visual.setAttribute('role','group');visual.setAttribute('aria-label','일러스트 확대: 드래그로 옮기고, 휠이나 두 손가락으로 확대·축소');}
  else{visual.removeAttribute('tabindex');visual.removeAttribute('role');visual.removeAttribute('aria-label');}
  paintZoom();if(!on)scheduleSkinFit();
 }
 const showNote=(t)=>{noteEl.textContent=t;noteEl.hidden=!t;};
 function updateMotionControl(){
  slot.replaceChildren();
  if(skinPreview(selectedForm)){
   const b=document.createElement('button');b.type='button';b.id='skinDetailPlay';b.className='skinMotionButton';b.innerHTML=skinMotionIcon;
   b.setAttribute('aria-label','Live2D 재생');b.title='Live2D 재생';b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>playing?stopMotion():startMotion());slot.append(b);
  }
  slot.hidden=!slot.children.length;
 }
 let clearDetailLayer;
 function stopMotion(){
  clearDetailLayer?.();clearDetailLayer=null;
  revision++;playing=false;clearTimeout(loadingTimer);loadingTimer=0;unloadVideo(v);v.hidden=true;art.hidden=false;
  visual.classList.remove('is-video');media.classList.remove('show-video');showNote('');
  const b=$('#skinDetailPlay');if(b){b.setAttribute('aria-pressed','false');b.removeAttribute('aria-busy');b.setAttribute('aria-label','Live2D 재생');b.title='Live2D 재생';}
  if(!dialog.classList.contains('art-only'))dialog.querySelector('.skinGameBack').setAttribute('aria-label','뒤로가기');
 }
 function startMotion(){
  const src=skinPreview(selectedForm);if(!src)return;
  stopMotion();setZoom(false);
  if(!v.canPlayType('video/webm; codecs="vp9"')&&!v.canPlayType('video/webm')){showNote('이 브라우저에서는 Live2D를 재생할 수 없습니다.');return;}
  const rev=revision,valid=()=>skinDetailGeneration===gen&&revision===rev&&dialog.open;
  const fail=(message='Live2D를 재생하지 못했습니다. 다시 시도해 주세요.')=>{if(!valid())return;stopMotion();showNote(message);};
  playing=true;
  const b=$('#skinDetailPlay');if(b){b.setAttribute('aria-pressed','true');b.setAttribute('aria-busy','true');b.setAttribute('aria-label','Live2D 끄기');b.title='Live2D 끄기';}
  dialog.querySelector('.skinGameBack').setAttribute('aria-label','일러스트로 돌아가기');
  showNote('Live2D 불러오는 중…');
  v.defaultMuted=true;v.muted=true;v.volume=0;
  v.onloadeddata=()=>{if(!valid()||!v.hasAttribute('src'))return;clearTimeout(loadingTimer);loadingTimer=0;visual.classList.add('is-video');media.classList.add('show-video');v.hidden=false;art.hidden=true;clearDetailLayer=addSkinDetailLayer(v,selectedForm);if(b)b.removeAttribute('aria-busy');showNote('');};
  v.onerror=()=>fail();
  loadingTimer=setTimeout(()=>fail('Live2D를 불러오지 못했습니다. 다시 시도해 주세요.'),20000);
  v.src=src;
  v.play().catch(()=>fail());
 }
 dialog._skinStopMotion=stopMotion;
 updateMotionControl();
 zoom.onclick=()=>{stopMotion();setZoom(true);visual.focus({preventScroll:true});};
 const closeZoom=()=>{setZoom(false);zoom.focus({preventScroll:true});};
 const closeMotion=()=>{stopMotion();$('#skinDetailPlay')?.focus({preventScroll:true});};
 dialog.querySelector('.skinGameBack').onclick=e=>{if(viewAdjust){e.stopPropagation();setViewAdjust(false,true);}else if(dialog.classList.contains('art-only')){e.stopPropagation();closeZoom();}else if(playing){e.stopPropagation();closeMotion();}};
 dialog.oncancel=e=>{if(viewAdjust){e.preventDefault();setViewAdjust(false,true);}else if(dialog.classList.contains('art-only')){e.preventDefault();closeZoom();}else if(playing){e.preventDefault();closeMotion();}};
 function centerScale(next){const r=visual.getBoundingClientRect();scaleAt(next,r.left+r.width/2,r.top+r.height/2);}
 $('#skinZoomOut').onclick=()=>centerScale(scale/1.2);
 $('#skinZoomIn').onclick=()=>centerScale(scale*1.2);
 $('#skinZoomFit').onclick=()=>{scale=1;panX=panY=0;paintZoom();};
 const wheel=e=>{if(viewAdjust){e.preventDefault();viewScaleAt(viewScale*Math.exp(-e.deltaY*(e.deltaMode===1?.03:.0018)),e.clientX,e.clientY);return;}if(!dialog.classList.contains('art-only'))return;e.preventDefault();scaleAt(scale*Math.exp(-e.deltaY*(e.deltaMode===1?.03:.0018)),e.clientX,e.clientY);};
 visual.addEventListener('wheel',wheel,{passive:false});
 visual.onpointerdown=e=>{
  if((!viewAdjust&&!dialog.classList.contains('art-only'))||(e.pointerType==='mouse'&&e.button!==0))return;
  if(pointers.size>=2)return;e.preventDefault();pointers.set(e.pointerId,[e.clientX,e.clientY]);
  try{visual.setPointerCapture(e.pointerId);}catch{}visual.classList.add('skinZoomDragging');
 };
 visual.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||(!viewAdjust&&!dialog.classList.contains('art-only')))return;e.preventDefault();
  const before=[...pointers.values()];const old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(before.length===2){
   const after=[...pointers.values()],dist=p=>Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),
    mid=p=>[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],a=mid(before),b=mid(after),d=dist(before);
   if(d>1){if(viewAdjust)viewScaleAt(viewScale*dist(after)/d,a[0],a[1],b[0],b[1]);else scaleAt(scale*dist(after)/d,a[0],a[1],b[0],b[1]);}
  }else if(viewAdjust){viewX+=(e.clientX-old[0])/Math.max(1,visual.clientWidth);viewY+=(e.clientY-old[1])/Math.max(1,visual.clientHeight);paintViewAdjust();}else{panX+=e.clientX-old[0];panY+=e.clientY-old[1];paintZoom();}
 };
 const endPointer=e=>{pointers.delete(e.pointerId);if(!pointers.size)visual.classList.remove('skinZoomDragging');};
 visual.onpointerup=visual.onpointercancel=visual.onlostpointercapture=endPointer;
 visual.ondblclick=e=>{if(viewAdjust){e.preventDefault();resetViewAdjust();return;}if(dialog.classList.contains('art-only')){e.preventDefault();scaleAt(scale>1.01?1:1.55,e.clientX,e.clientY);}};
 visual.onkeydown=e=>{
  if(viewAdjust){const r=visual.getBoundingClientRect();if(e.key==='+'||e.key==='='){e.preventDefault();viewCenterScale(viewScale*1.15);}else if(e.key==='-'){e.preventDefault();viewCenterScale(viewScale/1.15);}else if(e.key==='0'||e.key==='Home'){e.preventDefault();resetViewAdjust();}else if(e.key.startsWith('Arrow')){e.preventDefault();viewX+=(e.key==='ArrowLeft'?-32:e.key==='ArrowRight'?32:0)/Math.max(1,r.width);viewY+=(e.key==='ArrowUp'?-32:e.key==='ArrowDown'?32:0)/Math.max(1,r.height);paintViewAdjust();}return;}
  if(!dialog.classList.contains('art-only'))return;
  if(e.key==='+'||e.key==='='){e.preventDefault();centerScale(scale*1.2);}
  else if(e.key==='-'){e.preventDefault();centerScale(scale/1.2);}
  else if(e.key==='0'||e.key==='Home'){e.preventDefault();scale=1;panX=panY=0;paintZoom();}
  else if(e.key.startsWith('Arrow')){e.preventDefault();panX+=(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0);panY+=(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0);paintZoom();}
 };
 const observer=new ResizeObserver(()=>{if(dialog.classList.contains('art-only'))paintZoom();else scheduleSkinFit();});
 observer.observe(visual);observer.observe(body);observer.observe(info);observer.observe(caption);
 const loaded=()=>{if(dialog.classList.contains('art-only'))paintZoom();};art.addEventListener('load',loaded);
 caption.addEventListener('load',scheduleSkinFit,true);
 document.fonts?.ready.then(()=>{if(skinDetailGeneration===gen&&dialog.open)scheduleSkinFit();});
 dialog._skinZoomCleanup=()=>{observer.disconnect();if(fitFrame)cancelAnimationFrame(fitFrame);fitFrame=0;caption.removeEventListener('load',scheduleSkinFit,true);visual.removeEventListener('wheel',wheel);art.removeEventListener('load',loaded);pointers.clear();dialog._skinZoomCleanup=null;};
 if(form)form.onclick=()=>{
  stopMotion();setViewAdjust(false);resetViewAdjust();setZoom(false);selectedForm=selectedForm==='amiya-guard'?'amiya-guard-alt':'amiya-guard';form.dataset.form=selectedForm;const mounted=selectedForm==='amiya-guard';
  form.querySelector('img').src='i/official-ui/'+(mounted?'form-mount':'form-dismount')+'.png';form.title=mounted?'말에서 내린 모습으로 전환':'말 탄 모습으로 전환';form.setAttribute('aria-label',form.title);
  art.src=skinArtAsset(selectedForm);$('#skinDetailAvatar').src=skinPortraitAsset(selectedForm,'avatar');$('#skinDetailTall').src=skinPortraitAsset(selectedForm,'tall');body.querySelector('.skinDetailSlide.current .skinSlidePortrait').src=skinPortraitAsset(selectedForm);updateMotionControl();
 };
 const rail=body.querySelector('.skinDetailCarousel');
 const move=k=>{if(k!==key){openSkinDetail(k);body.querySelector('[data-detail-current]')?.focus({preventScroll:true});}};
 rail.onclick=e=>{if(performance.now()<(dialog._skinSwipeUntil||0)){e.preventDefault();return;}const step=e.target.closest('[data-detail-step]'),select=e.target.closest('[data-detail-select]');if(step)move(relative(Number(step.dataset.detailStep)).key);else if(select)move(select.dataset.detailSelect);};
 rail.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(relative(e.key==='ArrowLeft'?-1:1).key)}};
 rail.onpointerdown=e=>{if(e.isPrimary&&e.pointerType!=='mouse')down=[e.clientX,e.clientY,e.pointerId]};
 rail.onpointercancel=()=>{down=null};
 rail.onpointerup=e=>{if(!down||down[2]!==e.pointerId)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;if(Math.abs(dx)>42&&Math.abs(dx)>1.3*Math.abs(dy)){dialog._skinSwipeUntil=performance.now()+350;move(relative(dx<0?1:-1).key);}};
 if(!alreadyOpen)dialog.showModal();
 fitSkinDetail();scheduleSkinFit();
}
$('#skinDetailDialog').addEventListener('close',()=>{
 const d=$('#skinDetailDialog');if(d.open)return;
 ++skinDetailGeneration;
 d._skinStopMotion?.();d._skinStopMotion=null;d._skinZoomCleanup?.();
 d.classList.remove('art-only');d.querySelector('.skinGameBack').onclick=null;d.oncancel=null;
 unloadVideo($('#skinDetailVideo'));
 $('#skinDetailBody').replaceChildren();
 delete d.dataset.activeSkinKey;delete d.dataset.activeSkinKeys;
 (skinDetailInvoker?.isConnected?skinDetailInvoker:document.querySelector('#jn button.on'))?.focus({preventScroll:true});skinDetailInvoker=null;
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('#skinDetailDialog')._skinStopMotion?.();});

function renderCharacterChoices() {
 const current=document.documentElement.dataset.character;
 $('#characterOptions').innerHTML=orderedCharacters().map(([key,name,skin,price],i)=>
   `<div class="characterChoiceRow"><button data-character-choice="${key}" aria-pressed="${key===current}"><img src="${skinPortrait(key)}" alt="" decoding="async"><span><b>${name}</b><small>${key==='amiya-guard'?skin+' · 기승':skin}</small></span><span class="choiceStatus">${key===current?'선택됨':''}</span></button></div>`).join('');
}
$('#characterMenu').onclick=()=>{
 renderCharacterChoices();
 $('#characterDialog').showModal();
 $('#characterOptions [aria-pressed=true]')?.focus({preventScroll:true});
};
$('#characterOptions').onclick=e=>{
 const b=e.target.closest('[data-character-choice]');
 if(!b)return;
 const key=b.dataset.characterChoice;
 if(!orderedCharacters().some(r=>r[0]===key))return;
 document.documentElement.dataset.character=key;
 sv('lobbyCharacter',key);
 $('#characterDialog').close();
 $('#characterMenu').focus({preventScroll:true});
};
$('#characterDialog').addEventListener('close',()=>$('#characterMenu').focus({preventScroll:true}));
syncAssistant(ld('lobbyCharacter','amiya'));
syncLobbyMotion();
const setTheme = d => {
  document.documentElement.classList.toggle('dark', d);
  syncTheme();
  const t = $('#th');
  if (t) t.innerHTML = d ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : TH0
};
const TH0 = $('#th').innerHTML;
setTheme(ld('dark', matchMedia('(prefers-color-scheme: dark)').matches));
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
  if (LS.getItem('dark') == null) setTheme(e.matches)
});
$('#th').onclick = () => {
  const d = !document.documentElement.classList.contains('dark');
  setTheme(d);
  sv('dark', d)
};
$('#cur').onclick = e => {
  const group = e.currentTarget;
  const b = e.target.closest('[data-c]');
  if (b) {
    st.cur = b.dataset.c;
    save();
    render();
    group.querySelector('[aria-pressed=true]').focus({
      preventScroll: true
    })
  }
};
$('#ots').onclick = e => {
  const o = e.target.dataset.ot;
  if (o) {
    st.ot = o;
    save();
    render()
  }
};
$('#mode').onclick = e => {
  const m = e.target.dataset.m;
  if (m) {
    if (st.mode === m) return;
    st.sorts[st.mode] = {so: st.so, sd: st.sd};
    st.mode = m;
    const order = st.sorts[m];
    st.so = order?.so || 'e';
    st.sd = order?.sd || false;
    save();
    render()
  }
};
$('#list').addEventListener('input', e => {
  if (e.target.id === 'vq') {
    VQ = e.target.value;
    $('#vl').innerHTML = vlist()
  }
});
$('#list').onclick = e => {
  const packView=e.target.closest('[data-pack-view]');if(packView){openSheet(packView.dataset.packView,true);return;}
  const detail=e.target.closest('[data-skin-detail]');if(detail){openSkinDetail(detail.dataset.skinDetail,detail);return;}
  if (e.target.id==='searchSales') {
    goTab('all',1,true);
    $('#find').focus({preventScroll:true});
    return;
  }
  if (e.target.id==='rateRetry') return fetchRate(1);
  if (e.target.matches('.pastMore')) {
    const start=pastView.limit;
    pastView.limit+=8;
    e.target.outerHTML=pastRows(start);
    $('#pastRows').children[start+1]?.querySelector('summary')?.focus({preventScroll:true});
    return;
  }
  const vg = e.target.closest('[data-vg],[data-tier]');
  if (vg) {
    VG = vg.dataset.vg || '재료';
    tierFilter = vg.dataset.tier || 'all';
    VQ = '';
    $('#vq').value = '';
    document.querySelectorAll('.vgs button').forEach(b => {
      b.classList.toggle('on', b.dataset.vg === VG);
      b.setAttribute('aria-pressed', b.dataset.vg === VG);
    });
    $('#vl').innerHTML = vlist();
    if (vg.dataset.tier) {
      const tab = $('#vl [aria-pressed=true]');
      tab?.focus({preventScroll:true});
      if (vg.classList.contains('tierLink')) tab?.scrollIntoView({block:'center'});
    }
    return
  }
  const so = e.target.closest('[data-so]');
  if (so) {
    const k = so.dataset.so;
    if ((st.so || 'e') === k) st.sd = !st.sd;
    else {
      st.so = k;
      st.sd = false
    }
    save();
    render();
    $('#list [data-so].on')?.focus({preventScroll:true});
    return;
  }
  const b = e.target.closest('[data-e]');
  if (b) return openSheet(b.dataset.e);
  const r = e.target.closest('[data-x]');
  if (r) togPk(r)
};

$('#cartb').onclick = openCart;
$('#resetCart').onclick = clearCart;
$('#list').addEventListener('click', e => {
  const btn = e.target.closest('[data-ck],[data-rm]');
  if (!btn && !e.target.closest('.row .ad')) return;
  e.stopPropagation();
  e.preventDefault();
  if (!btn) return;
  const {
    ck,
    rm
  } = btn.dataset, key = ck || rm;
  if (!changeQuantity(key, ck ? 1 : -1)) return;
  const bar = $('#cartbar');
  bar.classList.remove('bump');
  void bar.offsetWidth;
  bar.classList.add('bump');
  const attr = (rm && CART[key]) || (CART[key] && atLimit(key)) ? 'data-rm' : 'data-ck';
  const active = document.querySelector(`[${attr}="${CSS.escape(key)}"]`);
  active?.focus({
    preventScroll: true
  });
  active?.scrollIntoView({block:'nearest', inline:'nearest'});
}, true);
$('#fab').onclick = () => { dismissTools(); $('#file').click(); };
$('#rdr2').onclick = () => { dismissTools(); setRadar(!RADAR); };
function reflectRadar() {
  $('#rdr2').classList.toggle('on', RADAR);
  $('#rdr2').setAttribute('aria-pressed', RADAR);
  const summary = toolsMenu.querySelector('summary');
  summary.title = RADAR ? '클립보드 자동 인식 중 · 스크린샷과 사용법' : '스크린샷과 사용법';
  summary.setAttribute('aria-label', summary.title);
}
reflectRadar();
$('#file').onchange = e => {
  if (e.target.files.length) scan([...e.target.files]);
  e.target.value = ''
};
addEventListener('paste', e => {
  if (!$('#sbg').hidden) return;
  const f = [...(e.clipboardData?.files || [])].filter(x => x.type.startsWith('image/'));
  if (f.length) {
    e.preventDefault();
    scan(f)
  }
});
let dc = 0;
addEventListener('dragenter', e => {
  e.preventDefault();
  dc++;
  $('#drop').hidden = false
});
addEventListener('dragleave', () => {
  if (--dc <= 0) {
    dc = 0;
    $('#drop').hidden = true
  }
});
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  dc = 0;
  $('#drop').hidden = true;
  const f = [...e.dataTransfer.files].filter(x => x.type.startsWith('image/'));
  if (f.length) scan(f)
});

async function fetchPacks() {
  try {
    const res = await publicData('https://backend.yituliu.cn/item/v5/store/pack',10000);
    if (!res.ok) throw 0;
    const j = await res.json();
    const n = Date.now();
    const A = (j.data || []).filter(p =>
      Number.isSafeInteger(p?.id) && typeof p.officialName === 'string' &&
      Number.isFinite(p.price) && p.price > 0 &&
      !['originium', 'originium2'].includes(p.saleType) && !/不计/.test(p.officialName)
    ).map(p => {
      const it = Object.create(null);
      [
        ['至纯源石', p.originium],
        ['合成玉', p.orundum],
        ['寻访凭证', p.gachaTicket],
        ['十连寻访凭证', p.tenGachaTicket]
      ].forEach(([k, v]) => {
        if (Number.isFinite(v) && v > 0) it[k] = v
      });
      (p.packContent || []).forEach(i => {
        if (typeof i?.itemName !== 'string' || !Number.isFinite(i.quantity) || i.quantity <= 0) return;
        const k = i.itemName.trim();
        it[k] = (it[k] || 0) + i.quantity
      });
      return [p.id, p.officialName, Math.round(p.price), p.saleType, Number.isFinite(Number(p.end))?Number(p.end):0, it, Number.isFinite(Number(p.start))?Number(p.start):0]
    });
    const L = A.filter(p => n < packEnd(p[4]));
    if (A.length) {
      saleRows = archivePackRows(storedPacks('saleArchive'),A);
      sv('saleArchive',saleRows);
      BASEP = L;
      sv('yt', L);
      sv('ytt', n);
      PKSRC = ''
    } else throw 0
  } catch {
    saleRows = storedPacks('saleArchive');
    const t = ld('ytt', 0);
    PKSRC = t ? `(새 패키지 목록을 못 불러와 ${md(new Date(t))} 목록 표시 중)` : '(새 패키지 목록을 못 불러와 기본 목록 표시 중)'
  }
  pastPacks = saleRecords(saleRows,Date.now());
  PKREADY = true;
  render()
}
render();
fetchRate();
fetchPacks();
refreshChipSales();

/* Per-character lobby framing: temporary editor, explicit save/reset/cancel. */
(()=>{
 const root=document.documentElement,key='lobbyPlacementV2',defaults=()=>({scale:1,x:0,y:0});
 let settings={};try{const v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object')settings=v}catch{}
 let draft=null,editing='',drag=null;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function state(k){const v=settings[k];return v&&Number.isFinite(v.scale)&&Number.isFinite(v.x)&&Number.isFinite(v.y)?{scale:clamp(v.scale,.85,1.6),x:v.x,y:v.y}:defaults()}
 function apply(v){root.style.setProperty('--lobby-user-scale',v.scale);root.style.setProperty('--lobby-user-x',v.x+'dvh');root.style.setProperty('--lobby-user-y',v.y+'dvh')}
 const header=$('#characterDialog header'),button=document.createElement('button');
 button.type='button';button.id='lobbyAdjustOpen';button.title='위치 조정';button.setAttribute('aria-label','위치 조정');button.innerHTML='<img src="i/official-ui/adjust.png" alt="">';button.className='lobbyAdjustOpen';header.insertBefore(button,header.querySelector('[data-close-dialog]'));
 const layer=document.createElement('div');layer.id='lobbyAdjustDrag';layer.hidden=true;layer.tabIndex=0;layer.setAttribute('aria-label','캐릭터 위치 조정: 드래그 또는 방향키');document.body.append(layer);
 const panel=document.createElement('section');panel.id='lobbyAdjustPanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','로비 캐릭터 위치 조정');
 panel.innerHTML='<button id="lobbyAdjustReset" title="기본값으로"><img src="i/official-ui/adjust-reset.png" alt="">기본값으로</button><div class="adjustReadout"><span>위치</span><b id="lobbyAdjustPosition">(0, 0)</b><span>크기</span><b id="lobbyAdjustSize">100%</b></div><div class="adjustZoom"><span>160%</span><input id="lobbyAdjustScale" type="range" min="0.85" max="1.6" step="0.01" value="1" aria-label="캐릭터 크기"><span>85%</span></div><div class="adjustActions"><button id="lobbyAdjustCancel" aria-label="위치 조정 취소"><img src="i/official-ui/adjust-cancel.png" alt="">조정 취소</button><button id="lobbyAdjustSave"><img src="i/official-ui/adjust-confirm.png" alt="">조정 저장</button></div>';document.body.append(panel);
 const range=$('#lobbyAdjustScale');
 function refresh(){if(!draft)return;draft.scale=clamp(draft.scale,.85,1.6);range.value=draft.scale;range.setAttribute('aria-valuetext',Math.round(draft.scale*100)+'%');$('#lobbyAdjustPosition').textContent='('+Math.round(draft.x*innerHeight/100)+', '+Math.round(draft.y*innerHeight/100)+')';$('#lobbyAdjustSize').textContent=Math.round(draft.scale*100)+'%';apply(draft)}
 function close(save){if(!draft)return;if(save){settings[editing]={...draft};localStorage.setItem(key,JSON.stringify(settings))}else apply(state(editing));draft=null;editing='';drag=null;layer.classList.remove('dragging');panel.hidden=layer.hidden=true;root.classList.remove('lobby-adjusting');$('#characterMenu').focus({preventScroll:true})}
 button.onclick=()=>{editing=root.dataset.character||'amiya';draft=state(editing);$('#characterDialog').close();panel.hidden=layer.hidden=false;root.classList.add('lobby-adjusting');refresh();range.focus({preventScroll:true})};
 range.oninput=()=>{draft.scale=+range.value;refresh()};
 $('#lobbyAdjustReset').onclick=()=>{draft=defaults();refresh()};
 $('#lobbyAdjustCancel').onclick=()=>close(false);
 $('#lobbyAdjustSave').onclick=()=>close(true);
 layer.addEventListener('pointerdown',e=>{if(!draft||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:draft.x,oy:draft.y};layer.setPointerCapture(e.pointerId);layer.classList.add('dragging');e.preventDefault()});
 layer.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!draft)return;draft.x=drag.ox+(e.clientX-drag.x)*100/innerHeight;draft.y=drag.oy+(e.clientY-drag.y)*100/innerHeight;refresh();e.preventDefault()});
 function end(e){if(drag&&drag.id===e.pointerId){drag=null;layer.classList.remove('dragging')}}
 layer.addEventListener('pointerup',end);layer.addEventListener('pointercancel',end);layer.addEventListener('lostpointercapture',end);
 layer.addEventListener('keydown',e=>{if(!draft||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();draft.x+=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;draft.y+=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;refresh()});
 document.addEventListener('keydown',e=>{if(draft&&e.key==='Escape'){e.preventDefault();close(false)}});
 compactSchedule.addEventListener('change',()=>{if(compactSchedule.matches&&draft)close(false)});
 new MutationObserver(()=>{if(draft)close(false);apply(state(root.dataset.character))}).observe(root,{attributes:true,attributeFilter:['data-character']});
 apply(state(root.dataset.character));
})();
