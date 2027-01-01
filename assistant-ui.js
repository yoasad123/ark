/* Assistant selection candidate. Load AFTER app.js, leaving existing lobby state/placement implementation intact. */
(() => {
  'use strict';
  const dialog=document.querySelector('#characterDialog');
  const menu=document.querySelector('#characterMenu');
  const grid=document.querySelector('#characterOptions');
  if(!dialog||!menu||!grid||dialog.dataset.assistantCandidate==='1')return;
  dialog.dataset.assistantCandidate='1';
  dialog.classList.add('arkAssistantUI');
  const $=s=>document.querySelector(s);
  const root=document.documentElement;
  const hdr=dialog.querySelector('header');
  const label=hdr.querySelector('h2');
  const back=hdr.querySelector('[data-close-dialog]');
  const adjust=hdr.querySelector('#lobbyAdjustOpen');
  const rows=()=>typeof orderedCharacters==='function'?orderedCharacters():[];
  const rowFor=key=>rows().find(r=>r[0]===key);
  const active=()=>rowFor(root.dataset.character)?root.dataset.character:'amiya';
  const FULL_ART=Object.freeze(Object.fromEntries(['amiya','logos','ascalon','moon','logos-new','ascalon-new','skybox','zuole','amiya-guard','amiya-guard-alt','amiya-medic','rosmontis'].map(key=>[key,
    ['amiya','logos','ascalon'].includes(key)?'i/official-shop/art-base-'+key+'.webp':'i/official-shop/art-'+key+'.webp'])));
  function fullArtwork(image,key){
    const path=FULL_ART[key];if(!path||image.getAttribute('src')===path)return;
    image.removeAttribute('style');image.decoding='async';image.src=path;
  }
  let draft=null;
  function el(tag,cls,id){
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(id)e.id=id;
    return e;
  }
  function img(src,cls,alt=''){
    const i=el('img',cls);
    if(src)i.src=src;i.alt=alt;i.draggable=false;
    return i;
  }
  function button(id,caption,icon,kind){
    const b=el('button','arkAssistantAction '+kind,id);
    b.type='button';
    b.append(img('i/official-ui/'+icon,'arkAssistantActionIcon'),document.createTextNode(caption));
    return b;
  }
  // Retain the header itself and all unrelated scene/theme hooks.
  label.textContent='어시스턴트 변경';
  back.replaceChildren(img('i/official-ui/official-btn-back.png','arkAssistantBackIcon'));
  back.setAttribute('aria-label','취소하고 돌아가기');
  back.title='뒤로';
  menu.textContent='어시스턴트';menu.setAttribute('aria-label','어시스턴트 변경');
  const body=el('section','arkAssistantBody');
  const preview=el('section','arkAssistantVisual','arkAssistantStage');
  preview.setAttribute('aria-label','어시스턴트 미리보기');
  const visual=el('div','arkAssistantArtworkLayer');
  const still=img('','arkAssistantArtwork','');still.removeAttribute('src');still.id='arkAssistantArtwork';
  visual.append(still);
  const identity=el('div','arkAssistantIdentity');
  const name=el('strong','arkAssistantName','arkAssistantName');
  const skin=el('span','arkAssistantSkin','arkAssistantSkin');
  identity.append(name,skin);
  preview.append(visual,identity);
  if(adjust){
    adjust.replaceChildren(img('i/official-ui/adjust.png','arkAssistantAdjustIcon'),el('span','arkAssistantAdjustText'));
    adjust.lastElementChild.textContent='';
    adjust.title='위치 조정';adjust.setAttribute('aria-label','위치 조정');
    hdr.append(adjust);
  }
  const side=el('section','arkAssistantSide');
  side.setAttribute('aria-label','어시스턴트 목록');
  grid.setAttribute('role','group');grid.setAttribute('aria-label','어시스턴트 선택');
  side.append(grid);body.append(preview,side);
  // Back already cancels a draft; the chosen card and its single name identify it.
  // Reserve a real top toolbar row instead of a duplicate thumbnail footer.
  const confirm=button('arkAssistantConfirm','확인','adjust-confirm.png','confirm');
  confirm.setAttribute('aria-label','어시스턴트 선택 확인');confirm.title='어시스턴트 선택 확인';
  hdr.append(confirm);dialog.insertBefore(body,hdr.nextSibling);
  function refresh(){
    if(!draft||!rowFor(draft))return;
    const row=rowFor(draft);
    name.textContent=row[1];skin.textContent=row[2];
    still.alt=row[1]+' '+row[2];fullArtwork(still,draft);
    for(const b of grid.querySelectorAll('[data-character-choice]')){
      b.setAttribute('aria-pressed',String(b.dataset.characterChoice===draft));
    }
    if(adjust){adjust.disabled=draft!==active();adjust.title=adjust.disabled?'어시스턴트를 먼저 확인하면 위치를 조정할 수 있습니다':'위치 조정';}
  }
  function renderGrid(){
    const fragment=document.createDocumentFragment();
    for(const [key,operator,outfit] of rows()){
      const cell=el('div','characterChoiceRow');
      const b=el('button','arkAssistantPortraitButton');
      b.type='button';b.dataset.characterChoice=key;
      b.setAttribute('aria-label',operator+' '+outfit);b.title=operator+' · '+outfit;
      b.setAttribute('aria-pressed',String(key===draft));
      const face=img('','arkAssistantPortrait');face.loading='lazy';b.append(face,img('i/official-ui/selected.png','arkAssistantSelectedMark'));fullArtwork(face,key);
      cell.append(b);fragment.append(cell);
    }
    grid.replaceChildren(fragment);refresh();
  }
  function begin(){
    draft=active();renderGrid();
    const selected=grid.querySelector('[aria-pressed=true]');
    selected?.focus({preventScroll:true});
    requestAnimationFrame(()=>selected?.scrollIntoView({block:'nearest',inline:'nearest'}));
  }
  const tools=$('#moreTools'),toolPanel=tools.querySelector('.toolPanel');
  const dock=$('#lobbyActions'), view=$('#lobbyView'), viewer=$('#lobbyViewDialog');
  const exitView=viewer.querySelector('button');
  const compactEntry=matchMedia('(max-width:899px),(max-width:1079px) and (orientation:portrait),(max-height:450px)');
  menu.title='어시스턴트 변경';
  menu.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 0 1 15.5-5L21 9m0-5v5h-5M21 13a9 9 0 0 1-15.5 5L3 15m0 5v-5h5"/></svg><span>어시스턴트</span>';
  // Compact layouts normally omit the lobby artwork. Show the full still there.
  function syncViewer(){
    if(viewer.open && compactEntry.matches){
      exitView.style.backgroundImage='url("'+FULL_ART[active()]+'")';
    }else exitView.style.removeProperty('background-image');
  }
  function placeEntry(){
    if(compactEntry.matches)toolPanel.prepend(menu,view);
    else dock.append(view,menu);
    syncViewer();
  }
  compactEntry.addEventListener('change',placeEntry);placeEntry();
  view.onclick=()=>{
    tools.open=false;
    viewer.showModal();
    syncViewer();
  };
  exitView.onclick=()=>viewer.close();
  viewer.addEventListener('close',()=>{
    syncViewer();
    (compactEntry.matches?tools.querySelector('summary'):view).focus({preventScroll:true});
  });
  document.addEventListener('assistantAvailability',syncViewer);
  new MutationObserver(syncViewer).observe(root,{attributes:true,attributeFilter:['data-character']});
  menu.onclick=()=>{if(dialog.open)return;if(tools)tools.open=false;draft=active();dialog.showModal();begin()};
  grid.onclick=e=>{
    const b=e.target.closest('[data-character-choice]');
    if(!b||!dialog.open||!rowFor(b.dataset.characterChoice))return;
    const next=b.dataset.characterChoice;if(next===draft)return;
    draft=next;refresh();
  };
  grid.addEventListener('keydown',e=>{
    const b=e.target.closest('[data-character-choice]');if(!b)return;
    const items=[...grid.querySelectorAll('[data-character-choice]')];
    const cols=Math.max(1,getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length);
    const n=items.indexOf(b),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
    if(delta===undefined)return;
    e.preventDefault();items[Math.max(0,Math.min(items.length-1,n+delta))]?.focus();
  });
  confirm.onclick=()=>{
    if(!draft||!rowFor(draft))return;
    const key=draft;
    // Same existing persistence key and shape; never change before explicit confirm.
    root.dataset.character=key;
    if(typeof sv==='function')sv('lobbyCharacter',key);
    else localStorage.setItem('lobbyCharacter',JSON.stringify(key));
    dialog.close();
  };
  dialog.addEventListener('close',()=>{if(dialog.open)return;draft=null;
    if(compactEntry.matches&&!$('#arkSceneDialog')?.open&&!root.classList.contains('lobby-adjusting'))tools?.querySelector('summary')?.focus({preventScroll:true});
  });
  new MutationObserver(()=>{if(dialog.open&&!draft)begin();}).observe(dialog,{attributes:true,attributeFilter:['open']});
  // Keep original editor internals and keys; only use the already documented official UI labels.
  const reset=$('#lobbyAdjustReset'), ac=$('#lobbyAdjustCancel'), ok=$('#lobbyAdjustSave');
  if(reset){reset.title='초기화';if(reset.lastChild.nodeType===Node.TEXT_NODE)reset.lastChild.textContent='초기화'}
  if(ac&&ac.lastChild.nodeType===Node.TEXT_NODE)ac.lastChild.textContent='취소';
  if(ok&&ok.lastChild.nodeType===Node.TEXT_NODE)ok.lastChild.textContent='확인';
  document.addEventListener('assistantAvailability',()=>{
    if(!dialog.open){grid.replaceChildren();return;}
    if(!rowFor(draft))draft=active();
    renderGrid();
  });
  // Optional external menu integration without changing existing handlers.
  window.ArkAssistantGallery={open:()=>menu.click(),close:()=>dialog.close(),get draft(){return draft}};
})();
