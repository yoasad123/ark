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
const kn = n => esc(KR[n] || n),
  pnR = n => PK[n] || pnK(n),
  pn = n => esc(pnR(n));
const NOTE = {
  '月卡': '30일 누적 · 최대 90일',
  '新人组合包2023': '',
  '新人适应补给包': '가입 후 14일 한정',
  '新人月卡组合包': '먼슬리 카드 30일 포함',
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
const ld = (k, d) => {
    try {
      const v = JSON.parse(LS.getItem(k));
      return v ?? d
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

const TIERS = [
  [6, 1, 3],
  [30, 7, 12],
  [98, 24, 40],
  [198, 50, 80],
  [328, 90, 132],
  [648, 185, 260]
];
let BASEP = ld('yt', SNAP);
LS.removeItem('ytp');
const NOICO = new Set(['act24side_melding_1', 'act24side_melding_2', 'act24side_melding_3', 'act24side_melding_4']);
const ICON = n => ICO[n] && !NOICO.has(ICO[n]) ? `i/${ICO[n]}.webp` : '';
const cnt = c => c >= 10000 && c % 1000 === 0 ? (c / 10000).toLocaleString('ko-KR') + '만' : c.toLocaleString('ko-KR');
const fmtR = v => v.toLocaleString('ko-KR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function chips(items, gen) {
  return Object.entries(items).map(([n, c]) => [gen && /双芯片$/.test(n) ? '직군 듀얼 칩' : gen && /芯片$/.test(n) ? '직군 칩' : kn(n), n, c]).map(([k, n, c]) => ICON(n) ? `<i title="${kn(n)}"><img src="${ICON(n)}" loading="lazy" width="18" height="18" alt="" onerror="this.remove()">${k} <b>${cnt(c)}</b></i>` : `<i class="t"><span class="ipx"></span>${k} <b>${cnt(c)}</b></i>`).join('')
}

const PULL = {
  '至纯源石': .3,
  '合成玉': 1 / 600,
  '寻访凭证': 1,
  '十连寻访凭证': 10
};
const KERN = n => /中坚/.test(n);
const GRP = n => PULL[n] != null ? '가챠' : n === '龙门币' ? '용문폐' : /作战记录/.test(n) ? '경험치' : /技巧概要/.test(n) ? '스킬 개론' : /芯片|印刻仪/.test(n) ? '칩' : /特训|技巧集|邀请函|模组|数据增补/.test(n) ? '육성권' : n === '应急理智加强剂' ? '이성' : /时装|主题|名片/.test(n) ? '꾸미기' : '재료';

let st = {
  rate: ld('rate', null),
  cur: ld('cur', 'twd'),
  mode: ld('mode', 'g'),
  tab: (location.hash.slice(1) || ld('tab', 'o')),
  ot: ld('ot', 'b'),
  so: ld('so', 'e'),
  custom: ld('custom', []),
  sd: ld('sd', false),
  ov: ld('ov', {}),
  hide: ld('hide', []),
  pay: ld('pay5', null)
};
const save = () => {
  sv('pay5', st.pay);
  ['cur', 'mode', 'custom', 'ov', 'hide'].forEach(k => sv(k, st[k]));
  sv('tab', st.tab);
  sv('ot', st.ot);
  sv('so', st.so);
  sv('sd', st.sd)
};

// 장바구니와 구매 한도
let CART = ld('cart', {});

function cItem(k) {
  if (k[0] === 'o') {
    const f = k.endsWith('f'),
      p = parseInt(k.slice(1)),
      T = TIERS.find(t => t[0] === p);
    return T && {
      nm: '오리지늄 ' + (f ? T[2] : T[1]) + '개' + (f ? ' (초회)' : ''),
      p,
      pu: (f ? T[2] : T[1]) * .3
    }
  }
  const x = findP(k);
  const q = PKM[k];
  return x && {
    nm: q && q.gen ? '직군 칩 패키지' : pnR(x.name),
    p: x.price,
    pu: value(x.items, 'g')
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
  if (x.g === 'n' || x.g === 'r') return 1;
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
    toast('구매 한도에 맞춰 장바구니 수량을 조정했어요', 3500);
  }
}

function canAdd(k) {
  if ((CART[k] || 0) < purchaseLimit(k)) return true;
  toast(`${limitText(k)} 상품이에요`);
  return false;
}
let clearedCart = null,
  undoTimer;
addEventListener('storage', e => {
  if (e.key === 'custom') {
    st.custom = ld('custom', []);
    render();
    return;
  }
  if (e.key !== 'cart' && e.key !== null) return;
  clearTimeout(undoTimer);
  clearedCart = null;
  CART = ld('cart', {});
  render();
});

function cartB() {
  const bar = $('#cartbar'),
    items = cartL(),
    undo = !!clearedCart;
  bar.hidden = !undo && (!items.length || !st.rate);
  $('#cartb').hidden = undo;
  $('#cleared').hidden = !undo;
  const action = $('#resetCart');
  action.textContent = undo ? '되돌리기' : '비우기';
  action.setAttribute('aria-label', undo ? '장바구니 비우기 취소' : '장바구니 비우기');
  if (!bar.hidden && !undo) {
    const count = items.reduce((a, x) => a + x.q, 0);
    $('#cartb').innerHTML = `<span>장바구니 ${count}개 · ${st.cur.toUpperCase()}</span><b>약 ${fmt(cartTotal(items,st.cur))}원</b>`;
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

function cartHTML() {
  const L = cartL(),
    c = st.cur,
    sym = FX[c] ? FX[c][1] : '¥',
    fx = v => FX[c] ? (c === 'twd' ? Math.round(v).toLocaleString() : v.toFixed(2)) : Math.round(v).toLocaleString();
  if (!L.length) return '<div class="nm cartTitle">장바구니<button class="shx" aria-label="닫기">×</button></div><div class="ds">담은 상품이 없어요</div>';
  const y = L.reduce((a, x) => a + x.p * x.q, 0),
    f = L.reduce((a, x) => a + amt(x.p) * x.q, 0);
  const totals = ['cny', 'twd', 'hkd', 'usd'].map(code => [code, Math.round(cartTotal(L, code))]);
  const w = totals.find(([code]) => code === c)[1],
    low = Math.min(...totals.map(([, v]) => v));
  const base = Math.round(L.reduce((sum, x) => sum + baseWon(x.p, c) * x.q, 0));
  const pulls = L.reduce((total, item) => total + item.pu * item.q, 0);
  const convert = (c === 'twd' || c === 'hkd') && st.pay.p.pp === 'p';
  const options = totals.map(([code, v]) => `<button data-cart-cur="${code}" aria-pressed="${code===c}">
    <span>${code.toUpperCase()}</span><b>${fmt(v)}원</b></button>`).join('');
  return `<div class="nm cartTitle">장바구니<button class="shx" aria-label="닫기">×</button></div>
    ${L.map(x=>{
      const name=esc(x.nm),limit=limitText(x.k);
      return `<div class="cl"><div class="cn">${name}<small>¥${x.p}${FX[c]?' · '+sym+fx(amt(x.p)):''}</small>
        ${limit?`<small>${limit}</small>`:''}</div>
        <button class="qb" data-cq="${x.k}" data-d="-1" aria-label="${name} 빼기">−</button>
        <span class="q">${x.q}</span><button class="qb" data-cq="${x.k}" data-d="1" aria-label="${name} 더하기" ${x.q>=purchaseLimit(x.k)?'disabled':''}>+</button>
        <em>${fmt(krw(x.p)*x.q)}원</em></div>`;
    }).join('')}
    <div class="ctt">${pulls>0?`<div><span>헤드헌팅 합계</span><b>${fP(pulls)}뽑</b></div>`:""}<div><span>게임 가격</span><b>¥${y.toLocaleString()}</b></div>
    ${FX[c]?`<div><span>${c.toUpperCase()} ${convert?'상품 합계':'결제'}</span><b>${sym}${fx(f)}</b></div>`:''}
    ${convert?`<div><span>USD 환전 후 (1% 포함)</span><b>약 US$${(f*st.rate.USD/st.rate[FX[c][2]]*PPF).toFixed(2)}</b></div>`:''}
    <div><span>수수료 전</span><b>${fmt(base)}원</b></div>
    <div><span>수수료 합계</span><b>${fmt(w-base)}원</b></div>
    <div class="tt"><span>예상 총 결제 금액</span><b>약 ${fmt(w)}원</b></div></div>
    <div class="compare" role="group" aria-label="장바구니 결제 통화">${options}</div>
    <div class="ds">${w>low?`가장 낮은 금액과 ${fmt(w-low)}원 차이 · `:''}상품별 결제 수수료 포함</div>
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
    if (btn.id === 'cclr') {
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

function packs() {
  const now = Date.now();
  return BASEP.filter(d => !st.hide.includes('y' + d[0]) && !(d[3] === 'lmd' && d[4] > 4e12) && !(d[4] && d[4] < now)).map(d => ({
    id: 'y' + d[0],
    name: d[1],
    price: d[2],
    items: {
      ...d[5],
      ...(ADD[d[1]] || {})
    },
    type: d[3],
    end: d[4],
    ...(st.ov['y' + d[0]] || {})
  })).concat(st.custom)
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

// 게임 가격을 결제 통화로 변환한 뒤 결제수단별 수수료를 반영한다.
const FX = {
  twd: [p => Math.ceil(p * 4.61 - 1e-9), 'NT$', 'TWD', 0],
  hkd: [p => Math.round(p * 115) / 100, 'HK$', 'HKD', 2],
  usd: [p => Math.round(p * 15) / 100, 'US$', 'USD', 2]
};

function amt(p, c = st.cur) {
  return FX[c] ? FX[c][0](p) : p
}

if (!st.pay) {
  const o = ld('pay4', null) || {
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
const feeP = (rt = RT(st.cur)) => {
  const P = st.pay[rt];
  return P.kind === 't' ? 0 : P.kind === 'c' ? +((BRF[P.br] || 0) + (P.sv === 'f' ? 0 : +P.sv || 0) + TTS).toFixed(2) : Math.min(20, Math.max(0, +P.fee || 0))
};

function hasFixed(rt) {
  const p = st.pay[rt];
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
const tpct = r => isNaN(r) ? '—' : (r >= 0 ? '+' : '−') + Math.round(Math.abs(r) * 100) + '%',
  tlab = r => Math.abs(r) < .03 ? '' : '트럭 ' + tpct(r),
  GOOD = r => r >= .03,
  PL = r => r >= .03 ? 'gn' : r <= -.03 ? 'ls' : '';
const NA = '<span class="na">—</span>';

function vcell(x, m) {
  if (!st.rate) return NA;
  const E = evl(x, m);
  if (isNaN(E.c)) return NA;
  if (m === 'a') return `<i>${priceButton(x.p)}${E.tot>0?`<small>가치 ${fmt(E.tot)}원</small>`:''}</i><i class="p">${E.pu>0?fP(E.pu):NA}</i><i class="${PL(E.r)}">${isNaN(E.r)?NA:tpct(E.r)}</i>`;
  return `<i>${priceButton(x.p)}</i><i class="p">${E.pu>0?fP(E.pu):NA}</i><i class="${GOOD(E.r)?'gn':''}">${isNaN(E.u)?NA:fmt(E.u)+'원'}${isNaN(E.r)||!tlab(E.r)?'':`<small class="${PL(E.r)}">${tlab(E.r)}</small>`}</i>`
}

function row(n, s, v, extra = '', ch = '', op = false) {
  const k = n.lastIndexOf(' ');
  const n1 = /[<>]/.test(n) || k < 0 ? n : n.slice(0, k + 1),
    n2 = n1 === n ? '' : n.slice(k + 1);
  return `<div class="row${op?' open':''}" ${extra}><div class="n"><div><button class="expand" aria-expanded="${op}">${n1}<span class="nw">${n2}<svg class="cv" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></span></button></div><small>${s}</small></div><div class="v">${v}</div>${ch?`<div class="ic">${ch}</div>`:''}</div>`
}
const segs = a => {
  a = a.filter(Boolean);
  return a.map(t => `<span class="sg">${t}</span>`).join(' ')
};
const adb = k => {
  const n = CART[k] || 0,
    name = PKM[k]?.nm || esc(cItem(k)?.nm || '상품');
  return `<i class="ad">${n?`<button class="ca" data-rm="${k}" aria-label="${name} 하나 빼기">−</button><span class="qty">${n}</span>`:''}<button class="ca${n?' on':''}" data-ck="${k}" ${n>=purchaseLimit(k)?`disabled title="${limitText(k)}"`:""} aria-label="${name} 담기${n?', 현재 '+n+'개':''}">${n?'+':'담기'}</button></i>`;
};
const a3m = p => ali3(p) ? '<span class="a3"> +3%</span>' : '';
const md = d => `${d.getMonth()+1}/${d.getDate()}`;
const TABN = {
  o: '오리지늄',
  all: '전체',
  a: '한정',
  mc: '월정액',
  mo: '월간',
  w: '주간',
  p: '상시',
  n: '신입',
  r: '복귀',
  u: '내 패키지',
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
let VQ = '';

function vItems() {
  const U = new Set();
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
          zh: '○○' + m[2],
          rep: n
        };
        E.push(seen[k])
      }
      seen[k].ns.push(n)
    } else E.push({
      k: n,
      ns: [n],
      kr: KR[n],
      zh: n,
      rep: n
    })
  }
  return E
}
// https://arknights.wiki.gg/wiki/Shop#Outfit
const outfits = [
  [15, '기본 일러스트', '전투 이펙트 유지'],
  [18, '전투 이펙트 변경', '스킬·공격 연출 변경'],
  [21, '움직이는 일러스트', '동적 일러스트 적용'],
  [24, '전용 연출과 대사', '동적 일러스트 · 획득 및 등장 연출 · 전용 대사'],
  [27, '추가 일러스트', '24개 구성에 교체 가능한 일러스트 추가']
];

function outfitValues(query) {
  const rows = outfits.filter(row => [...row, '스킨', '时装'].join(' ').includes(query));
  if (!rows.length) return '';
  return `<div class="skins"><div class="vth"><span>스킨 · 순오리지늄</span><span>뽑기 환산</span><span>원화 가치</span></div>
    ${rows.map(([n,title,desc])=>`<div class="vr">
      <div class="n"><b>${n}개</b> ${title}<small>${desc}</small></div>
      <span class="s">${fP(n*.3)}뽑</span><span class="w">${fmt(cost(648)*n/185)}원</span></div>`).join('')}
    <p class="ds">1트럭 단가로 환산한 값입니다. 세부 연출은 스킨마다 다릅니다. <a href="https://arknights.wiki.gg/wiki/Shop#Outfit" target="_blank" rel="noopener">가격 기준</a></p></div>`;
}

function vlist() {
  const r = st.rate;
  if (!r) return '';
  const wps = WPS(),
    q = VQ.trim().toLowerCase(),
    P = packs(),
    inP = {};
  P.forEach(k => Object.keys(k.items).forEach(n => (inP[n] = inP[n] || []).push(pn(k.name))));
  const it = vEntries().filter(e => (VG === 'all' || GRP(e.rep) === VG) && (!q || e.kr.toLowerCase().includes(q) || e.ns.some(n => KR[n].toLowerCase().includes(q) || n.includes(q))));
  let h = '';
  for (const g of VGRP) {
    const A = it.filter(e => GRP(e.rep) === g).sort((a, b) => ivOf(b.rep) - ivOf(a.rep));
    if (!A.length) continue;
    h += `<div class="vh">${VGN[g]}${g==='가챠'?' <small>1트럭 1뽑 가격으로 환산 · 커널 헤드헌팅 허가증 제외</small>':''}</div>`;
    for (const e of A) {
      const n = e.rep,
        u = n === '龙门币' ? 10000 : 1,
        gc = PULL[n] != null,
        sv = ivOf(n) * u,
        w = gc ? PULL[n] * 450 * wps : sv * wps,
        ps = [...new Set(e.ns.flatMap(x => inP[x] || []))],
        nt = EXPN[n] && !/作战记录/.test(n) ? '재료·용문폐·경험치 포함' : e.ns.length > 1 ? `8개 직군 동일` : '';
      const icon = ICON(n) ? `<img src="${ICON(n)}" loading="lazy" width="24" height="24" alt="" onerror="this.remove()">` : '';
      const label = `${esc(e.kr)}${u>1?' 1만':''} <span class="zh" lang="zh-CN">${esc(e.zh)}</span>`;
      const info = ps.length ? `<details><summary>${label}</summary><small>${ps.join(' · ')}</small></details>` : label;
      h += `<div class="vr">${icon}<div class="n">${info}${nt?`<small>${nt}</small>`:''}</div>
          <span class="s">${gc?'—':sv<10?sv.toFixed(2):fP(sv)}</span><span class="w">${w<100?w.toFixed(1):fmt(w)}원</span></div>`;
    }
  }
  const skins = VG === '꾸미기' || (VG === 'all' && q) ? outfitValues(q) : '';
  const heading = h ? '<div class="vth"><span>아이템 · 눌러서 패키지 확인</span><span>이성</span><span>원화</span></div>' : '';
  return (skins + heading + h) || '<p class="hint">검색 결과가 없어요</p>'
}

function vtab() {
  const r = st.rate;
  if (!r) return '';
  const wps = WPS(),
    E = vEntries(),
    gs = VGRP.filter(g => g === '꾸미기' || E.some(e => GRP(e.rep) === g));
  return `<div class="bx">이성 1 ≈ <span class="hi">${wps.toFixed(2)}원</span> <small>(1트럭 기준)</small></div>
  <input class="vq" id="vq" type="search" placeholder="아이템 이름 검색 · 한국어 / 中文" aria-label="아이템 검색" value="${esc(VQ)}">
  <div class="vgs">${[['all','전체'],...gs.map(g=>[g,VGN[g].replace(/ \(.*\)$/,'')])].map(([g,t])=>`<button data-vg="${g}" class="${VG===g?'on':''}">${t}</button>`).join('')}</div>
  <div id="vl">${vlist()}</div>`
}

/* 상품 한 건의 결제액 비교. 합계는 장바구니에서 상품별로 계산한다. */
const currencies = ['cny', 'twd', 'hkd', 'usd'];
const bill = (p, c) => (FX[c]?.[1] || '¥') + amt(p, c).toLocaleString('ko-KR', {
  minimumFractionDigits: FX[c]?.[3] || 0,
  maximumFractionDigits: 2
});
let marketView = false;
const currencyNames = {cny:'위안', twd:'대만달러', hkd:'홍콩달러', usd:'미국달러'};

function quotePrice() {
  const value = $('#yuan').value.trim();
  return /^\d{1,6}(\.\d{0,2})?$/.test(value) && +value >= 1 ? +value : 0;
}

function renderQuote() {
  const price = quotePrice(),
    ready = !!(price && st.rate),
    current = st.cur;
  $('#gameRate').setAttribute('aria-pressed', !marketView);
  $('#unit').setAttribute('aria-pressed', marketView);
  $('#cur').innerHTML = currencies.map(c => {
    const rate = st.rate && (marketView ? marketRate(c) : baseWon(648, c) / 648);
    return `<button data-c="${c}" aria-pressed="${c===current}" class="${c===current?'on':''}">
      <b>${c.toUpperCase()}</b><small>${currencyNames[c]}</small>
      <strong>${rate ? fmtR(rate)+'원' : '—'}</strong></button>`;
  }).join('');
  $('#rateNote').textContent = (marketView ? '외화 1단위당 원화' : '1트럭 ¥648 기준') + ' · 수수료 제외';
  $('#pay').innerHTML = payLine();
  const opened = !$('#single').hidden;
  const extra = current === 'cny'
    ? (isU() ? '알리페이 3% 면제 적용' : '알리페이 ¥200 초과 시 3% 추가')
    : current !== 'usd' && st.pay.p.pp === 'p' ? '페이팔 USD 환전 1% 추가' : '';
  $('#feeNote').textContent = opened ? '' : extra;
  document.querySelectorAll('[data-quote]').forEach(b => b.setAttribute('aria-pressed', opened && +b.dataset.quote === price));
  if (!opened) {
    $('#quotes').replaceChildren();
    return;
  }
  $('#quotes').innerHTML = ready ? currencies.map(c =>
    `<button data-c="${c}" aria-pressed="${c===current}"><span>${c.toUpperCase()}</span><b>${fmt(krw(price,c))}원</b><small>${bill(price,c)}</small></button>`
  ).join('') : '';
  const base = ready && Math.round(baseWon(price,current));
  $('#breakdown').innerHTML = ready
    ? `<span>환산액 ${fmt(base)}원 + 수수료 ${fmt(Math.round(cost(price))-base)}원</span><b id="estimate">${fmt(cost(price))}원</b>`
    : price ? '환율을 확인해 주세요' : '1위안 이상의 금액을 입력해 주세요';
  const pp = ['twd', 'hkd'].includes(current);
  let note = '';
  if (ready && pp) {
    const diff = paypalDifference(price);
    note = st.pay.p.pp === 'p' ? `페이팔 USD 환전 포함 · 약 ${fmt(diff)}원 추가` : `페이팔에서 <b>${current.toUpperCase()} 사용</b> 선택 · USD 환전 시 약 ${fmt(diff)}원 추가`;
  } else if (ready && current === 'cny' && price > 200) {
    note = isU() ? '알리페이 3% 면제 적용' : '알리페이 수수료 3% 포함';
  }
  $('#reminder').innerHTML = note;
}

function paypalDifference(price) {
  return Math.round(krw(price, st.cur, 'p')) - Math.round(krw(price, st.cur, 'c'));
}
let returnTo = null;

function choosePrice(price, source) {
  $('#yuan').value = price;
  $('#single').hidden = false;
  $('#compareToggle').setAttribute('aria-expanded', true);
  renderQuote();
  const el = $('.quote');
  if (source && (el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > innerHeight)) {
    returnTo = source?.closest('[data-x]')?.dataset.x || null;
    $('#returnList').hidden = false;
    el.scrollIntoView({
      block: 'start'
    });
  }
}
$('#returnList').onclick = () => {
  const row = returnTo && Array.from(document.querySelectorAll('[data-x]')).find(r => r.dataset.x === returnTo);
  const target = row?.querySelector('.price') || $('.price[aria-pressed=true]') || $('.jn .on');
  $('#returnList').hidden = true;
  target?.focus({
    preventScroll: true
  });
  target?.scrollIntoView({
    block: 'center'
  });
};
$('#yuan').oninput = () => {
  $('#yuan').value = $('#yuan').value.replace(/,/g, '');
  renderQuote();
};
$('#yuan').onfocus = e => e.target.select();
$('#yuan').onkeydown = e => {
  if (e.key === 'Enter') e.target.blur()
};
$('#truck').onclick = () => choosePrice(648);
$('#unit').onclick = () => setRateView(true);
$('#gameRate').onclick = () => setRateView(false);
function setRateView(market) {
  marketView = market;
  renderQuote();
}
$('#compareToggle').onclick = () => {
  if ($('#single').hidden) {
    choosePrice(quotePrice() || 648);
    $('#yuan').focus();
  } else {
    $('#single').hidden = true;
    $('#returnList').hidden = true;
    $('#compareToggle').setAttribute('aria-expanded', false);
    renderQuote();
    $('#compareToggle').focus();
  }
};
$('#closeCompare').onclick = () => $('#compareToggle').click();

function priceButton(price) {
  return `<button class="price" data-quote="${price}" aria-label="${fmt(cost(price))}원, ¥${price} 통화별 비교" title="통화별 결제액 비교">${fmt(cost(price))}원</button>`;
}

function originiumTable() {
  const first = st.ot === 'f';
  const rows = TIERS.map(([price, regular, bonus]) => {
    const stones = first ? bonus : regular,
      pulls = stones * .3;
    const name = price === 648 && !first;
    const key = 'o' + price + (first ? 'f' : '');
    return `<tr>
      <td><div class="product"><img src="${ICON('至纯源石')}" width="34" height="34" alt="">
        <span><b>${stones}개${name?'<span class="truckLabel"> · 1트럭</span>':''}</b><small>¥${price}<span class="normalBill">${FX[st.cur]?' ('+bill(price,st.cur)+')':a3m(price)}</span></small></span></div></td>
      <td>${priceButton(price)}<small class="mobileBill">${FX[st.cur]?bill(price,st.cur):a3m(price)}</small></td><td>${fP(pulls)}</td>
      <td>${fmt(cost(price)/pulls)}원</td><td>${adb(key)}</td>
    </tr>`;
  }).join('');
  return `<table class="og"><thead><tr><th>상품</th><th>가격</th><th>뽑</th><th>1뽑</th><th>수량</th></tr></thead><tbody>${rows}</tbody></table>`;
}

let filterOpen = false;

function filterProducts() {
  const query = $('#find').value.trim().replace(/\s+/g, '').toLowerCase();
  let count = 0;
  for (const row of document.querySelectorAll('#list [data-x]')) {
    const x = PKM[row.dataset.x];
    const keywords = [x.nm, x.name, ...Object.keys(x.items).flatMap(n => [n, KR[n]])];
    row.hidden = !!query && !keywords.some(word => word?.replace(/\s+/g, '').toLowerCase().includes(query));
    if (!row.hidden) count++;
  }
  if ($('#empty')) $('#empty').hidden = count > 0;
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
$('#endFind').onclick = () => toggleSearch(false);
$('#find').oninput = filterProducts;
$('#find').onkeydown = e => {
  if (e.key === 'Escape') toggleSearch(false)
};
$('#manual').onclick = () => openSheet(null);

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
  let hasChip = false;
  for (const pack of packs()) {
    const gen = pack.id.startsWith('y') && CHIP8.test(pack.name);
    if (gen && hasChip) continue;
    if (gen) hasChip = true;
    const g = category(pack),
      name = pack.name;
    const cn = gen ? '芯片礼包' : pnR(name) !== name ? name : '';
    const product = {
      id: pack.id,
      name,
      g,
      gen,
      p: pack.price,
      items: pack.items,
      nm: gen ? '직군 칩 패키지' : pn(name),
      cn: cn ? `<span lang="zh-CN">${esc(cn)}</span>` : '',
      sp: sub(pack.price) + a3m(pack.price),
      e: pack.end && pack.end < 4e12 ? md(new Date(pack.end)) + '까지' : '',
      d: gen ? '' : g === 'mo' && MONTHLY[name] ? `매달 ${MONTHLY[name]}회` : NOTE[name],
      ch: chips(pack.items, gen),
      pu: value(pack.items, 'g')
    };
    product.r = st.rate ? evl(product, mode).r : NaN;
    products.push(product);
  }
  PKM = Object.fromEntries(products.map(x => [x.id, x]));
  products.sort(compareProducts);
  const sections = {
    o: []
  };
  for (const group of ['all', 'a', 'mo', 'w', 'p', 'n', 'r', 'u']) {
    const list = products.filter(x => group === 'all' ? !['n', 'r', 'u'].includes(x.g) : x.g === group);
    if (list.length) sections[group] = list;
  }
  sections.v = [];
  return sections;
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
  const one = x => row(x.nm, segs([x.sp, x.e, x.d ? `<span class="nt">${x.d}</span>` : '']), vcell(x, m) + adb(x.id), `data-x="${x.id}" aria-expanded="${OPEN.has(x.id)}"`, (OPEN.has(x.id) && r ? chipsD(x) : x.ch) || '', OPEN.has(x.id));
  let h = r ? '' : `<div class="bx">${rateFailed?'환율을 받지 못했어요. 연결을 확인하고 위의 새로고침을 눌러 주세요.':'환율을 불러오는 중이에요'}</div>`;
  let tab = st.tab === 'mc' ? 'mo' : st.tab;
  if (!Object.hasOwn(SEC, tab)) {
    tab = 'o';
    if (PKREADY) {
      st.tab = 'o';
      history.replaceState(history.state, '', '#o')
    }
  }
  $('.ph h2').textContent = tab === 'o' ? '오리지늄' : tab === 'v' ? '아이템 가치표' : tab === 'all' ? '전체 패키지' : tab === 'u' ? TABN.u : TABN[tab] + ' 패키지';
  $('#mode').style.display = tab === 'o' || tab === 'v' ? 'none' : '';
  $('#ots').style.display = tab === 'o' && r ? '' : 'none';
  document.querySelectorAll('#ots button').forEach(b => b.classList.toggle('on', b.dataset.ot === st.ot));
  document.title = (tab === 'o' ? '' : TABN[tab] + ' · ') + '명일방주 결제 계산기 · 빌리빌리 서버';
  if (tab === 'o' && r) h += originiumTable();
  else if (tab === 'v') h += vtab();
  else if (r) {
    const so = st.so || 'e',
      UP = {
        p: 1,
        n: 0,
        e: m === 'a' ? 0 : 1
      },
      sb = (k, t) => `<button data-so="${k}" class="${so===k?'on':''}">${t}${so===k?`<span class="ar">${UP[k]^st.sd?'↑':'↓'}</span>`:''}</button>`;
    h += `<div class="bx">1트럭 기준 1뽑 <span class="hi">${fmt(UT())}원</span></div>`;
    h += `<div class="row thg"><div class="n">상품</div><div class="v"><i>${sb('p','가격')}</i><i class="p">${sb('n','뽑')}</i><i>${sb('e',m==='a'?'트럭 대비':'1뽑')}</i><i class="ad">수량</i></div></div>` + SEC[tab].map(one).join('') + '<p id="empty" hidden>이 분류에 일치하는 상품이 없어요.</p>';
  }
  $('#jn').innerHTML = r ? Object.entries(SEC).map(([g]) => `<button data-j="${g}" class="${g===tab?'on':''}">${TABN[g]}</button>`).join('') : '';
  $('#list').innerHTML = h;
  $('#guide').hidden = tab === 'v' || !r;
  $('#search').hidden = ['o', 'v'].includes(tab) || !r;
  if ($('#search').hidden && filterOpen) toggleSearch(false);
  else if (filterOpen) filterProducts();
  renderQuote();
  document.querySelectorAll('main .seg button,.jn button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  cartB();
  if (!$('#sbg').hidden && $('#sheet .cartTitle')) $('#sheet').innerHTML = cartHTML();
}

function openHelp() {
  const topics = [
    ['환율과 수수료', '<b>게임 ¥1당 원화</b>는 1트럭(¥648)의 통화별 판매가를 원화로 바꿔 648로 나눈 값입니다. <b>시장 환율</b>은 각 외화 1단위의 원화 값입니다. 두 환율 모두 수수료를 제외합니다.<br>상품 가격과 장바구니에는 수수료가 포함됩니다. 원화 가격을 누르면 해당 상품의 통화별 결제액과 수수료를 볼 수 있어요.'],
    ['알리페이와 페이팔', '<b>알리페이 · CNY</b>는 한 번에 ¥200을 초과하면 3%를 더합니다. 면제 대상이면 수수료 설정에서 적용하세요.<br><b>페이팔 · TWD, HKD, USD</b>는 위안 가격에 각각 4.61(올림), 1.15, 0.15를 곱합니다. 대만달러나 홍콩달러로 결제할 때 USD 환전을 선택하면 1%를 더합니다.'],
    ['카드 수수료와 청구액', '<b>트래블</b>은 해당 통화의 환율 우대와 해외 결제 수수료 면제 기준입니다. <b>신용·체크</b>는 브랜드·카드사 수수료에 환율 차이 약 1%를 더합니다. 실제 환율은 카드사마다 다릅니다.<br>수수료율을 알면 <b>직접 입력</b>을 선택하세요. 결제 내역이 있으면 <b>청구액으로 계산</b>에서 위안 또는 결제 외화와 청구된 원화를 입력하세요. 건당 고정 수수료는 별도로 계산합니다.'],
    ['1뽑과 1트럭', '<b>1뽑</b>은 합성옥 600개 또는 헤드헌팅 허가증 1장입니다. 순오리지늄 1개는 합성옥 180개로 <b>0.3뽑</b>입니다. 커널 허가증은 제외합니다.<br><b>1트럭</b>은 일반 ¥648 상품으로, 순오리지늄 185개(55.5뽑)입니다. 일반 오리지늄 중 뽑기 효율이 가장 좋아 비교 기준으로 씁니다. 초회 보너스는 금액별 한 번만 적용됩니다.'],
    ['헤드헌팅과 재료 포함', '<b>헤드헌팅</b>은 뽑기 재화만 비교합니다. <b>재료 포함</b>은 육성 재료의 가치까지 더하되 뽑기 수는 그대로 둡니다. 트럭 대비 <b>+20%</b>라면 같은 금액으로 얻는 가치가 20% 높다는 뜻입니다. 차이가 3% 이상이면 <span class="gn">이득은 빨강</span>, <span class="ls">손해는 파랑</span>으로 표시합니다.<br>재료는 一图流의 이성 가치와 순오리지늄 1개당 이성 135를 기준으로 환산합니다. 작전기록 경험치 1은 용문폐 1로 계산합니다.'],
    ['장바구니와 구매 한도', '상품별로 한 건씩 결제한 금액을 더합니다. 담은 상품은 이 브라우저에 저장됩니다. 하단의 <b>비우기</b>로 지울 수 있습니다.<br>월간 한도는 이번 달에 구매하지 않은 상태를 기준으로 합니다. 먼슬리 카드는 잔여일이 없을 때 최대 3장(90일)입니다. 신입·복귀 상품은 각 전용 탭에서만 보입니다.'],
    ['내 패키지 만들기', '상점에서 패키지를 눌러 <b>구성품 이름과 수량이 보이는 화면</b>을 캡처하세요. 캡처 추가, 끌어놓기, 붙여넣기(Ctrl+V)를 지원합니다. 자동 인식을 켜면 이 페이지로 돌아올 때 클립보드의 새 이미지를 읽습니다.<br><b>직접 추가</b>로 이름, 위안 가격, 구성품을 입력할 수도 있습니다. 내 패키지에서 상품을 펼치면 수정하거나 삭제할 수 있습니다.']
  ];
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="nm">사용법<button class="shx" aria-label="닫기">×</button></div>
    <div class="help">${topics.map(([title,body],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><p>${body}</p></details>`).join('')}</div>
    <div class="sb"><button class="p" id="pok">닫기</button></div>`;
  sheet.onchange = null;
  sheet.onclick = e => {
    if (e.target.closest('button')) closeSheet()
  };
  openS();
}

const med = a => {
  a = a.filter(x => x > 0).sort((x, y) => x - y);
  const n = a.length;
  return n ? (n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0
};
const J = u => fetch(u, AbortSignal.timeout ? {
  signal: AbortSignal.timeout(8000)
} : {}).then(r => r.ok ? r.json() : null).catch(() => null);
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
  $('#rf').classList.remove('spin');
  render();
  if (u) toast(o ? '환율을 새로 받았어요' : '환율을 못 받았어요');
}

/* ---------- OCR ---------- */
let tess;

function loadTess() {
  return tess || (tess = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    s.onload = () => ok(Tesseract.createWorker('chi_sim+eng'));
    s.onerror = no;
    document.head.appendChild(s)
  }))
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

function parse(text) {
  let lines = text.split('\n').map(l => l.replace(/([一-鿿])\s+(?=[一-鿿])/g, '$1').trim()).filter(Boolean);
  for (let i = lines.length - 1; i > 0; i--)
    if (/^[xX×]\s?[\dlIoO]+$/.test(lines[i])) {
      lines[i - 1] += ' ' + lines[i];
      lines.splice(i, 1)
    }
  const all = lines.join('\n'),
    out = [];
  // 1) 공지형: 组合包内容 a*1、b*2
  if (/组合包内容|内容/.test(all) && /[、，,]/.test(all)) {
    let cur = null;
    for (const l of lines) {
      const hd = /组合包内容|包内容/.test(l);
      if (hd) {
        cur = {
          name: '',
          price: 0,
          items: {},
          unsure: [],
          notice: 1
        };
        out.push(cur);
        const nm = l.split(/组合包内容|包内容/)[0].match(/[一-鿿]{3,}/);
        if (nm) cur.name = nm[0]
      }
      if (!cur) continue;
      const body = hd ? l.split(/组合包内容|包内容/).pop() : l;
      for (const tk of body.split(/[、，,]/)) {
        const t = tk.trim(),
          m = t.match(/^(.*?(?:卷\s*\d|[一-鿿A-Za-z]))\s*[*×xX]\s*([\dlIoO][\d,lIoO]*)\s*\]?$/) || t.match(/^(.*?[一-鿿])\s*([\dlIoO][\d,lIoO]*)\s*\]?$/);
        if (m) {
          const it = matchItem(m[1]),
            q = qn(m[2]);
          if (it && q > 0) {
            cur.items[it] = (cur.items[it] || 0) + q;
            continue
          }
        }
        const it = t.length >= 2 && matchItem(t);
        if (it && !cur.items[it]) {
          cur.items[it] = 1;
          cur.unsure.push(it)
        }
      }
    }
    const ps = (all.match(/\d{1,3}/g) || []).map(Number).filter(n => PRICES.includes(n) && n >= 6);
    const ok = out.filter(p => Object.keys(p.items).length);
    if (ok.length) {
      const pl = [];
      for (const l of lines) {
        const nums = (l.match(/\d{2,3}/g) || []).map(Number).filter(n => PRICES.includes(n));
        if (nums.length >= ok.length) {
          pl.push(...nums.slice(0, ok.length));
          break
        }
      }
      ok.forEach((p, i) => {
        if (pl[i]) p.price = pl[i]
      });
      return ok
    }
  }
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
async function ocrPass(w, img, psm) {
  await w.setParameters({
    tessedit_pageseg_mode: psm
  });
  const {
    data
  } = await w.recognize(img);
  return parse(data.text)
}
let SCANNING = false;
async function scan(files) {
  if (SCANNING) return;
  SCANNING = true;
  const fab = $('#fab');
  fab.classList.add('busy');
  try {
    if (!tess) toast('인식 엔진 받는 중…', 0);
    const w = await loadTess();
    toast('인식 중…', 0);
    let R = [];
    for (const f of files) {
      const up = await upscale(f),
        P = [await ocrPass(w, f, '3'), await ocrPass(w, up, '6')];
      let r = mergeAll(P);
      if (!r.length || r.some(p => !p.known && (!p.price || p.unsure.length))) {
        P.push(await ocrPass(w, up, '11'));
        r = mergeAll(P)
      }
      if (r.length === 1 && !r[0].price) {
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
    if (R.length) openResult(R);
    else toast('패키지를 못 찾았어요');
  } catch (e) {
    toast('인식하지 못했어요')
  }
  fab.classList.remove('busy');
  SCANNING = false;
}
/* 인식 결과: 가치·효율 */
let RES = [];

function resultTotals(p) {
  if (!p.price || !st.rate) return '<div class="ds">가격과 환율이 필요해요</div>';
  const A = evl({
      p: p.price,
      items: p.items
    }, 'a'),
    G = evl({
      p: p.price,
      items: p.items
    }, 'g');
  return `<div class="rs"><div><span>가격</span><b>${fmt(A.c)}원</b></div><div><span>뽑</span><b>${A.pu>0?fP(A.pu):'—'}</b><small>${A.pu>0?'1뽑 '+fmt(G.u)+'원':''}</small></div><div><span>재료 가치</span><b>${fmt(A.mw)}원</b></div><div><span>1트럭 대비</span><b class="${PL(A.r)}">${tpct(A.r)}</b><small>재료 포함</small></div></div><div class="ds">가치 ${fmt(A.tot)}원 · ${parts(A)}</div>`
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
        return `<div class="rl" data-i="${i}" data-n="${esc(n)}">${ICON(n)?`<img src="${ICON(n)}" width="22" height="22" alt="" onerror="this.remove()">`:''}<span>${kn(n)}</span><input class="rq${(p.unsure||[]).includes(n)?' uq':''}" inputmode="numeric" value="${c}" aria-label="${kn(n)} 수량"><em>${resultItem(n,c)}</em><button class="rx" aria-label="${kn(n)} 빼기">×</button></div>`
      }).join('');
      return `<div class="rp"><div class="rh"><input class="rn" data-i="${i}" value="${esc(p.known?pnR(p.known):p.name?pnR(p.name):'')}" placeholder="패키지 이름"><span class="fi">¥<input class="rpr" data-i="${i}" inputmode="numeric" value="${p.price||''}" placeholder="가격"></span></div>
    ${p.known?`<div class="ds">${esc(p.known)} · 판매 데이터로 채움</div>`:(p.unsure||[]).length||p.notice?`<div class="ds a3">${p.notice?'공지 이미지는 글씨가 작아 수량이 틀릴 수 있어요. ':''}${(p.unsure||[]).length?'빨간 수량은 못 읽었어요.':''} 확인해 주세요</div>`:''}${rows}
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
  toast('내 패키지에 추가했어요');
}

function resClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'rcx') return closeSheet();
  if (b.id === 'rok') {
    const invalid = RES.findIndex(p => !(p.price > 0) || !Object.keys(p.items).length);
    if (invalid >= 0) {
      const noPrice = !(RES[invalid].price > 0);
      const input = document.querySelectorAll('#sheet .rp')[invalid].querySelector(noPrice ? '.rpr' : '.ra');
      input.focus();
      toast(`${RES.length>1?(invalid+1)+'번째 패키지 · ':''}${noPrice?'가격을 입력해 주세요':'구성품을 하나 이상 추가해 주세요'}`);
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
    const v = qn(t.value);
    const n = t.closest('.rl').dataset.n;
    if (v > 0) p.items[n] = v;
    else delete p.items[n];
    p.unsure = (p.unsure || []).filter(x => x !== n)
  } else if (t.classList.contains('rpr')) p.price = qn(t.value);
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
let RADAR = ld('radar', false),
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
  if (!RADAR || SCANNING || !document.hasFocus()) return;
  try {
    const r = await clipSig();
    if (r && r.b && r.s !== CLIP) {
      CLIP = r.s;
      scan([r.b])
    }
  } catch {}
}
addEventListener('focus', () => setTimeout(radar, 150));
setInterval(radar, 2000);
async function setRadar(on) {
  RADAR = on;
  sv('radar', on);
  if (on) {
    try {
      const r = await clipSig();
      if (r === null) {
        RADAR = false;
        sv('radar', false);
        toast('이 브라우저는 자동 인식을 지원하지 않아요')
      } else CLIP = r.s
    } catch {
      RADAR = false;
      sv('radar', false);
      toast('클립보드 권한을 허용해 주세요')
    }
  }
  $('#fab').classList.toggle('on', RADAR);
  $('#rdr2').classList.toggle('on', RADAR);
  $('#rdr2').setAttribute('aria-pressed', RADAR);
  if (RADAR) toast('자동 인식을 켰어요')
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
  const p = id ? findP(id) : {
    name: '',
    price: '',
    items: {}
  };
  if (!p) return;
  $('#sheet').onclick = null;
  $('#sheet').onchange = null;
  const lines = Object.entries(p.items);
  const ln = ([a, b] = ['', '']) => `<div class="ln"><input list="ivl" aria-label="구성품" value="${kn(a)}" placeholder="구성품 검색"><input inputmode="numeric" aria-label="수량" value="${b}" placeholder="수량"><button aria-label="이 줄 지우기">×</button></div>`;
  $('#sheet').innerHTML = `<div class="nm">${id?'패키지 수정':'패키지 직접 추가'}<button class="shx" aria-label="닫기">×</button></div>
  <input class="packName" aria-label="패키지 이름" placeholder="패키지 이름" value="${p.name?pn(p.name):''}"><div class="ln"><span>¥</span><input inputmode="numeric" id="pp" placeholder="게임 가격" aria-label="가격 위안" value="${p.price}" style="width:100%;text-align:left"></div>
  <div id="lns">${lines.length?lines.map(ln).join(''):ln()}</div><button class="add" id="al">＋ 구성품 추가</button>
  <datalist id="ivl">${NAMES.map(n=>`<option value="${kn(n)}" label="${esc(n)}">`).join('')}</datalist>
  <div class="sb"><button class="d" id="del" ${id?'':'hidden'}>삭제</button><button id="cx">취소</button><button class="p" id="ok">저장</button></div>`;
  openS();
  $('#al').onclick = () => {
    $('#lns').insertAdjacentHTML('beforeend', ln());
  };
  $('#lns').onclick = e => {
    if (e.target.tagName === 'BUTTON') e.target.parentNode.remove()
  };
  $('#sheet .shx').onclick = $('#cx').onclick = closeSheet;
  $('#del').onclick = () => {
    if (!confirm('이 패키지를 지울까요?')) return;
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
      price = num($('#pp').value),
      items = {};
    if (!name || !Number.isSafeInteger(price) || price < 1 || price > 999999) return toast('이름과 위안 가격을 확인해 주세요');
    for (const line of document.querySelectorAll('#lns .ln')) {
      const [input, quantity] = line.querySelectorAll('input');
      const label = input.value.trim(),
        n = CN[label] || label,
        c = num(quantity.value);
      if (!label && !quantity.value) continue;
      if (!Object.hasOwn(KR, n) && !Object.hasOwn(IV, n) && !Object.hasOwn(PULL, n) && !Object.hasOwn(p.items, n)) {
        input.focus();
        return toast('목록에 있는 구성품을 선택해 주세요')
      }
      if (!Number.isSafeInteger(c) || c <= 0) {
        quantity.focus();
        return toast('수량을 확인해 주세요')
      }
      items[n] = (items[n] || 0) + c;
    }
    if (!Object.keys(items).length) return toast('구성품을 하나 이상 입력해 주세요');
    if (id) {
      setP(id, {
        price,
        items,
        ...(name !== pnR(p.name) ? {
          name
        } : {})
      });
      save();
      closeSheet();
      render();
    } else {
      st.custom.push({
        id: newPackId(),
        name,
        price,
        items
      });
      showCustom();
    }
  };
}
let PKM = {};

function chipsD(x) {
  const wps = WPS(),
    ut = UT(),
    E = evl(x, 'a'),
    gn = n => x.gen && /双芯片$/.test(n) ? '직군 듀얼 칩' : x.gen && /芯片$/.test(n) ? '직군 칩' : kn(n);
  const it = Object.entries(x.items).map(([n, c]) => {
    const k = KERN(n),
      g = PULL[n] != null,
      w = k ? 0 : g ? (PULL[n] || 0) * c * ut : ivOf(n) * c * wps,
      ic = ICON(n);
    return `<i class="dt">${ic?`<img src="${ICON(n)}" width="18" height="18" alt="" onerror="this.remove()">`:'<span class="ipx"></span>'}<span>${gn(n)} <b>${cnt(c)}</b></span><em>${k?'뽑 제외':fmt(w)+'원'}</em></i>`
  }).join('');
  return `${x.cn?`<div class="original">${x.cn}</div>`:''}<div class="dg">${it}</div>${st.mode==='a'||(x.id&&x.id[0]!=='y')?`<div class="sm">${st.mode==='a'?`가치 <b>${fmt(E.tot)}원</b> · ${parts(E)}`:''}${x.id&&x.id[0]!=='y'?` <button class="ed" data-e="${x.id}">수정</button>`:''}</div>`:''}`
}

function togPk(row) {
  const id = row.dataset.x,
    x = PKM[id];
  if (!x || !st.rate) return;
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
  if (e.key === 'Escape') return closeSheet();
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
let feeRequest = 0;

function feeSelect(key, label, options, current) {
  return `<label class="lb" for="fee-${key}">${label}</label><select class="choice" id="fee-${key}" data-field="${key}">${options.map(([v,t])=>`<option value="${v}" ${v==current?'selected':''}>${t}</option>`).join('')}</select>`;
}
let PRT = 's';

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
  const P = mo === 'c' ? null : st.pay[rt];
  let h = `<div class="nm">${rt==='a'?'알리페이':'페이팔'} 수수료<small>${st.cur.toUpperCase()}</small><button class="shx" aria-label="닫기">×</button></div><div class="seg ptab">${[['s','수수료 설정'],['c','청구액으로 계산']].map(([k,t])=>`<button data-pt="${k}" aria-pressed="${mo===k}" class="${mo===k?'on':''}">${t}</button>`).join('')}</div>`;
  if (P) {
    h += `${sg('kind',[['t','트래블 0%'],['c','신용·체크'],['m','직접 입력']],P.kind)}
  ${P.kind==='c'?`${feeSelect('br','국제 브랜드',Object.entries(BRN),P.br)}${feeSelect('sv','카드사 수수료',SVO,P.sv)}<div class="ds">예상 수수료 ${feeP(rt)}%${P.sv==='f'?' + 건당 $0.5':''} · 카드사 환율 차이 약 1% 포함</div>`:''}
  ${P.kind==='m'?`<div class="dl r1"><span>수수료</span><span class="fi"><input id="pfee" aria-label="카드 수수료율" inputmode="decimal" autocomplete="off" placeholder="0" value="${P.fee||''}">%</span></div><div class="ds" id="ferr"></div><label class="ds" style="display:block;margin-top:8px"><input type="checkbox" id="fixedFee" ${P.fixed?'checked':''}> 건당 $0.5 추가</label>`:''}
  ${rt==='a'?`<div class="lb">¥200 초과 3% 면제 프로모션</div>${sg('u',[['0','미적용'],['1','적용']],P.u?'1':'0')}${P.u?'':'<div class="ds">¥200 초과 결제 시 +3%</div>'}`:st.cur==='usd'?'':(()=>{const r=st.rate,c=FX[st.cur][2],price=$('#single').hidden?648:quotePrice()||648,n=amt(price),us=r?n*r.USD/r[c]*PPF:0,ls=r?paypalDifference(price):0;return`<div class="lb">통화 옵션<button class="qm" aria-expanded="false" type="button" aria-label="통화 옵션 설명">?</button><div class="qp" role="tooltip"><b>사용 가능한 통화 옵션 (¥${price} 기준)</b><div class="qo on"><i></i><span>${c} 사용 · ${FX[st.cur][1]}${n.toLocaleString()}</span><small>권장</small></div><div class="qo"><i></i><span>USD 사용 · US$${us.toFixed(2)}</span><small class="r">약 ${fmt(ls)}원 손해</small></div></div></div>${sg('pp',[['c',c+' 사용'],['p','USD 사용 · 페이팔 환전 +1%']],P.pp)}<div class="ds">결제 전에 <b>${c} 사용</b>을 선택했는지 확인하세요</div>`})()}`
  } else h += `<div class="dl"><span>가격${st.cur==='cny'?'':`<span class="useg">${[['y','¥'],['f',FX[st.cur][1]]].map(([k,t])=>`<button data-cu="${k}" aria-pressed="${CALC.u===k}" class="${CALC.u===k?'on':''}">${t}</button>`).join('')}</span>`}</span><span class="fi">${st.cur!=='cny'&&CALC.u==='f'?FX[st.cur][1]:'¥'}<input id="ca" aria-label="가격" inputmode="decimal" autocomplete="off" value="${esc(CALC.a)}"></span></div>
  <div class="dl"><span>청구된 원화</span><span class="fi"><input id="ck" aria-label="청구된 원화" inputmode="numeric" autocomplete="off" value="${esc(CALC.k)}">원</span></div>
  <div class="dl"><span>결제한 날</span><span class="fi"><input id="cd" aria-label="결제한 날" type="date" max="${TODAY()}" value="${esc(CALC.d)}" style="width:140px!important"></span></div>
  <div id="cr" aria-live="polite"></div>`;
  $('#sheet').innerHTML = h + `<div class="sb"><button class="p" id="pok" ${P?'':'disabled'}>${P?'완료':'금액과 날짜를 입력해 주세요'}</button></div>`;
  $('#sheet').onchange = e => {
    if (e.target.id === 'fixedFee') {
      P.fixed = e.target.checked;
      save();
      render();
      return
    }
    const key = e.target.dataset.field;
    if (!P || !key) return;
    P[key] = key === 'sv' && e.target.value !== 'f' ? +e.target.value : e.target.value;
    save();
    render();
    openPay('s');
    $('#fee-' + key).focus({
      preventScroll: true
    });
  };
  openS();
  $('#sheet').onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if ((P && b.id === 'pok') || b.classList.contains('shx')) return closeSheet();
    if (b.classList.contains('qm')) {
      b.setAttribute('aria-expanded', b.nextElementSibling.classList.toggle('on'));
      return
    }
    const d = b.dataset;
    if (d.pt) return openPay(d.pt);
    if (d.cu) {
      if (d.cu === CALC.u) return;
      const v = num(CALC.a),
        R = {
          twd: 4.61,
          hkd: 1.15,
          usd: .15
        } [st.cur];
      const next = CALC.other ?? (v > 0 ? String(d.cu === 'f' ? amt(v) : Math.round(v / R)) : '');
      CALC.other = CALC.a;
      CALC.a = next;
      CALC.u = d.cu;
      return openPay('c');
    }
    if (!P && (b.id === 'pok' || b.id === 'capply') && !$('#pok').disabled) {
      const both = b.id === 'capply';
      const fixed = hasFixed(rt);
      for (const k of both ? ['a', 'p'] : [rt]) Object.assign(st.pay[k], {
        kind: 'm',
        fee: CALC.p,
        fixed
      });
      save();
      render();
      closeSheet();
      toast(`${both?'두 결제수단':rt==='a'?'알리페이':'페이팔'}에 ${CALC.p}%${fixed?' + 건당 $0.5':''} 적용`);
      return;
    }
    if (!P) return;
    if (d.kind) P.kind = d.kind;
    else if (d.pp) P.pp = d.pp;
    else if (d.u) P.u = d.u === '1';
    else return;
    save();
    render();
    openPay()
  };
  const fi = $('#pfee');
  if (fi) {
    fi.oninput = () => {
      const v = parseFloat(fi.value.replace(',', '.')) || 0;
      P.fee = Math.min(20, Math.max(0, v));
      $('#ferr').textContent = v > 20 ? '최대 20%까지' : '';
      save();
      render();
    };
    fi.onfocus = () => fi.select();
    fi.onblur = () => {
      fi.value = P.fee || '';
      $('#ferr').textContent = ''
    }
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
    button.textContent = button.disabled ? (h === '계산 중…' ? h : '입력 내용을 확인해 주세요') : `${CALC.c==='cny'?'알리페이':'페이팔'}에 ${p}%${hasFixed(RT(CALC.c))?' + 건당 $0.5':''} 적용`;
  };
  const y = num(CALC.a),
    k0 = num(CALC.k),
    c = CALC.c;
  if (!(y > 0) || !(k0 > 0)) return show('가격과 원화를 넣어 주세요');
  if (!/^\d{4}-\d\d-\d\d$/.test(CALC.d)) return show('결제한 날을 넣어 주세요');
  const T = TODAY();
  if (CALC.d > T) return show('미래 날짜예요');
  const a = c === 'cny' || CALC.u === 'f' ? y : amt(y, c);
  if (!(a > 0 && Number.isFinite(a))) return show('결제 금액을 확인해 주세요');
  show('계산 중…');
  const d1 = new Date(Date.parse(CALC.d) + 864e5).toISOString().slice(0, 10),
    today = CALC.d === T;
  const o = usdMed(await Promise.all([CALC.d < T ? FZ(CALC.d) : null, d1 < T ? FZ(d1) : null, FR(CALC.d), today ? ER() : null, today ? FZ('latest') : null]), 0);
  const C = c.toUpperCase(),
    m = o && (C === 'USD' ? o.KRW : o[C] ? o.KRW / o[C] : 0);
  if (!m) return show('그날 환율을 못 가져왔어요');
  const fixed = hasFixed(RT(c)) ? o.KRW * .5 : 0;
  if (k0 <= fixed) return show('청구액이 건당 수수료보다 작거나 같아요. 금액을 확인해 주세요.');
  const ar = (k0 - fixed) / a;
  let x = ar / m;
  const a3 = c === 'cny' && y > 200 && !isU();
  if (a3) x /= 1.03;
  const pp = c !== 'cny' && c !== 'usd' && st.pay.p.pp === 'p';
  if (pp) x /= PPF;
  const raw = (x - 1) * 100,
    p = Math.abs(raw) < .15 ? 0 : +raw.toFixed(1);
  if (p < -3 || p > 20) return show(`시장 ${m.toFixed(2)} → 실제 ${ar.toFixed(2)} · 차이가 너무 커요. 금액·날짜·통화를 확인해 주세요`);
  const sym = c === 'cny' ? '¥' : FX[c][1],
    ex = a * m * (a3 ? 1.03 : 1) * (pp ? PPF : 1),
    df = Math.round(k0) - Math.round(ex + fixed);
  show(`<div class="cres">${c==='cny'?'':`<div><span>결제 금액</span><b>${sym}${a.toLocaleString(undefined,{minimumFractionDigits:FX[c][3],maximumFractionDigits:FX[c][3]})}</b></div>`}<div><span>그날 환율</span><b>${sym}1 = ${m.toFixed(2)}원</b></div><div><span>카드 수수료 제외${a3?' (알리페이 3% 포함)':''}${pp?' (페이팔 환전 1% 포함)':''}</span><b>${fmt(ex)}원</b></div>${fixed?`<div><span>건당 수수료 $0.5</span><b>${fmt(fixed)}원</b></div>`:''}<div><span>청구된 원화</span><b>${fmt(k0)}원</b></div><div><span>차이${fixed?' (정액 제외)':''}</span><b>${df===0?'':df>0?'+':'−'}${fmt(Math.abs(df))}원</b></div><div class="cfx"><span>카드 수수료</span><b>${Math.max(0,p)}%${fixed?' + $0.5':''}</b></div></div>${p<0?'<div class="ds">시장 환율보다 낮게 청구돼 0%로 계산해요</div>':''}<button class="applyBoth" id="capply">알리페이와 페이팔에 모두 적용</button>`, Math.max(0, p))
}
$('#rf').onclick = () => fetchRate(1);
$('#pay').onclick = () => openPay('s');

function goTab(g, push) {
  $('#returnList').hidden = true;
  if (filterOpen) toggleSearch(false);
  if (push && location.hash !== '#' + g) history.pushState(null, '', '#' + g);
  st.tab = g;
  save();
  render()
}

function syncHash() {
  const h = location.hash.slice(1) || st.tab;
  if (h && h !== st.tab) {
    if (filterOpen) toggleSearch(false);
    $('#returnList').hidden = true;
    st.tab = h;
    save();
    render()
  }
}
addEventListener('hashchange', syncHash);
addEventListener('popstate', syncHash);
$('#hlp').onclick = openHelp;
$('#jn').onclick = e => {
  const b = e.target.closest('[data-j]');
  if (!b) return;
  goTab(b.dataset.j, 1);
  b.scrollIntoView && $('#jn').querySelector('.on')?.scrollIntoView({
    inline: 'nearest',
    block: 'nearest'
  })
};
const setTheme = d => {
  document.documentElement.classList.toggle('dark', d);
  const tc = document.querySelector('meta[name=theme-color]');
  if (tc) tc.content = d ? '#16181c' : '#ffffff';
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
$('#cur').onclick = $('#quotes').onclick = e => {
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
    st.mode = m;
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
  const vg = e.target.closest('[data-vg]');
  if (vg) {
    VG = vg.dataset.vg;
    VQ = '';
    $('#vq').value = '';
    document.querySelectorAll('.vgs button').forEach(b => b.classList.toggle('on', b === vg));
    $('#vl').innerHTML = vlist();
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
    return render()
  }
  const b = e.target.closest('[data-e]');
  if (b) return openSheet(b.dataset.e);
  const r = e.target.closest('[data-x]');
  if (r) togPk(r)
};

$('#cartb').onclick = openCart;
$('#resetCart').onclick = clearCart;
$('#list').addEventListener('click', e => {
  const price = e.target.closest('[data-quote]');
  if (price) {
    e.stopPropagation();
    choosePrice(price.dataset.quote, price);
    return
  }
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
  if (active && !bar.hidden) {
    const target = active.getBoundingClientRect(),
      dock = bar.getBoundingClientRect();
    if (target.left < dock.right && target.right > dock.left && target.bottom > dock.top - 8)
      window.scrollBy(0, target.bottom - dock.top + 12);
  }
}, true);
$('#fab').onclick = () => $('#file').click();
$('#rdr2').onclick = () => setRadar(!RADAR);
$('#rdr2').classList.toggle('on', RADAR);
$('#rdr2').setAttribute('aria-pressed', RADAR);
$('#fab').classList.toggle('on', RADAR);
$('#file').onchange = e => {
  if (e.target.files.length) scan([...e.target.files]);
  e.target.value = ''
};
addEventListener('paste', e => {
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
    const res = await fetch('https://backend.yituliu.cn/item/v5/store/pack', AbortSignal.timeout ? {
      signal: AbortSignal.timeout(10000)
    } : {});
    if (!res.ok) throw 0;
    const j = await res.json();
    const n = Date.now();
    const A = (j.data || []).filter(p => p.start <= n && p.price > 0 && !['originium', 'originium2'].includes(p.saleType) && !/不计/.test(p.officialName)).map(p => {
      const it = {};
      [
        ['至纯源石', p.originium],
        ['合成玉', p.orundum],
        ['寻访凭证', p.gachaTicket],
        ['十连寻访凭证', p.tenGachaTicket]
      ].forEach(([k, v]) => {
        if (v) it[k] = v
      });
      (p.packContent || []).forEach(i => {
        const k = i.itemName.trim();
        it[k] = (it[k] || 0) + i.quantity
      });
      return [p.id, p.officialName, Math.round(p.price), p.saleType, p.end, it, p.start]
    });
    const L = A.filter(p => n <= p[4]);
    if (L.length) {
      BASEP = L;
      sv('yt', L);
      sv('ytt', n);
      PKSRC = ''
    } else throw 0
  } catch {
    const t = ld('ytt', 0);
    PKSRC = t ? `(패키지 정보를 못 받아 ${md(new Date(t))} 저장본 사용 중)` : '(패키지 정보를 못 받아 내장 데이터 사용 중)'
  }
  PKREADY = true;
  render()
}
render();
fetchRate();
fetchPacks();
