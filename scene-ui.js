(() => {
  'use strict';
  const CATALOG=window.ArkSceneCatalog;
  if(!Array.isArray(CATALOG)||CATALOG.length!==34||document.getElementById('arkSceneDialog')) return;
  const root=document.documentElement,$=id=>document.getElementById(id);
  const byId=new Map(CATALOG.map(s=>[s.id,s]));
  const KEY='arkLobbySceneV1',asset=p=>'i/official-scenes/'+p;
  let committed=null,draft=null,origin=null,showAssistant=false,descending=false,ready=false,renderSerial=0,lastCommittedForm='',lastPreviewForm='',applying=false;
  const read=()=>{try {const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&byId.has(v.id)?v.id:null;}catch{return null;}};
  committed=read();
  // Preserve the legacy scene the first time without coupling future panel theme choices.
  const baseKey='arkLobbySceneBaseV1';
  const baseline=(()=>{
    const fallback=root.classList.contains('dark')?'bg_rhodes_night':'bg_rhodes_day';
    try{
      const prior=localStorage.getItem(baseKey);
      if(prior==='bg_rhodes_day'||prior==='bg_rhodes_night')return prior;
      localStorage.setItem(baseKey,fallback);
    }catch{}
    return fallback;
  })();
  const chosen=()=>byId.get(committed||baseline)||CATALOG[0];
  function form(scene,date=new Date()){
    if(!scene.time||scene.forms.length<2) return scene.forms[0];
    // Public game data defines transition hours, not timezone; use the calculator's CN-server day.
    const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',hourCycle:'h23'}).format(date));
    const times=scene.time.slice().sort((a,b)=>a.startHour-b.startHour);
    const rule=times.filter(r=>r.startHour<=hour).at(-1)||times.at(-1);
    return scene.forms.find(f=>f.id===rule.id)||scene.forms[0];
  }
  function applyCommitted(){
    const scene=chosen(),f=form(scene);
    if(f.id!==lastCommittedForm||!root.style.getPropertyValue('--scene')){
      root.style.setProperty('--scene','url("'+asset(f.background)+'")');
      lastCommittedForm=f.id;
    }
    root.dataset.lobbyScene=scene.id;
  }
  applyCommitted();

  const dialog=document.createElement('dialog');
  dialog.id='arkSceneDialog';dialog.setAttribute('aria-label','로비 배경 선택');
  dialog.innerHTML=`
    <div class="arkSceneBackdrop">
      <div class="arkScenePicture">
        <img id="arkSceneBackground" alt="">
        <div id="arkScenePlayerLayer" aria-hidden="true"></div>
      </div>
      <div id="arkSceneAssistant" aria-hidden="true" hidden></div>
      <div id="arkSceneStatus" role="status" hidden></div>
    </div>
    <div class="arkSceneTop">
      <button type="button" id="arkSceneBack" aria-label="로비 배경 선택 뒤로가기"><span aria-hidden="true" class="arkSceneBackArrow"></span></button>
      <label class="arkSceneToggle"><input type="checkbox" id="arkSceneShowAssistant"><span>어시스턴트 보기</span></label>
    </div>
    <aside class="arkSceneAside" aria-label="로비 배경 목록">
      <button type="button" id="arkSceneSort" aria-label="정렬: 오래된 순"><span id="arkSceneSortLabel">오래된 순</span><span id="arkSceneOrder" aria-hidden="true">⌃</span></button>
      <div class="arkSceneList" id="arkSceneList" role="group" aria-label="로비 배경 선택 목록"></div>
    </aside>
    <footer class="arkSceneFooter">
      <div class="arkSceneCaption"><h2 id="arkSceneName"></h2><p id="arkSceneDescription"></p><small id="arkSceneLocale" hidden></small></div>
      <div class="arkSceneActions">
        <button type="button" id="arkSceneCancel"><img src="i/official-ui/adjust-cancel.png" alt="">취소</button>
        <button type="button" id="arkSceneConfirm" disabled><img src="i/official-ui/adjust-confirm.png" alt=""><span id="arkSceneConfirmLabel">확인</span></button>
      </div>
    </footer>`;
  document.body.append(dialog);
  const list=$('arkSceneList'),picture=$('arkSceneBackground'),caption=$('arkSceneName'),description=$('arkSceneDescription'),locale=$('arkSceneLocale'),status=$('arkSceneStatus'),confirm=$('arkSceneConfirm'),assistant=$('arkSceneAssistant'),playerLayer=$('arkScenePlayerLayer');
  const prefix='arkScene';
  let pickerButtons=new Map();
  function createList(){
    list.replaceChildren();pickerButtons=new Map();
    const rows=descending?CATALOG.slice().reverse():CATALOG;
    for(const scene of rows){
      const b=document.createElement('button');b.type='button';b.className='arkSceneCard';b.dataset.scene=scene.id;
      b.setAttribute('aria-pressed',String(scene.id===draft));b.setAttribute('aria-label',scene.name);
      const img=document.createElement('img');img.src=asset(scene.thumb);img.alt='';img.loading='lazy';img.decoding='async';img.width=341;img.height=114;
      const bar=document.createElement('span');bar.className='arkSceneMark';bar.setAttribute('aria-hidden','true');const tick=document.createElement('span');tick.textContent='✓';bar.append(tick);
      const text=document.createElement('span');text.className='arkSceneCardName';text.textContent=scene.name;
      b.append(img,bar,text);b.addEventListener('click',()=>select(scene.id));
      pickerButtons.set(scene.id,b);list.append(b);
    }
    $('arkSceneOrder').textContent=descending?'⌄':'⌃';
    const orderLabel=descending?'최신 순':'오래된 순';$('arkSceneSortLabel').textContent=orderLabel;$('arkSceneSort').setAttribute('aria-label','정렬: '+orderLabel);
  }
  const fallbackArts = Object.freeze({
    'amiya':'i/hd-static-amiya.webp','logos':'i/hd-static-logos.webp','ascalon':'i/hd-static-ascalon.webp','ascalon-new':'i/hd-static-ascalon-new.webp','skybox':'i/hd-static-skybox.webp','zuole':'i/hd-static-zuole.webp',
    'amiya-guard':'i/private-posters/adjust-amiya-guard.webp','amiya-guard-alt':'i/private-posters/adjust-amiya-guard-alt.webp','amiya-medic':'i/private-posters/adjust-amiya-medic.webp','moon':'i/private-posters/adjust-moon.webp','logos-new':'i/private-posters/adjust-logos-new.webp','rosmontis':'i/private-posters/adjust-rosmontis.webp'
  });
  function refreshAssistant(){
    playerLayer.hidden=showAssistant;assistant.hidden=!showAssistant;
    if(!showAssistant)return;
    const css=getComputedStyle(document.querySelector('main'),'::before');
    const wide=matchMedia('(min-width:1080px) and (min-height:451px),(min-width:900px) and (orientation:landscape) and (min-height:451px)').matches;
    assistant.removeAttribute('style');
    if(wide&&css.backgroundImage!=='none'&&css.width!=='auto'&&css.height!=='auto'){
      for (const prop of ['left','top','width','height','background-image','background-size','background-position','background-repeat','transform','transform-origin','filter','mask-image','mask-size','mask-position','mask-composite']){
        const value=css.getPropertyValue(prop);if(value)assistant.style.setProperty(prop,value);
      }
    }else{
      const art=fallbackArts[root.dataset.character]||fallbackArts.amiya;
      assistant.style.cssText='inset:0;width:100%;height:100%;background-image:url("'+art+'");background-size:contain;background-position:center bottom;background-repeat:no-repeat';
    }
  }
  function renderPlayer(scene){
    playerLayer.replaceChildren();
    for (const rec of scene.players||[]){
      const t=rec.transform;
      if(!t||!t.anchor||!t.size||!t.scale)continue;
      const image=document.createElement('img');image.alt='';image.src=asset(rec.file);image.decoding='async';
      // Anchored RectTransform found in game bundle. 2560×1440 reference matches
      // official holiday preview at 1920×1080; player is independent from the background.
      const u=(1280+t.anchor.x)/2560,v=(720-t.anchor.y)/1440;
      image.style.left=u*100+'%';image.style.top=v*100+'%';
      image.style.width=t.size.x*t.scale.x/2560*100+'%';image.style.height=t.size.y*t.scale.y/1440*100+'%';
      const pivot=t.pivot||{x:.5,y:.5};image.style.transform='translate('+(-pivot.x*100)+'%, '+(-(1-pivot.y)*100)+'%)';
      playerLayer.append(image);
    }
    playerLayer.hidden=showAssistant;
  }
  function confirmState(){
    const unchanged=committed!==null&&committed===draft;
    confirm.disabled=!ready||unchanged;
    $('arkSceneConfirmLabel').textContent=unchanged?'설정됨':'확인';
  }
  function render(force=false){
    if(!draft)return;const scene=byId.get(draft),f=form(scene);
    caption.textContent=scene.name;description.textContent=scene.desc;
    locale.hidden=!scene.provisional;locale.textContent=scene.provisional?'중국 서버':'';locale.setAttribute('aria-label',scene.provisional?'중국 서버 · 한국 미출시':'');
    renderPlayer(scene);refreshAssistant();
    for(const [id,b] of pickerButtons)b.setAttribute('aria-pressed',String(id===draft));
    if(!force&&lastPreviewForm===f.id&&ready){confirmState();return;}
    const serial=++renderSerial;lastPreviewForm=f.id;ready=false;confirmState();
    status.hidden=false;status.textContent='배경을 불러오는 중…';picture.classList.add('arkSceneLoading');
    picture.src=asset(f.background);
    picture.decode().then(()=>{
      if(serial!==renderSerial||!dialog.open)return;
      ready=true;picture.classList.remove('arkSceneLoading');status.hidden=true;confirmState();
    }).catch(()=>{
      if(serial!==renderSerial||!dialog.open)return;
      ready=false;status.hidden=false;status.textContent='배경을 불러올 수 없습니다.';confirmState();
    });
  }
  function select(id){
    if(!byId.has(id)||!dialog.open)return;
    draft=id;render();
  }
  function scrollSelection(){pickerButtons.get(draft)?.scrollIntoView({block:'nearest',inline:'nearest'});}
  let returnToCharacter=false;
  function open(invoker){
    if(dialog.open)return;
    origin=invoker;returnToCharacter=!!$('characterDialog')?.open;
    if(returnToCharacter)$('characterDialog').close();
    if($('moreTools'))$('moreTools').open=false;
    draft=chosen().id;showAssistant=false;ready=false;lastPreviewForm='';$('arkSceneShowAssistant').checked=false;
    createList();dialog.showModal();render(true);requestAnimationFrame(()=>{
      // Existing lobby motion is paused while scene dialog is open by app.js integration hook.
      if(typeof syncLobbyMotion==='function')syncLobbyMotion();
      scrollSelection();pickerButtons.get(draft)?.focus({preventScroll:true});
    });
  }
  function close(save){
    if(!dialog.open||applying)return;
    if(save){
      if(!ready||!byId.has(draft))return;
      applying=true;
      try{localStorage.setItem(KEY,JSON.stringify({id:draft}));committed=draft;applyCommitted();}
      catch{status.hidden=false;status.textContent='배경을 저장할 수 없습니다.';applying=false;return;}
      applying=false;
    }
    dialog.close(save?'confirm':'cancel');
  }
  $('arkSceneBack').onclick=() => close(false);
  $('arkSceneCancel').onclick=() => close(false);
  confirm.onclick=()=>close(true);
  $('arkSceneShowAssistant').onchange=e=>{showAssistant=e.target.checked;refreshAssistant();};
  $('arkSceneSort').onclick=()=>{descending=!descending;createList();scrollSelection();};
  dialog.addEventListener('cancel',e=>{e.preventDefault();close(false);});
  dialog.addEventListener('close',()=>{
    renderSerial++;draft=null;lastPreviewForm='';ready=false;picture.removeAttribute('src');picture.classList.remove('arkSceneLoading');
    playerLayer.replaceChildren();assistant.removeAttribute('style');assistant.hidden=true;status.hidden=true;
    if(returnToCharacter&&$('characterDialog')){
      // Avoid closing the scene back into the main page when entered from character configuration.
      $('characterMenu')?.click();
      requestAnimationFrame(()=>$('arkSceneFromCharacter')?.focus({preventScroll:true}));
    }else{
      const target=origin?.isConnected&&origin.getClientRects().length?origin:$('moreTools')?.querySelector('summary');
      target?.focus({preventScroll:true});
    }
    origin=null;returnToCharacter=false;
    if(typeof syncLobbyMotion==='function')syncLobbyMotion();
  });
  // Exact native game icons; only one main-toolbar action for each function.
  function decorateLobbyAction(b,asset,label){
    b.classList.add('arkLobbyActionIcon');b.type='button';b.title=label;
    b.setAttribute('aria-label',label);b.setAttribute('aria-haspopup','dialog');
    const im=document.createElement('img');im.src='i/official-ui/'+asset;im.alt='';im.draggable=false;
    b.replaceChildren(im);
  }
  if($('characterDialog')){
    const b=document.createElement('button');b.id='arkSceneFromCharacter';
    decorateLobbyAction(b,'lobby-scene-icon.png','로비 배경 선택');
    const h=$('characterDialog').querySelector('header');h?.insertBefore(b,h.querySelector('[data-close-dialog]'));b.onclick=()=>open(b);
  }
  const more=$('moreTools'),toolbar=more?.parentElement;
  if(toolbar){
    const b=document.createElement('button');b.id='arkSceneMenu';
    decorateLobbyAction(b,'lobby-scene-icon.png','로비 배경 선택');
    b.setAttribute('aria-controls','arkSceneDialog');toolbar.insertBefore(b,more);b.onclick=()=>open(b);
    // Reparent the same pre-existing notice trigger. Preserve its data-role and actual
    // bulletin implementation, and return keyboard focus to the new visible position.
    const notice=$('shopNoticeMenu');
    if(notice){
      decorateLobbyAction(notice,'lobby-notice-icon.png','상점 공지');
      notice.setAttribute('aria-controls','bulletinDialog');toolbar.insertBefore(notice,more);
      notice.onclick=e=>{e.stopPropagation();if(typeof dismissTools==='function')dismissTools();window.openBulletin('notice',notice);};
    }
  }
  function clockRefresh(){
    if(committed&&form(chosen()).id!==lastCommittedForm)applyCommitted();
    if(dialog.open&&draft&&form(byId.get(draft)).id!==lastPreviewForm)render();
  }
  window.addEventListener('resize',()=>{if(dialog.open)refreshAssistant();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)clockRefresh();});
  window.addEventListener('storage',e=>{if(e.key===KEY){committed=read();applyCommitted();}});
  setInterval(clockRefresh,60000);
})();