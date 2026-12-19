// All counts remain local to the extension; no page content or browsing history is sent.
let queue=Promise.resolve();
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id)return false;
 if(msg?.type==='XMAS_ADD_BLOCKS'&&Number.isSafeInteger(msg.count)&&msg.count>0&&msg.count<=10000){
  queue=queue.catch(()=>{}).then(async()=>{const old=await chrome.storage.local.get({totalBlocked:0});const n=Number.isSafeInteger(old.totalBlocked)&&old.totalBlocked>=0?old.totalBlocked:0;const total=Math.min(100000000,n+msg.count);await chrome.storage.local.set({totalBlocked:total});reply({ok:true,totalBlocked:total})}).catch(()=>reply({ok:false}));return true
 }
 if(msg?.type==='XMAS_READ_STATS'){
  queue.catch(()=>{}).then(()=>chrome.storage.local.get({totalBlocked:0})).then(r=>reply({totalBlocked:Math.max(0,Math.min(100000000,Math.floor(Number(r.totalBlocked)||0)))})).catch(()=>reply({error:true}));return true
 }
 return false
});
