(()=>{
'use strict';
/* The existing app.js #th / setTheme() owns day/night and persisted `dark`.
   Theme selection is retired; migrate only a pre-existing legacy theme record to
   the current effective standard Rhodes tone. No scene/character/position changes. */
const root=document.documentElement,KEY='lobbyThemeV1',DAY='tm_rhodes_day',NIGHT='tm_rhodes_night';
function syncLegacyTheme(){
 const id=root.classList.contains('dark')?NIGHT:DAY;
 root.dataset.lobbyTheme=id;
 delete root.dataset.lobbyThemeForm;
 try{
  const raw=localStorage.getItem(KEY);
  if(raw===null)return;
  let prior=null;try{prior=JSON.parse(raw)}catch{}
  if(prior?.id!==id||prior?.mode!=='auto')localStorage.setItem(KEY,JSON.stringify({id,mode:'auto'}));
 }catch{}
}
syncLegacyTheme();
new MutationObserver(syncLegacyTheme).observe(root,{attributes:true,attributeFilter:['class']});
})();
