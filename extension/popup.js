const toggle=document.querySelector('#toggle'),count=document.querySelector('#count'),xp=document.querySelector('#xp');let enabled=false;
function paint(){toggle.textContent='사냥 모드 '+(enabled?'ON':'OFF');toggle.style.background=enabled?'#284a3a':'#a52e35'}
function stats(){chrome.runtime.sendMessage({type:'XMAS_READ_STATS'},r=>{if(chrome.runtime.lastError)return;const n=r?.totalBlocked;if(!Number.isSafeInteger(n))return;count.textContent=n.toLocaleString('ko-KR')+'개 차단';xp.textContent=(n*10).toLocaleString('ko-KR')+' XP'})}
chrome.storage.local.get({enabled:false},r=>{enabled=r.enabled;paint();stats()});
chrome.storage.onChanged.addListener(changes=>{if(changes.totalBlocked)stats()});
toggle.addEventListener('click',()=>{enabled=!enabled;chrome.storage.local.set({enabled},()=>{paint();setTimeout(stats,500)})});
