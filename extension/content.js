(()=>{
if(window.top!==window)return;
let enabled=false, count=0, observer, timer;
const words=/크리스마스|성탄절|커플\s*(?:광고|데이트|선물)|christmas|xmas/i;
const changed=new Map(), counted=new WeakSet();
let badge;
function feedback(el){
 if(!badge){badge=document.createElement('div');badge.setAttribute('data-solo-overlay','1');Object.assign(badge.style,{position:'fixed',zIndex:2147483647,right:'20px',bottom:'20px',padding:'12px 16px',borderRadius:'10px',background:'#14243a',color:'#fff',font:'bold 14px system-ui',boxShadow:'0 5px 24px #0008',pointerEvents:'none'});document.body.append(badge)}
 badge.textContent='❄ 크리스마스 콘텐츠 차단 · '+count+'개';badge.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'},{opacity:1},{opacity:0}],{duration:1500,fill:'forwards'});
}
function scan(){
 if(!enabled||!document.body||location.origin==='https://solo-hunter-kr.basicarmadillo8.chatgpt.site'||document.querySelector('[data-xmas-site]'))return;
 let newlyText=0,newlyImage=0;
 const candidates=document.querySelectorAll('article,[role="dialog"],[role="alertdialog"],[class*="banner" i],[class*="popup" i],[class*="advert" i],li,h2,h3,h4,a');
 for(const el of candidates){
  if(changed.has(el)||el.closest('[data-solo-overlay],[data-solo-hidden],header,nav,footer,form')||el.querySelector('input,textarea,select')||el.children.length>35)continue;
  const txt=(el.innerText||'').trim();if(txt.length<3||txt.length>1200||!words.test(txt))continue;
  if(!el.getClientRects().length)continue;
  const tag=el.tagName.toLowerCase(),isBlock=['article','li'].includes(tag)||el.getAttribute('role')?.endsWith('dialog')||/banner|popup|advert/i.test(el.className?.toString()||'');
  const target=isBlock?el:el.closest('article,li,[role="dialog"],[role="alertdialog"]')||el;
  if(target===document.body||changed.has(target)||target.closest('[data-solo-hidden]'))continue;
  if(target.querySelector('input,textarea,select'))continue;
  changed.set(target,{display:target.style.getPropertyValue('display'),priority:target.style.getPropertyPriority('display')});
  target.setAttribute('data-solo-hidden','1');target.style.setProperty('display','none','important');if(!counted.has(target)){counted.add(target);count++;if(target.querySelector('img,picture,video,canvas'))newlyImage++;else newlyText++;feedback(target);}
 }
 if(newlyText+newlyImage>0) chrome.runtime.sendMessage({type:'XMAS_ADD_BLOCKS',text:newlyText,image:newlyImage},()=>{void chrome.runtime.lastError});
}
function setEnabled(on){enabled=!!on;observer?.disconnect();clearTimeout(timer);if(enabled){scan();observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,250)});observer.observe(document.body,{childList:true,subtree:true,characterData:true})}else{for(const [el,old] of changed){el.removeAttribute('data-solo-hidden');if(old.display)el.style.setProperty('display',old.display,old.priority);else el.style.removeProperty('display')}changed.clear();badge?.remove();badge=null}}
chrome.storage.local.get({enabled:false},r=>setEnabled(r.enabled));
chrome.storage.onChanged.addListener(changes=>{if(changes.enabled)setEnabled(changes.enabled.newValue)});
chrome.runtime.onMessage.addListener((msg,sender,send)=>{if(msg.type==='count')send({count})});
})();
