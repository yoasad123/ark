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

function purchaseLimit(k) {
  if (/^o[0-9]+f$/.test(k)) return 1;
  const x = PKM[k];
  if (!x || x.g === 'u') return Infinity;
  if (x.g === 'n' || x.g === 'r' || x.limited) return 1;
  if (x.name === '月卡') return 3;
  return MONTHLY[x.name] ?? Infinity;
}

function limitText(k) {
  const max = purchaseLimit(k);
  if (max === Infinity) return '';
  if (PKM[k]?.name === '月卡') return '최대 90일';
  return PKM[k]?.g === 'mo' ? `매달 ${max}회` : '1회 한정';
}

function enforceLimits() {
  let changed = false;
  for (const k of Object.keys(CART)) {
    const max = purchaseLimit(k);
    if (CART[k] > max) {
      CART[k] = max;
      changed = true
    }
  }
  if (changed) {
    sv('cart', CART);
    toast('구매 한도에 맞춰 수량을 조정했습니다.', 3500);
  }
}

function canAdd(k) {
  if ((CART[k] || 0) < purchaseLimit(k)) return true;
  toast(`${limitText(k)} 상품입니다.`);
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
    <div class="ds">${w>low?`${cartCurrency(lowCode)} 선택 시 ${fmt(w-low)}원 절약 · `:''}건별 수수료 포함</div>`;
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
        <span class="q">${x.q}</span><button class="qb" data-cq="${x.k}" data-d="1" aria-label="${name} 더하기" ${x.q>=purchaseLimit(x.k)?'disabled':''}>+</button>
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
const decemberChip = {...decemberSale,name:'术师芯片礼包',price:30};
let chipSales = ld('chipSales',[decemberChip]).filter(s =>
  typeof s?.name==='string' && positive(s.price) && positive(s.start) && s.end>s.start);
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
  chipSales = chipSchedule(data).filter(s=>s.end>Date.now());
  sv('chipSales',chipSales);
  sv('chipChecked',now);
  pastPacks = saleRecords(saleRows,Date.now());
  render();
}
function packs() {
  const now = Date.now();
  return BASEP.flatMap(d => {
    if (!/^\d+$/.test(String(d[0])) || st.hide.includes('y'+d[0]) || (d[3]==='lmd' && d[4]>4e12)) return [];
    const chip = CHIP8.test(d[1]);
    const sale = chip ? chipSales.find(s=>s.name===d[1] && s.start<=now && now<s.end)
      : d[1]==='月夜梦城资金箱' ? decemberSale : null;
    if ((chip && !sale) || (sale ? now<sale.start || now>=sale.end : d[4] && d[4]<now)) return [];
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
    tot = pu * UT() + (m === 'a' ? mw : 0);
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

function packageRow(x, mode) {
  const cover = x.g !== 'u' && packArt.get(x.name);
  const art = cover ? `<i class="packArt" aria-hidden="true" style="--cover:url('i/pack-${cover}.webp')"></i>` : '';
  const op = OPEN.has(x.id);
  const info = segs([x.sp, x.e, x.d ? `<span class="nt">${x.d}</span>` : '']);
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
  return `<i class="ad">${n?`<button class="ca" data-rm="${k}" aria-label="${name} 하나 빼기">−</button><span class="qty">${n}</span>`:''}<button class="ca${n?' on':''}" data-ck="${k}" ${n>=purchaseLimit(k)?`disabled title="${limitText(k)}"`:""} aria-label="${name} 담기${n?', 현재 '+n+'개':''}">＋</button></i>`;
};
const a3m = p => ali3(p) ? '<span class="a3"> +3%</span>' : '';
const md = d => `${d.getMonth()+1}/${d.getDate()}`;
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
  v: '가치표'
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
  [15, '일러스트 · 전투 의상 변경', '공격·스킬 이펙트 유지'],
  [18, '공격·스킬 이펙트 변경', ''],
  [21, 'Live 2D', '로비 일러스트에 모션 추가'],
  [24, 'Live 2D · 전용 음성', '획득·등장 애니메이션 추가'],
  [27, 'Live 2D · 일러스트 전환', '전용 음성 · 획득·등장 애니메이션']
];

function outfitValues(query) {
  const key = query.toLowerCase().replace(/라투디|live\s*2d/g, 'live 2d').replace(/더빙/g, '음성');
  const rows = outfits.filter(row => [...row, '스킨', '时装'].join(' ').toLowerCase().includes(key));
  if (!rows.length) return '';
  return `<div class="skins"><div class="vth"><span>스킨 · 순오리지늄</span><span>뽑기 환산</span><span>원화 가치</span></div>
    ${rows.map(([n,title,desc])=>`<div class="vr">
      <div class="n"><b class="stoneCost"><img src="${ICON('至纯源石')}" alt="순오리지늄 " width="18" height="18">${n}</b> ${title}${desc?`<small>${desc}</small>`:''}</div>
      <span class="s">${fP(n*.3)}뽑</span><span class="w">${st.rate ? fmt(cost(648)*n/185)+'원' : NA}</span></div>`).join('')}
    <p class="ds">1트럭 기준 · 일부 스킨은 구성이 다릅니다. <a href="https://arknights.wiki.gg/wiki/Shop#Outfit" target="_blank" rel="noopener noreferrer">가격 기준</a></p></div>`;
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
  if (n.includes('技巧集')) more.push('훈련 중인 스킬 제외');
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
    const hints = {'가챠':'1트럭 기준 · 커널 제외','경험치':'경험치 1 = 용문폐 1','용문폐':'용문폐 1만 = 이성 36','육성권':'성급별 전용 · 육성 상태에 따라 가치 변동'};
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
  if (current === 'cny') note.textContent = isU() ? '알리페이 3% 면제 적용' : '알리페이 ¥200 초과 시 3% 추가';
  else if (current === 'usd') note.textContent = '';
  else if (st.pay.p.pp === 'p') note.textContent = '페이팔 환전 · USD 청구 (+1%)';
  else note.innerHTML = `<span>페이팔 기본값은 USD입니다.</span> <span>결제 전 <b>${FX[current][2]} 사용</b>으로 변경하세요.</span>`;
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
      e: pack.end && pack.end < 4e12 ? md(new Date(pack.end)) + '까지' : '',
      d: g === 'mo' && MONTHLY[name] ? `매달 ${MONTHLY[name]}회` : NOTE[name],
      ch: chips(pack.items),
      pu: value(pack.items, 'g')
    };
    // 환율 수신 전에는 결제 통화당 구성 가치로 순서만 잡는다. 원화·효율은 환율 수신 후 표시한다.
    product.r = st.rate ? evl(product,mode).r
      : value(pack.items,mode) / (amt(pack.price) * (ali3(pack.price) ? 1.03 : 1)) || NaN;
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
  sections.past = [];
  sections.v = [];
  return sections;
}

let eventTimer, nextEventChange = Infinity;
function scheduleEventChange() {
  const now = Date.now();
  clearTimeout(eventTimer);
  const times = [...EVENT_WINDOWS,...PICKUPS,decemberSale,...chipSales].flatMap(s=>[s.start,s.end]);
  nextEventChange = Math.min(...times.filter(t=>t>now));
  if (Number.isFinite(nextEventChange)) {
    eventTimer = setTimeout(checkEventTime, Math.min(nextEventChange-now, 2147483647));
  }
}
function checkEventTime() {
  if (Date.now()>=nextEventChange) {
    pastPacks = saleRecords(saleRows,Date.now());
    render();
  } else scheduleEventChange();
}
addEventListener('pageshow',checkEventTime);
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

function renderEvent(tab, limited) {
  scheduleEventChange();
  const now = Date.now();
  const active = item => item.start <= now && now < item.end;
  const event = EVENT_WINDOWS.find(active);
  const pools = PICKUPS.filter(active);
  $('#schedule').hidden = !['o','all','a','mo'].includes(tab) || (!event && !pools.length);

  const box = $('#eventBanner');
  box.hidden = !event;
  if (event) {
    const {day,name,end,rerun,packages} = event;
    const until = koreaTime(end);
    const body = `<img src="i/events/${day}.webp" alt="">
      <span><strong>${rerun?'<em>복각</em>':''}${name}</strong><small title="한국 시간 기준">${until} 종료</small></span>`;
    box.innerHTML = packages && limited && tab!=='a'
      ? `<a href="#a" aria-label="${name} 한정 패키지 보기, 한국 시간 ${until} 종료">${body}</a>`
      : `<div>${body}</div>`;
  } else box.replaceChildren();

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
    $('.poolFaces').innerHTML = pools.flatMap(p=>p.six.split(' · ')).map(portrait).join('');
    $('#pickups summary b').textContent = labels.length>1 ? `픽업 ${labels.length}종` : '현재 픽업';
    $('#pickups summary em').textContent = labels[0] || '';
    $('#pickupList').innerHTML = pools.map(p=>`
      <div class="pool" data-pool="${p.day}">
        <div class="poolHead">
          <img loading="lazy" src="i/events/pickup-${p.day}.webp" alt="">
          <div><strong>${p.title}</strong><small>${koreaTime(p.end)} 종료</small></div>
        </div>
        <div class="operators">${lineup(6,p.six)}${lineup(5,p.five)}</div>
      </div>`).join('');
  }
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
  $('#crl').textContent = r ? '' : rateFailed ? '연결 실패' : '불러오는 중…';
  if (r && r.t) {
    const d = new Date(r.d || r.t),
      t = new Date(r.t);
    $('#crl').innerHTML = `<span title="받은 시각 ${md(t)} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}">${rateFailed?'저장본 ':''}${md(d)}</span>`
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
    all:'판매 중인 패키지', v:'아이템 가치표', o:TABN.o, u:TABN.u, past:TABN.past
  })[tab] || TABN[tab] + ' 패키지';
  const basis = $('#packBasis');
  basis.hidden = !r || ['o','v','past'].includes(tab);
  $('.ph h2').hidden = !basis.hidden;
  $('#pastMode').hidden = tab!=='past';
  $('#pastMode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.past===pastView.mode));
  $('#find').placeholder = tab==='past' ? '이벤트·패키지·구성품·위안 가격' : '상품명·구성품·위안 가격';
  $('#find').setAttribute('aria-label',$('#find').placeholder);
  $('#mode').style.display = ['o','v','past'].includes(tab) ? 'none' : '';
  $('#ots').style.display = tab === 'o' ? '' : 'none';
  document.querySelectorAll('#ots button').forEach(b => b.classList.toggle('on', b.dataset.ot === st.ot));
  document.title = (tab === 'o' ? '' : TABN[tab] + ' · ') + '명일방주 환율 계산기 · 중국 서버 · 비리비리';
  if (tab === 'o') h += originiumTable();
  else if (tab === 'v') h += vtab();
  else if (tab === 'past') h += pastPage();
  else {
    const so = st.so || 'e',
      UP = {
        p: 1,
        n: 0,
        e: m === 'a' ? 0 : 1
      },
      sb = (k, t) => `<button data-so="${k}" class="${so===k?'on':''}">${t}${so===k?`<span class="ar">${UP[k]^st.sd?'↑':'↓'}</span>`:''}</button>`;
    if (r) basis.innerHTML = m==='a' ? '예상가 대비 환산 가치' : `1트럭 기준 1뽑 <span class="hi">${fmt(UT())}원</span>`;
    h += `<div class="row thg"><div class="n">상품</div><div class="v"><i>${sb('p','예상가')}</i><i class="p">${sb('n','뽑')}</i><i>${sb('e',m==='a'?'효율':'1뽑')}</i><i class="ad" aria-label="수량"></i></div></div>` + SEC[tab].map(x=>packageRow(x,m)).join('') + `<div id="empty" role="status" hidden>검색 결과가 없습니다.${tab==='all'?'':'<button class="inlineAction" id="searchSales">판매 중에서 검색</button>'}</div>`;
  }
  renderNav(tab, SEC);
  const editingValue = tab==='v' && document.activeElement?.id==='vq';
  const selection = editingValue && [$('#vq').selectionStart,$('#vq').selectionEnd];
  $('#list').innerHTML = h;
  if (editingValue) {
    $('#vq').focus({preventScroll:true});
    $('#vq').setSelectionRange(...selection);
  }

  $('#search').hidden = ['o', 'v'].includes(tab);
  if ($('#search').hidden && filterOpen) toggleSearch(false);
  else if (filterOpen && tab!=='past') filterProducts();
  renderRates();
  document.querySelectorAll('main .seg button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  cartB();
  if (!$('#sbg').hidden && $('#sheet .cartTitle')) $('#sheet').innerHTML = cartHTML();
}

function paypalNotice(c) {
  return `페이팔은 <b>USD 사용</b>이 기본입니다.<br>결제할 때마다 <b>사용 가능한 통화 옵션</b>을 열고<br><b>${c}</b>를 선택한 뒤 <b>${c} 사용</b>을 누르세요.`;
}

function openHelp() {
  const sections = [
    ['1위안당 원화', '1트럭(¥648) 원화 가격 ÷ 648<br><b>환율</b>은 수수료 제외, <b>예상가와 장바구니</b>는 수수료 포함입니다.'],
    ['페이팔 통화 옵션', paypalNotice(st.cur==='hkd'?'HKD':'TWD') +
      '<br><br><b>통화 옵션</b><br>• TWD 사용 · HKD 사용 — 카드 발급기관의 환율이 적용됩니다.<br>• USD 사용 — PayPal 환율 적용 · 환전 수수료 1%<br>처음부터 USD로 결제하면 환전 수수료가 없습니다. 통화 옵션이 없는 카드는 결제창에 표시된 통화로 계산하세요.'],
    ['통화별 가격', '¥1당 TWD 4.61 · HKD 1.15 · USD 0.15<br>TWD는 총액을 정수로 올립니다.<br>알리페이는 건당 ¥200 초과 시 3% 추가됩니다. 면제 여부는 수수료 설정에서 바꿀 수 있습니다.'],
    ['카드 수수료', '<b>트래블</b> 0%<br><b>신용·체크</b> 브랜드 수수료 + 카드사 수수료 + 환율 차이 약 1%<br>실제 내역은 <b>청구액으로 계산</b>에서 비교하세요.'],
    ['1뽑과 1트럭', '<b>1뽑</b> = 합성옥 600개 또는 헤드헌팅 허가증 1장<br><b>1트럭</b> = ¥648 · 순오리지늄 185개 · 55.5뽑<br>초회는 금액별 1회입니다. 커널 허가증은 따로 셉니다.'],
    ['패키지 효율', '<b>뽑기만</b> +20%면 같은 돈으로 1트럭보다 20% 더 뽑습니다.<br><b>재료 포함</b> +20%면 뽑기와 재료의 환산액이 예상가의 1.2배입니다. 환산 기준은 1트럭입니다.'],
    ['장바구니와 한도', '상품별 결제액을 합산합니다. 월간 한도는 이번 달 미구매 기준입니다.<br>먼슬리 카드는 남은 기간 포함 최대 90일입니다. 신입 팩 30일은 별도입니다.'],
    ['스크린샷 추가', '상점·공지 이미지를 붙여넣고 결과를 수정한 뒤 <b>내 패키지</b>에 저장하세요.<br>자동 인식을 켜면 클립보드 이미지를 읽습니다.'],
  ];
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="nm">사용법<button class="shx" aria-label="닫기">×</button></div>
    <div class="help">${sections.map(([title,body],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><p>${body}</p></details>`).join('')}</div>
    <div class="sb"><button class="p" id="pok">닫기</button></div>`;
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
let rateFailed = false;
async function fetchRate(u) {
  if ($('#rf').classList.contains('spin')) return;
  rateFailed = false;
  if (!st.rate) render();
  $('#rf').classList.add('spin');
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
  if (u) toast(o ? '환율을 갱신했습니다.' : '환율을 갱신할 수 없습니다.');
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
    toast(tess ? '이미지를 인식할 수 없습니다.' : '인식 도구를 불러올 수 없습니다. 다시 시도해 주세요.', 3500)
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
  return `<div class="rs"><div><span>예상가</span><b>${fmt(A.c)}원</b></div><div><span>뽑</span><b>${A.pu>0?fP(A.pu):'—'}</b><small>${A.pu>0?'1뽑 '+fmt(G.u)+'원':''}</small></div><div><span>재료 가치</span><b>${fmt(A.mw)}원</b></div><div><span>효율</span><b class="${PL(A.r)}">${tpct(A.r)}</b><small>재료 포함</small></div></div><div class="ds">재료 포함 환산액 ${fmt(A.tot)}원 · ${parts(A)}</div>`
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
    ${p.known?`<div class="ds">${esc(p.known)} · 등록된 상품 정보 적용</div>`:p.notice && p.name && pnR(p.name)!==p.name?`<div class="ds" lang="zh-CN">${esc(p.name)}</div>`:''}
    ${p.unsure?.length?'<div class="ds a3">빨간색으로 표시된 수량을 확인해 주세요.</div>':''}${rows}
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
function openSheet(id) {
  const p = findP(id);
  if (!p) return;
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
    if (!confirm('이 패키지를 삭제하시겠습니까?')) return;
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

// 판매명 대신 가격과 전체 구성으로 묶는다. 검색은 묶음 안의 과거 이름도 포함한다.
const pastView = {mode:'events', year:'', range:'', type:'', limit:8};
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
  for (let [,raw,price,type,end,items,start] of [...scheduled,...rows]) {
    if (raw==='月夜梦城资金箱') ({start,end}=decemberSale);
    const active = end>now;
    if (active && (end>=4e12 || !['activity','chip'].includes(type))) continue;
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

function pastPage() {
  if (!PKREADY || !pastPacks.length) return '<p class="hint">'+(!PKREADY?'기록을 불러오는 중…':'판매 기록을 불러오지 못했습니다. 새로고침해 주세요.')+'</p>';
  const select = (id,label,options) => '<select aria-label="'+label+'" data-pick="'+id+'"><option value="">'+label+'</option>'+
    options.map(x=>'<option'+(pastView[id]===x?' selected':'')+'>'+x+'</option>').join('')+'</select>';
  const years = [...new Set(pastPacks.map(p=>p.day.slice(0,4)))];
  const prices = [...new Set(pastPacks.map(p=>p.price))].sort((a,b)=>a-b).map(x=>'¥'+x);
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
// 표시명만 같은 프로필 아이콘은 한 줄로 합친다. 구성 비교는 원본 아이템을 기준으로 한다.
function pastChips(p) {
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
  const {mode,year,range,type,limit} = pastView, byItems = mode==='contents';
  const query = searchKey($('#find').value);
  const now = Date.now();
  const opened = new Map([...document.querySelectorAll('#pastRows > details[open]')].map(el=>[el.dataset.sale,!!el.querySelector('.older[open]')]));
  const details = key => '<details data-sale="'+esc(key)+'"'+(opened.has(key)?' open':'')+'>';
  const groups = new Map();
  for (const p of pastPacks) {
    if (year && !p.day.startsWith(year)) continue;
    if (range && range!=='¥'+p.price) continue;
    if (type && !p.kinds.includes(type)) continue;
    if (byItems && type!=='신입·복귀' && p.kinds.includes('신입·복귀')) continue;
    const k = byItems ? p.key : p.day;
    if (!groups.has(k)) groups.set(k,[]);
    groups.get(k).push(p);
  }
  const match = p => !query || (p.end>now && ['진행중','판매중'].includes(query)) ||
    matchesPack(query,p.name,p.items,p.price,p.day);
  const rows = [...groups.values()].map(group=>{
    if (!query) return group;
    // 구성 비교는 검색에 걸린 묶음 전체를 유지한다.
    if (byItems) return group.some(match) ? group : [];
    return group.filter(match);
  }).filter(group=>group.length);
  if (byItems) rows.sort(([a],[b])=>a.price-b.price || value(b.items,'g')-value(a.items,'g'));
  if (!rows.length) return '<p class="hint">일치하는 패키지가 없습니다.</p>';
  const event = day => SALE_EVENTS[day]?.find(Boolean) || '';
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
    if (!byItems) {
      const items = group.map(x=>'<div class="pastItem"><div class="pair"><div>'+title(x)+'</div>'+price(x)+'</div><div class="ic">'+pastChips(x)+'</div></div>').join('');
      const end = Math.max(...group.map(x=>x.end));
      return details(p.day)+eventSummary(p.day,pn(p.name),end>now?end:0,end>now?badge:'')+items+'</details>';
    }
    // 행사명 검색 시 같은 이름으로 재판매된 상품도 해당 행사를 먼저 보여 준다.
    const matches = query ? group.filter(match) : [];
    const names = new Map();
    for (const x of [...matches,...group]) {
      const key = (x.end>now?'active:':'') + x.name;
      if (!names.has(key)) names.set(key,x);
    }
    const aliases = [...names.values()];
    const variants = aliases.map(x=>'<div class="pastItem pair"><div>'+title(x)+'</div><div>'+(x.end>now?badge:'')+event(x.day)+'</div></div>');
    return details(p.key)+'<summary><div class="pair"><strong>'+(group.some(x=>x.end>now)?badge:'')+pn(p.name)+'</strong>'+price(p)+
      '</div><div class="ic">'+pastChips(p)+'</div></summary>'+variants.slice(0,4).join('')+
      (variants.length>4?'<details class="older"'+(opened.get(p.key)?' open':'')+'><summary>다른 이름 보기</summary>'+variants.slice(4).join('')+'</details>':'')+'</details>';
  }).join('');
  return (start?'':'<p class="pastNote">'+(byItems?'같은 가격·구성 기준':'중섭 기준')+
    (st.rate?' · 현재 환율':'')+'</p>')+cards+(rows.length>limit?'<button class="pastMore">더 보기</button>':'');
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
  const notes=[];
  if (x.name==='月夜梦城资金箱') notes.push('패키지명은 임시 번역입니다.');
  const key=compositionKey(x.p,x.items);
  const now=Date.now();
  const prior=pastPacks.find(p=>p.end<=now && p.key===key && !p.kinds.includes('신입·복귀'));
  if (prior) {
    const ref = prior.name===x.name ? prior.day.slice(0,7).replace('-','년 ')+'월 판매분' : pn(prior.name);
    notes.push(ref+' · 가격·구성 동일');
  }
  return notes.map(t=>'<div class="original">'+t+'</div>').join('');
}

function chipsD(x) {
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
  return `${limitedNote(x)}<div class="dg">${it}</div>${st.mode==='a'||(x.id&&x.id[0]!=='y')?`<div class="sm">${st.mode==='a'?`재료 포함 환산액 <b>${fmt(E.tot)}원</b> · ${parts(E)}`:''}${x.id&&x.id[0]!=='y'?` <button class="ed" data-e="${x.id}">수정</button>`:''}</div>`:''}`
}

function togPk(row) {
  const id = row.dataset.x,
    x = PKM[id];
  if (!x) return;
  const op = !OPEN.has(id),
    ic = row.querySelector('.ic');
  op ? OPEN.add(id) : OPEN.delete(id);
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
    items = [...sheet.querySelectorAll('input,select,button,a[href]')].filter(el => !el.disabled && el.getClientRects().length);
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
  return `<div class="lb">페이팔 통화 옵션 · 계산기에만 적용<button class="qm" type="button" aria-label="통화 옵션 설명" aria-expanded="false" aria-describedby="fxTip">?</button>
    <div class="qp" id="fxTip" role="tooltip" hidden><b>통화별 예상액 · ¥648 기준</b>
    <div class="qo${P.pp==='c'?' on':''}"><i></i><span>${c} 사용 · ${symbol}${n.toLocaleString()}<br><small>카드 발급기관의 환율이 적용됩니다.</small></span></div>
    <div class="qo${P.pp==='p'?' on':''}"><i></i><span>USD 사용 · US$${usd}<br><small>PayPal 환율 적용</small></span><small class="r">${diff}</small></div></div></div>
    ${sg('pp',[['c',c+' 사용'],['p','USD 사용 · +1%']],P.pp)}
    <div class="ds">${paypalNotice(c)}</div>`;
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
  let h = `<div class="nm">${rt==='a'?'알리페이':'페이팔'} 수수료<small>${st.cur.toUpperCase()}</small><button class="shx" aria-label="닫기">×</button></div><div class="seg ptab">${[['s','수수료 설정'],['c','청구액으로 계산']].map(([k,t])=>`<button data-pt="${k}" aria-pressed="${mo===k}" class="${mo===k?'on':''}">${t}</button>`).join('')}</div>`;
  if (P) {
    h += `<div class="ds scope">${rt==='a'?'알리페이 CNY에 적용':'페이팔 TWD·HKD·USD에 공통 적용'}</div>${sg('kind',[['t','트래블 0%'],['c','신용·체크'],['m','직접 입력']],P.kind)}
  ${P.kind==='c'?`${feeSelect('br','국제 브랜드',Object.entries(BRN),P.br)}${feeSelect('sv','카드사 수수료',SVO,P.sv)}<div class="ds">예상 수수료 ${feeP(rt,P)}%${P.sv==='f'?' + 건당 $0.5':''} · 카드사 환율 차이 약 1% 포함</div>`:''}
  ${P.kind==='m'?`<div class="dl r1"><span>수수료</span><span class="fi"><input id="pfee" aria-label="카드 수수료율" inputmode="decimal" autocomplete="off" aria-describedby="ferr" value="${P.fee||0}">%</span></div><div class="ds" id="ferr" role="status"></div><label class="ds" style="display:block;margin-top:8px"><input type="checkbox" id="fixedFee" ${P.fixed?'checked':''}> 건당 $0.5 추가</label>`:''}
  ${rt==='a'?`<div class="lb">¥200 초과 3% 면제 프로모션</div>${sg('u',[['0','미적용'],['1','적용']],P.u?'1':'0')}${P.u?'':'<div class="ds">¥200 초과 결제 시 +3%</div>'}`:st.cur==='usd'?'':paypalOptions(P,sg)}`
  } else h += `<div class="ds">과거 환율은 결제일로 조회합니다. 금액은 전송하지 않습니다.</div><div class="dl"><span>가격${st.cur==='cny'?'':`<span class="useg">${[['y','¥'],['f',FX[st.cur][1]]].map(([k,t])=>`<button data-cu="${k}" aria-pressed="${CALC.u===k}" class="${CALC.u===k?'on':''}">${t}</button>`).join('')}</span>`}</span><span class="fi">${st.cur!=='cny'&&CALC.u==='f'?FX[st.cur][1]:'¥'}<input id="ca" aria-label="가격" inputmode="decimal" autocomplete="off" value="${esc(CALC.a)}"></span></div>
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
  if (k0 <= fixed) return show('청구액이 건당 수수료를 초과해야 합니다.');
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
  show(`<div class="cres">${c==='cny'?'':`<div><span>결제 금액</span><b>${sym}${a.toLocaleString(undefined,{minimumFractionDigits:FX[c][3],maximumFractionDigits:FX[c][3]})}</b></div>`}<div><span>${today?'최근 환율':'결제일 환율'}</span><b>${sym}1 = ${m.toFixed(2)}원</b></div><div><span>카드 수수료 제외${a3?' (알리페이 3% 포함)':''}${pp?' (페이팔 환전 1% 포함)':''}</span><b>${fmt(ex)}원</b></div>${fixed?`<div><span>건당 수수료 $0.5</span><b>${fmt(fixed)}원</b></div>`:''}<div><span>청구된 원화</span><b>${fmt(k0)}원</b></div><div><span>차이${fixed?' (정액 제외)':''}</span><b>${df===0?'':df>0?'+':'−'}${fmt(Math.abs(df))}원</b></div><div class="cfx"><span>카드 수수료</span><b>${Math.max(0,p)}%${fixed?' + $0.5':''}</b></div></div>${p<0?'<div class="ds">청구액이 환산액보다 낮아 수수료를 0%로 적용합니다.</div>':''}<button class="applyBoth" id="capply">알리페이와 페이팔에 모두 적용</button>`, Math.max(0, p))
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
$('#hlp').onclick = () => { dismissTools(); openHelp(); };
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
  const rhodes = document.documentElement.classList.contains('rhodes');
  const dark = document.documentElement.classList.contains('dark');
  document.querySelectorAll('.themeSwitch button').forEach(b=>{
    b.setAttribute('aria-pressed', b.dataset.theme === (rhodes ? 'rhodes' : 'base'));
  });
  document.querySelector('meta[name=theme-color]').content = rhodes ? '#192229' : dark ? '#16181c' : '#ffffff';
}
$('.themeSwitch').onclick = e => {
  const theme = e.target.closest('[data-theme]')?.dataset.theme;
  if (!theme) return;
  document.documentElement.classList.toggle('rhodes', theme === 'rhodes');
  sv('theme',theme);
  const url = new URL(location.href);
  if (url.searchParams.has('theme')) {
    url.searchParams.delete('theme');
    history.replaceState(history.state, '', url);
  }
  syncTheme();
};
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
$('#pastMode').onclick = e=>{
  if (!e.target.dataset.past) return;
  pastView.mode=e.target.dataset.past;
  $('#pastMode').querySelectorAll('button').forEach(b=>{
    b.classList.toggle('on',b===e.target);
    b.setAttribute('aria-pressed',String(b===e.target));
  });
  updatePast();
};
$('#list').onclick = e => {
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
  const attr = (rm && CART[key]) || CART[key] >= purchaseLimit(key) ? 'data-rm' : 'data-ck';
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
      Number.isFinite(p.price) && p.price > 0 && p.start <= n &&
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
      return [p.id, p.officialName, Math.round(p.price), p.saleType, p.end, it, p.start]
    });
    const L = A.filter(p => n <= p[4]);
    if (L.length) {
      saleRows = A;
      sv('saleArchive', A);
      BASEP = L;
      sv('yt', L);
      sv('ytt', n);
      PKSRC = ''
    } else throw 0
  } catch {
    saleRows = storedPacks('saleArchive');
    const t = ld('ytt', 0);
    PKSRC = t ? `(패키지 갱신 실패 · ${md(new Date(t))} 저장본 표시)` : '(패키지 갱신 실패 · 기본 목록 표시)'
  }
  pastPacks = saleRecords(saleRows,Date.now());
  PKREADY = true;
  render()
}
render();
fetchRate();
fetchPacks();
refreshChipSales();
