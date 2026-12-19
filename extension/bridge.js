// Exposes only a local numeric counter to the exact X-MAS site, never page contents.
const siteOrigin='https://solo-hunter-kr.basicarmadillo8.chatgpt.site';
if(location.origin===siteOrigin&&window.top===window){
 window.addEventListener('message',e=>{
  if(e.source!==window||e.origin!==siteOrigin||e.data?.type!=='XMAS_EXTENSION_STATS_REQUEST'||!Number.isSafeInteger(e.data.requestId))return;
  const requestId=e.data.requestId;
  chrome.runtime.sendMessage({type:'XMAS_READ_STATS'},r=>{
   if(chrome.runtime.lastError||!r||!Number.isSafeInteger(r.totalBlocked))return;
   window.postMessage({type:'XMAS_EXTENSION_STATS',requestId,totalBlocked:r.totalBlocked},siteOrigin)
  })
 })
}
