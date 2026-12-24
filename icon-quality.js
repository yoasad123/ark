/* Additive icon-quality pass. Only exact known scene/assistant/position controls; never replace art, skin media, or calculator data. */
(()=>{
'use strict';
const root=document.documentElement;
const map={
 'adjust-cancel.png':'vector-cancel.svg',
 'adjust-confirm.png':'vector-confirm.svg',
 'adjust-reset.png':'vector-reset.svg',
 'selected.png':'vector-selected.svg',
 'adjust.png':'vector-adjust.svg',
 'official-btn-back.png':'vector-back.svg',
 'lobby-scene-icon.png':'vector-scene.svg',
 'lobby-notice-icon.png':'vector-notice.svg'
};
const scope=['#arkSceneDialog','#characterDialog','#lobbyAdjustPanel','.mast .tools'];
const allowed='img.arkAssistantActionIcon,img.arkAssistantBackIcon,img.arkAssistantAdjustIcon,img.arkAssistantSelectedMark,#arkSceneCancel img,#arkSceneConfirm img,#lobbyAdjustReset img,#lobbyAdjustCancel img,#lobbyAdjustSave img,#arkSceneMenu img,#shopNoticeMenu img,#arkSceneFromCharacter img';
function swap(img){
 if(!img.matches(allowed))return;
 const src=img.getAttribute('src')||'',key=src.split('/').pop();
 let dest=map[key];if(!dest)return;
 if(key==='adjust-cancel.png'&&img.closest('#arkSceneCancel'))dest='vector-cancel-gray.svg';
 // Preserve semantic role/aria attributes, existing event listeners, and the exact box size.
 img.src='i/official-ui/'+dest;img.dataset.iconQuality='vector';
}
function update(node){
 if(node.nodeType!==1)return;
 if(node.matches('img'))swap(node);
 for(const i of node.querySelectorAll(allowed))swap(i);
}
for(const s of scope){
 const e=document.querySelector(s);if(!e)continue;update(e);
 new MutationObserver(rows=>{for(const row of rows)for(const node of row.addedNodes)update(node);}).observe(e,{childList:true,subtree:true});
}
const order=document.querySelector('#arkSceneOrder');if(order){
 const orient=()=>{order.dataset.vectorDirection=order.textContent.trim()==='⌄'?'down':'up'};orient();
 new MutationObserver(orient).observe(order,{childList:true,characterData:true,subtree:true});
}
// The footer is content-dependent. The picker must never hide its last row beneath a long scene caption.
const scene=document.querySelector('#arkSceneDialog'),foot=scene?.querySelector('.arkSceneFooter');
if(foot){new ResizeObserver(()=>{if(scene.open)scene.style.setProperty('--sc-footer-actual',`${Math.ceil(foot.getBoundingClientRect().height)}px`)}).observe(foot);}
})();
