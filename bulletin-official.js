(() => {
'use strict';
const dialog=document.querySelector('#bulletinDialog');
if (!dialog || dialog.querySelector('.officialBulletinRoot')) return;
const base=new URL('i/bulletin-official/',document.baseURI);
const cats=[{id:1,title:'이벤트 공지',icon:'event'}];
const byKey={'event-2027-01-05':'9109','pool-2027-01-05':'9109','pool-2026-12-31':'1053','event-2026-12-23':'4830','event-2026-12-16':'7574','pool-2026-12-16':'4832','pool-2026-12-17':'0499','pool-2026-12-10':'7573','pool-2026-12-24':'8201','pool-2027-01-01':'8202','skin-test23':'2926','skin-test18':'3345','skin-test14':'9117','skin-epoque62':'4831'};
// A banner can refer to a subsection of a composite official article. Match the
// unique official image and its immediate source-language heading, never a
// translated string, a guessed numeric scroll offset, or a future notice.
const bannerSections=Object.freeze({
 'pool-2026-12-24':Object.freeze({cid:'8201',image:'https://web.hycdn.cn/announce/images/20261218/ae6a160eb21ece4b12030fd256db4032.jpg',heading:'二、【跨年欢庆·中坚】限时寻访开启'}),
 'pool-2027-01-05':Object.freeze({cid:'9109',image:'https://web.hycdn.cn/announce/images/20261229/9e418be23a00a5443a61dcb96462e02c.jpg',heading:'二、【千端之丝，万终之结】限时寻访开启'})
});
const state={category:1,cid:null,view:'list',lists:new Map(),selected:new Map(),invoker:null,token:0,data:null,translations:null};
const E=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=String(text);return el;};
function btn(cls,label,fn){const b=E('button',cls,label);b.type='button';if(fn)b.addEventListener('click',fn);return b;}
const root=E('section','officialBulletinRoot');root.hidden=true;
const title=E('h2','obSr','공식 게임 공지');title.id='obDialogTitle';root.append(title);
const head=E('header','obHead'),tabs=E('nav','obTabs');
tabs.setAttribute('aria-label','공지 종류');
const tabButtons=new Map();
for(const c of cats){
 const b=btn('obTab',null,()=>switchCat(c.id,null,{mobileList:true}));
 b.dataset.category=c.id;b.setAttribute('aria-pressed','false');
 const icon=E('span','obIcon obIcon-'+c.icon);icon.setAttribute('aria-hidden','true');
 b.append(icon,E('span','obTabText',c.title));tabs.append(b);tabButtons.set(c.id,b);
}
head.append(tabs);
const closer=btn('obClose','×',()=>dialog.close());closer.setAttribute('aria-label','공지 닫기');head.append(closer);
root.append(head);
const workspace=E('div','obWorkspace'),left=E('nav','obLeft'),rail=E('div','obList'),right=E('section','obArticle');
left.setAttribute('aria-label','공지 목록');rail.tabIndex=0;rail.setAttribute('aria-label','공지 목록 스크롤 영역');
left.append(rail);
right.tabIndex=0;right.setAttribute('aria-label','선택한 공지 본문');
// Capture only after crossing the drag threshold so ordinary button/link clicks stay native.
function dragScroll(box){
 let start=null,suppressClick=false;
 box.addEventListener('pointerdown',e=>{
  suppressClick=false;
  if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary||box.scrollHeight<=box.clientHeight)return;
  const rect=box.getBoundingClientRect();
  if(e.clientX>=rect.left+box.clientLeft+box.clientWidth)return;
  start={id:e.pointerId,y:e.clientY,top:box.scrollTop};
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',end,true);
  window.addEventListener('pointercancel',end,true);
  window.addEventListener('blur',end);
 });
 function move(e){
  if(!start||e.pointerId!==start.id)return;
  if(!(e.buttons&1)){end(e);return;}
  const delta=start.y-e.clientY;
  if(!suppressClick){
   if(Math.abs(delta)<5)return;
   suppressClick=true;
   box.setPointerCapture(e.pointerId);
   box.classList.add('obDragging');
  }
  box.scrollTop=start.top+delta;
  e.preventDefault();
 }
 function end(e){
  if(!start||(e.pointerId!=null&&start.id!==e.pointerId))return;
  if(box.hasPointerCapture(start.id))box.releasePointerCapture(start.id);
  start=null;
  box.classList.remove('obDragging');
  window.removeEventListener('pointermove',move,true);
  window.removeEventListener('pointerup',end,true);
  window.removeEventListener('pointercancel',end,true);
  window.removeEventListener('blur',end);
 }
 box.addEventListener('dragstart',e=>{if(start)e.preventDefault()});
 box.addEventListener('click',e=>{
  if(suppressClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}
 },true);
 dialog.addEventListener('close',end);
}
dragScroll(rail);
dragScroll(right);
workspace.append(left,right);root.append(workspace);
const mobile=E('nav','obMobileNav');mobile.setAttribute('aria-label','모바일 공지 탐색');
const back=btn('obBack','‹ 목록',()=>{stopSectionJump();state.view='list';syncView();rail.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});});
const prev=btn('obPrev','‹ 이전',()=>step(-1)),next=btn('obNext','다음 ›',()=>step(1));
mobile.append(back,prev,next);root.append(mobile);dialog.append(root);
function syncView(){root.dataset.view=state.view;right.setAttribute('aria-hidden',String(isMobile()&&state.view==='list'));}
const isMobile=()=>matchMedia('(max-width: 720px), (max-height: 440px)').matches;
function officialURL(href){
 try {
  const u=new URL(href);
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  if(!['hypergryph.com','bilibili.com','hycdn.cn'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))return null;
  return u.href;
 } catch{return null;}
}
function makeLink(text,href){
 const u=officialURL(href);
 if(!u)return E('span',null,text);
 const a=E('a','obExplicitLink',text);a.href=u;a.target='_blank';a.rel='noopener noreferrer';
 a.title='누르면 공식 사이트가 새 창으로 열립니다';return a;
}
function appendText(el,text,flags={}){
 const n=flags.href?makeLink(text,flags.href):E(flags.bold?'strong':'span',null,text);
 if(flags.bold&&flags.href)n.style.fontWeight='700';
 if(flags.alert)n.classList.add('obAlert');
 el.append(n);
}
// Plain translation marker grammar only: **bold**, {R}red{/R}, {L}link{/L}, <BR>.
// Arbitrary tags are text nodes, never emitted as HTML.
function translationParagraph(el,block){
 const tokens=String(block.ko??'').split(/(\*\*|\{R\}|\{\/R\}|\{L\}|\{\/L\}|<BR>)/);
 let bold=false,red=false,link=null,links=Array.isArray(block.links)?block.links:[],n=0;
 for(const t of tokens){
  if(!t)continue;
  if(t==='**')bold=!bold;
  else if(t==='{R}')red=true;
  else if(t==='{\/R}')red=false;
  else if(t==='{L}')link=links[n++]||null;
  else if(t==='{\/L}')link=null;
  else if(t==='<BR>')el.append(E('br'));
  else appendText(el,t,{bold,alert:red,href:link});
 }
}
function sourceParagraph(el,block){
 el.lang='zh-CN';
 for(const t of block.tokens||[])appendText(el,t.text,t);
}
function stripMarkers(s){return String(s??'').replace(/\*\*|\{R\}|\{\/R\}|\{L\}|\{\/L\}/g,'').replace(/<BR>/g,'\n');}
function srcText(block){return (block.tokens||[]).map(t=>t.text).join('');}
function translationsFor(e){
 const tr=state.translations?.entries?.[e.cid];
 if(!tr||!Array.isArray(tr.blocks)||tr.blocks.length!==e.blocks.length)return null;
 // Never let translated markup alter image/order/link targets. Pair structurally.
 if(e.blocks.some((b,i)=>{
  const t=tr.blocks[i];
  if(!t||b.type!==t.type)return true;
  if(b.type==='image')return b.url!==t.url;
  if(typeof t.ko!=='string')return true;
  const u=(b.tokens||[]).filter(x=>x.href).map(x=>x.href);
  const v=Array.isArray(t.links)?t.links:[];
  return v.some(h=>!u.includes(h)) || (srcText(b).trim()!==''&&stripMarkers(t.ko).trim()==='');
 }))return null;
 return tr;
}
// One list entry per pickup. The opening poster and the advance article have separate official IDs.
const newYearPool=PICKUPS.find(p=>p.day==='2027-01-01');
const noticeStarts={
 '7574':EVENT_WINDOWS.find(e=>e.day==='2026-12-16').start,
 '4830':EVENT_WINDOWS.find(e=>e.day==='2026-12-23').start,
 '9109':EVENT_WINDOWS.find(e=>e.day==='2027-01-05').start,
 '8201':NEWYEAR_ANNOUNCEMENTS.find(e=>e.key==='newyear-kernel').start,
 '8202':newYearPool.start
};
function openedPool(now=Date.now()){
 return now>=newYearPool.start && now<newYearPool.end && !!readEntry('0498');
}
function activeCid(cid){return cid==='8202'&&openedPool()?'0498':cid;}
function liveTitle(e,text){
 if(e.cid==='9109'&&Date.now()>=EVENT_WINDOWS.find(v=>v.day==='2027-01-05').end)return '발로르사차의 재건\n교환소 운영 중';
 if(e.cid==='8202'||e.cid==='0498')return newYearPool.title+'\n'+(openedPool()?'진행 중':'개방 예정');
 if(Date.now()>=noticeStarts[e.cid]){
  if(e.cid==='8201')return '연말연시 기념\n이벤트·패키지 안내';
  if(e.cid==='4830')return '영롱한 소원\n이벤트·스킨 안내';
  return text.replace('개방 예정','진행 중');
 }
 return text;
}
function entryTitle(e){
 const t=state.translations?.entries?.[e.cid]?.title_ko;
 return liveTitle(e,t?.trim()?t.replace(/\\n/g,'\n'):e.title_cn);
}
function hasVerifiedKst(tr){return !!tr&&tr.kstVerified===true&&state.translations?.displayTimezoneVersion===1&&state.translations?.displayTimeZone==='Asia/Seoul';}
function entryHeader(e,tr){
 const ko=hasVerifiedKst(tr)?tr.header_ko_kst??tr.header_ko:tr?.header_ko;
 return liveTitle(e,ko?.trim()?ko:e.header_cn).replace('\n',' · ');
}
function getRows(){
 const now=Date.now();
 return (state.data?.entries||[]).filter(e=>e.category===state.category&&
  Date.parse(e.displayTime+'T00:00:00+08:00')<=now&&
  (!Number.isFinite(OFFICIAL_BULLETIN_ENDS[e.cid])||now<OFFICIAL_BULLETIN_ENDS[e.cid])&&
  !(e.cid==='8202'&&openedPool(now)));
}
function readEntry(cid){return state.data?.entries.find(e=>e.cid===cid);}
function imageFor(url,alt,lazy=true){
 const f=state.data?.images[url];
 const file=f?.file;
 if(!file||!/^images\/[0-9a-f-]+\.(?:jpg|jpeg|png|webp)$/i.test(file))return E('p','obError','이미지를 찾을 수 없습니다');
 const img=E('img','obImage');img.src=new URL(file,base).href;
 img.alt=alt||'';img.width=f.width;img.height=f.height;img.draggable=false;img.decoding='async';
 if(lazy){img.loading='lazy';if(Number.isFinite(f.width)&&f.width>0&&Number.isFinite(f.height)&&f.height>0)img.style.aspectRatio=`${f.width} / ${f.height}`;}
 img.addEventListener('error',()=>{
  const x=E('p','obError','이미지를 불러오지 못했습니다');
  if(img.dataset.obBlock!=null){
   x.dataset.obBlock=img.dataset.obBlock;
   if(Number.isFinite(f.width)&&f.width>0&&Number.isFinite(f.height)&&f.height>0){
    x.classList.add('obImage');x.style.aspectRatio=`${f.width} / ${f.height}`;
   }
  }
  img.replaceWith(x);
 });
 return img;
}
function poster(e){
 const wrap=E('div','obPoster');
 const img=imageFor(e.banner,entryTitle(e).replace(/\n/g,' '),false);
 // Site supports its own skin-shop listing, not game-specific actions.
 if(e.jump==='uniwebview://move?target=shop&param1=SKINSHOP'&&typeof window.goTab==='function'){
  const b=btn('obPosterAction',null,()=>{dialog.close();window.goTab('s',true);});
  b.setAttribute('aria-label','스킨 탭에서 보기');b.append(img);wrap.append(b);
 }else if(officialURL(e.jump)){
  const a=makeLink('',e.jump);a.className='obPosterAction';a.setAttribute('aria-label',entryTitle(e).replace(/\n/g,' ')+' 공식 페이지 열기 (새 창)');a.append(img);wrap.append(a);
 }else{
  if(e.jump)wrap.setAttribute('aria-label','게임 안에서만 이동할 수 있는 배너');
  wrap.append(img);
 }
 const tr=translationsFor(e),period=hasVerifiedKst(tr)&&tr.posterPeriodKst;
 // Preserve original stamped image and action. Provide exact Korean period in a
 // separate caption; never retouch original Chinese artwork/timestamps.
 if(period&&period.sourceImage===e.banner&&typeof period.label_ko==='string'){
  wrap.classList.add('obPosterTimed');
  const time=E('small','obPosterKst');
  time.append(E('strong',null,'한국 시간 (KST) · '+period.label_ko));
  wrap.append(time);
 }
 return wrap;
}
function relatedNotice(cid,label){
 const link=btn('obRelated',label+'　›',()=>{
  showEntry(activeCid(cid),{focus:true});
  rail.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 });
 link.dataset.related=cid;
 return link;
}
function paragraphArticle(e,combined=false){
 const t=translationsFor(e);
 const article=E('article','obArticleText');
 if(e.banner)article.append(imageFor(e.banner,'',false));
 let header=null;
 if(e.header_cn&&!combined){header=E('h3','obArticleHeader',entryHeader(e,t));article.append(header);}
 const kst=hasVerifiedKst(t);
 const note=E('small','obTimeNote',kst?'한국 시간 (KST · UTC+9)':t?'중국 시각 · UTC+8':'중국어 원문 · UTC+8');
 note.title=kst?'본문 시간은 한국 시간으로 바꿔 적었습니다. 날짜만 적힌 공지 작성일은 원문 그대로입니다.':t?'본문 시간은 모두 중국 시간입니다.':'아직 한국어 번역이 없어서 중국어 원문을 보여 줍니다.';
 if(header)header.append(note);else if(!combined)article.append(note);
 // The overview repeats the pickup article between these two official banners.
 const overview=e.cid==='8201'&&e.blocks[29]?.url===readEntry('8202')?.blocks[1]?.url&&
   e.blocks[39]?.url?.endsWith('/c9a6ae7e895e4e94ed3055f7074463d3.jpg');
 const poolLink=overview&&getRows().some(row=>row.cid===activeCid('8202'));
 if(overview){
  const nav=E('div','obOngoing');
  if(getRows().some(row=>row.cid==='5689'))nav.append(relatedNotice('5689','신년 커널 헤드헌팅'));
  if(openedPool())nav.append(relatedNotice('8202',newYearPool.title));
  if(nav.childElementCount)article.append(nav);
 }
 e.blocks.forEach((b,i)=>{
  if(combined&&i<=2)return; // The poster already contains the artwork and KST period.
  if(poolLink&&i>=29&&i<39){
   if(i===29){
    const link=relatedNotice('8202','3. '+newYearPool.title+' · '+(openedPool()?'진행 중':'개방 예정'));
    article.append(link);
   }
   return;
  }
  if(b.type==='image'){const image=imageFor(b.url,'공지 이미지');image.dataset.obBlock=String(i);article.append(image);return;}
  const p=E('p','obParagraph'+(b.align==='right'?' obRight':''));p.dataset.obBlock=String(i);
  if(t)translationParagraph(p,{...t.blocks[i],ko:(kst?t.blocks[i].ko_kst??t.blocks[i].ko:t.blocks[i].ko).replaceAll('셀레브레이션 한마음',newYearPool.title),links:t.blocks[i].links});
  else sourceParagraph(p,b);
  if(!p.textContent.trim()&&!p.querySelector('br'))p.classList.add('obSpacer');
  article.append(p);
 });
 return article;
}
function findBannerSection(entry,section){
 if(!section||entry?.cid!==section.cid||entry.displayType!==1)return null;
 const matches=entry.blocks.map((b,i)=>b.type==='image'&&b.url===section.image?i:-1).filter(i=>i>=0);
 if(matches.length!==1)return null;
 const index=matches[0],heading=entry.blocks[index+1];
 if(!heading||heading.type!=='paragraph'||srcText(heading).trim()!==section.heading)return null;
 return {image:index,heading:index+1};
}
let activeSectionJump=null;
function stopSectionJump(){
 const j=activeSectionJump;if(!j)return;
 activeSectionJump=null;
 cancelAnimationFrame(j.raf);clearTimeout(j.timer);j.observer?.disconnect();
 for(const ev of ['pointerdown','wheel','touchstart','keydown'])right.removeEventListener(ev,j.onUser,true);
 for(const ev of ['load','error'])right.removeEventListener(ev,j.schedule,true);
}
function jumpToBannerSection(entry,section){
 const block=findBannerSection(entry,section);if(!block)return;
 stopSectionJump();
 const article=right.querySelector('.obArticleText');if(!article)return;
 const token=state.token,j={raf:0,timer:0,observer:null,schedule:null,onUser:null};
 activeSectionJump=j;
 const alive=()=>activeSectionJump===j&&dialog.open&&!root.hidden&&state.token===token&&state.cid===entry.cid&&state.view==='detail';
 const anchor=(i)=>article.querySelector('[data-ob-block="'+i+'"]');
 function align(){
  j.raf=0;if(!alive()){if(activeSectionJump===j)stopSectionJump();return;}
  if(!right.clientHeight||!article.getClientRects().length)return;
  const image=anchor(block.image),heading=anchor(block.heading);if(!image||!heading)return;
  const pad=parseFloat(getComputedStyle(article).paddingTop)||0;
  // On compact landscape screens the image plus heading may not fit. The
  // exact heading itself is preferable to hiding the target section title.
  const iRect=image.getBoundingClientRect(),hRect=heading.getBoundingClientRect();
  const element=(hRect.bottom-iRect.top+pad<=right.clientHeight)?image:heading;
  const rect=element.getBoundingClientRect(),scroller=right.getBoundingClientRect();
  right.scrollTop=Math.max(0,right.scrollTop+rect.top-scroller.top-right.clientTop-pad);
  right.dataset.obAnchorBlock=element.dataset.obBlock;
  right.dataset.obAnchorSection=String(block.heading);
 }
 j.schedule=()=>{if(alive()&&!j.raf)j.raf=requestAnimationFrame(align);};
 // Let the user scroll freely as soon as they interact. No late snapback after
 // wheel, touch, pointer or keyboard interaction or a different article.
 j.onUser=()=>stopSectionJump();
 for(const ev of ['pointerdown','wheel','touchstart','keydown'])right.addEventListener(ev,j.onUser,{capture:true,passive:true});
 for(const ev of ['load','error'])right.addEventListener(ev,j.schedule,true);
 if(typeof ResizeObserver==='function'){
  j.observer=new ResizeObserver(j.schedule);j.observer.observe(article);j.observer.observe(right);
 }
 document.fonts?.ready?.then(j.schedule,()=>{});
 // A visible frame and reserved image dimensions are usually sufficient;
 // bounded follow-up handles delayed fonts/images without permanently pinning scroll.
 j.schedule();j.timer=setTimeout(()=>{if(activeSectionJump===j)stopSectionJump();},5000);
}
function showEntry(cid,{focus=false,reset=true}={}){
 stopSectionJump();
 delete right.dataset.obAnchorBlock;delete right.dataset.obAnchorSection;
 const e=readEntry(cid);
 if(!e||!getRows().some(row=>row.cid===cid))return;
 state.cid=cid;state.selected.set(state.category,cid);state.view='detail';
 for(const b of rail.querySelectorAll('[data-ob-cid]'))b.setAttribute('aria-pressed',String(b.dataset.obCid===cid));
 const details=cid==='0498'&&readEntry('8202');
 right.replaceChildren();
 right.dataset.kind=details?'combined':e.displayType===2?'poster':'article';
 right.append(e.displayType===2?poster(e):paragraphArticle(e));
 if(details){
  const article=paragraphArticle(details,true);
  const jump=btn('obReadDetails','대상 · 상세 규칙 ↓');
  jump.onclick=()=>{right.scrollTop+=article.getBoundingClientRect().top-right.getBoundingClientRect().top;};
  right.querySelector('.obPosterKst')?.append(jump);
  right.append(article);
 }
 const rows=getRows(),idx=rows.findIndex(r=>r.cid===cid);
 prev.disabled=idx<=0;next.disabled=idx>=rows.length-1;
 syncView();
 // On narrow screens the article was display:none while in list view.
 // Apply scroll reset only after syncView exposes the actual scroll owner.
 if(reset)right.scrollTop=0;
 if(focus&&isMobile())right.focus({preventScroll:true});
}
function buildList(){
 rail.replaceChildren();const rows=getRows();
 for(const e of rows){
  const label=entryTitle(e),date=e.displayTime.split('-');
  const b=btn('obItem',null,()=>showEntry(e.cid,{focus:true}));b.dataset.obCid=e.cid;b.setAttribute('aria-pressed',String(state.cid===e.cid));
  const d=E('span','obDate');d.append(E('strong','obDateDay',String(Number(date[2]))),E('small','obDateMonth',String(Number(date[1]))+'월'));
  const l=E('span','obItemTitle',label); const longest=Math.max(...label.split('\n').map(line=>[...line].length)); l.style.setProperty('--ob-label-scale',Math.min(1,11/Math.max(1,longest)));b.append(d,l);rail.append(b);
 }
 rail.scrollTop=state.lists.get(state.category)||0;
}
function switchCat(category,requested=null,{mobileList=false,explicitBanner=false,section=null}={}){
 stopSectionJump();delete right.dataset.obAnchorBlock;delete right.dataset.obAnchorSection;
 category=1;
 state.lists.set(state.category,rail.scrollTop);state.category=category;
 requested=activeCid(requested);
 const rows=getRows();const candidate=requested||activeCid(state.selected.get(category));
 const captured=rows.find(e=>e.cid===candidate);
 const missingBanner=explicitBanner&&(!requested||!rows.some(e=>e.cid===requested));
 const sel=missingBanner?null:captured||rows[0];
 for(const [key,b] of tabButtons)b.setAttribute('aria-pressed',String(category===key));
 state.cid=sel?.cid||null;buildList();
 if(sel){
  showEntry(sel.cid);state.view=mobileList&&isMobile()?'list':'detail';syncView();
  if(!mobileList)rail.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  if(!mobileList&&section)jumpToBannerSection(sel,section);
 }else{
  if(missingBanner){
   const notice='이 배너와 이어진 공지가 없습니다. 목록에서 다른 공지를 볼 수 있습니다.';
   right.dataset.kind='article';right.replaceChildren(E('p','obStatus',notice));right.scrollTop=0;
   if(isMobile()){rail.prepend(E('p','obStatus',notice));state.view='list';}else state.view='detail';
  }else{state.view='list';right.replaceChildren(E('p','obError','지금은 공지가 없습니다.'));}
  syncView();prev.disabled=next.disabled=true;
 }
}
function refreshTime(){
 if(!dialog.open||root.hidden||!state.data)return;
 const rows=getRows(),keys=rows.map(r=>r.cid).join(','),shown=[...rail.querySelectorAll('[data-ob-cid]')].map(b=>b.dataset.obCid).join(',');
 const changed=rows.some(e=>rail.querySelector('[data-ob-cid="'+e.cid+'"] .obItemTitle')?.textContent!==entryTitle(e));
 if(keys===shown&&!changed)return;
 if(state.cid==='8202'&&openedPool()){
  switchCat(state.category,'0498',{mobileList:state.view==='list'});return;
 }
 const selected=rows.find(e=>e.cid===state.cid),oldView=state.view;
 if(!selected){
  if(state.cid===null&&right.querySelector('.obStatus')){
   state.lists.set(state.category,rail.scrollTop);buildList();
   if(isMobile())rail.prepend(E('p','obStatus','이 배너와 이어진 공지가 없습니다. 목록에서 다른 공지를 볼 수 있습니다.'));
   return;
  }
  switchCat(state.category,null,{mobileList:oldView==='list'});return;
 }
 state.lists.set(state.category,rail.scrollTop);buildList();
 if(selected.displayType===1){
  const offset=right.scrollTop;
  showEntry(selected.cid,{reset:false});
  state.view=oldView;syncView();right.scrollTop=offset;
 }
 const idx=rows.indexOf(selected);prev.disabled=idx<=0;next.disabled=idx>=rows.length-1;
}
function step(offset){const rows=getRows(),idx=rows.findIndex(e=>e.cid===state.cid),entry=rows[idx+offset];if(entry){showEntry(entry.cid,{focus:true});rail.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});}}
const response=async filename=>{
 const r=await fetch(new URL(filename,base),{credentials:'same-origin',cache:'no-cache'});
 if(!r.ok)throw Error(String(r.status));return r.json();
};
let loading=null;
function ensureData(){
 if(loading)return loading; if(state.data)return Promise.resolve(state.data);
 return loading??=(async()=>{
  try{
   const d=await response('official-bulletin.json');
   if(d.schemaVersion!==1||!Array.isArray(d.entries)||!d.images)throw Error('공지 구조 오류');
   if(!d.entries.some(e=>e.category===1)||new Set(d.entries.map(e=>e.cid)).size!==d.entries.length)throw Error('공지 누락/중복 오류');
   if(d.entries.some(e=>![1,2].includes(e.displayType)||!Array.isArray(e.blocks)||(e.displayType===2&&!d.images[e.banner])))throw Error('공지 유형 오류');
   state.data=d;
   try{const tr=await response('translations-ko.json');if(tr.schemaVersion===1)state.translations=tr;}catch(_){}
   return state.data;
  }catch(e){state.data=null;throw e;}finally{loading=null;}
 })();
}
function resolveTarget(kind,invoker){
 const key=invoker?.dataset.slideKey||invoker?.dataset.bulletinItem;
 const explicit=byKey[key]||(/^\d{4}$/.test(kind)?kind:null);
 if(explicit)return {cid:explicit,category:1,mobileList:false,explicitBanner:!!invoker?.dataset.slideKey,section:bannerSections[key]||null};
 // A keyed lobby card must not fall back to a different current/next pickup.
 if(invoker?.dataset.slideKey)return {cid:null,category:1,mobileList:true,explicitBanner:true,section:null};
 if(kind==='pickup')return {cid:'1053',category:1,mobileList:false};
 if(kind==='skin')return {cid:'2926',category:1,mobileList:false};
 if(kind==='system')return {cid:null,category:1,mobileList:true};
 if(kind==='news')return {cid:null,category:1,mobileList:true};
 return {cid:null,category:1,mobileList:!invoker?.dataset.slideKey};
}
function toggle(on){
 root.hidden=!on;dialog.dataset.officialBulletin=String(on);
 dialog.setAttribute('aria-labelledby',on?'obDialogTitle':'bulletinTitle');
}
function open(kind='event',invoker=null){
 stopSectionJump();
 const selection=resolveTarget(kind,invoker),gallery=document.querySelector('#mobileScheduleDialog');
 state.invoker=gallery?.open?document.querySelector('#moreTools summary'):invoker||document.activeElement;
 if(gallery?.open)gallery.close();
 toggle(true);
 if(!dialog.open)dialog.showModal();
 const token=++state.token;
 rail.replaceChildren(E('p','obStatus','공식 공지 불러오는 중…'));
 right.replaceChildren();state.view='list';syncView();closer.focus({preventScroll:true});
 ensureData().then(()=>{
  if(token!==state.token||!dialog.open||root.hidden)return;
  if(kind==='notice'){
   state.selected.delete(selection.category);
   rail.scrollTop=0;
  }
  const direct=selection.cid&&readEntry(selection.cid);
  switchCat(direct?.category||selection.category,selection.cid,{mobileList:selection.mobileList,explicitBanner:selection.explicitBanner,section:selection.section});
 }).catch(()=>{
  if(token!==state.token||!dialog.open||root.hidden)return;
  const panel=E('div','obError','공지를 불러오지 못했습니다. 계산기는 그대로 쓸 수 있습니다.');
  panel.append(btn('obRetry','다시 시도',()=>open(kind,invoker)));rail.replaceChildren(panel);state.view='list';syncView();
 });
}
dialog.addEventListener('close',()=>{
 if(dialog.open||dialog.dataset.officialBulletin!=='true')return;
 state.token++;stopSectionJump();toggle(false);
 state.invoker?.focus?.({preventScroll:true});state.invoker=null;
});
matchMedia('(max-width: 720px), (max-height: 440px)').addEventListener('change',syncView);
window.openBulletin=open;
window.OfficialBulletin={open,refreshTime};
})();





