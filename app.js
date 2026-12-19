const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const toast=$('#toast');let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300)}
async function copy(text,message){try{await navigator.clipboard.writeText(text);notify(message)}catch{const field=document.createElement('textarea');field.value=text;field.style.position='fixed';field.style.left='-10000px';document.body.append(field);field.select();try{if(document.execCommand('copy'))notify(message);else notify('주소를 직접 복사해 주세요.')}catch{notify('주소를 직접 복사해 주세요.')}field.remove()}}
$('#copy-address').addEventListener('click',()=>copy('chrome://extensions','Chrome 주소가 복사되었습니다.'));
const nf=new Intl.NumberFormat('ko-KR');
const ranks=[
{name:'눈덩이왕',hat:'gold-hat',icon:'✳',title:'솔로 마스터',base:184},
{name:'연애말고게임',hat:'blue-hat',icon:'◆',title:'솔로 마스터',base:147},
{name:'크리스마스OFF',hat:'red-hat',icon:'❄',title:'솔로 마스터',base:126},
{name:'집순이용사',hat:'green-hat',icon:'●',title:'솔로 전사',base:99},
{name:'그냥12월25일',hat:'blue-hat',icon:'✦',title:'솔로 전사',base:87},
{name:'산타출입금지',hat:'gold-hat',icon:'✧',title:'솔로 전사',base:72},
{name:'이불밖은위험해',hat:'red-hat',icon:'✳',title:'솔로 전사',base:65}
];
const resident=r=>'<div class="avatar '+r.hat+'" aria-hidden="true">'+r.icon+'</div>';
$('#home-top').innerHTML=ranks.slice(0,3).map((r,i)=>'<article class="top-resident"><span class="top-rank">'+(i+1)+'</span>'+resident(r)+'<b>'+r.name+'</b><strong>'+nf.format(r.base*10)+' XP</strong></article>').join('');
let period='today',state={nickname:'',legacyCount:0},connected=false,requestId=0,connectionTimer,retryTimer,statsRequest=0;
try{const old=JSON.parse(localStorage.getItem('xmas-resident-v1')||'null');if(old&&typeof old==='object'){state.nickname=typeof old.nickname==='string'?old.nickname.slice(0,18):'';state.legacyCount=Number.isFinite(Number(old.count))?Math.max(0,Math.floor(Number(old.count))):0}state.nickname=localStorage.getItem('xmas-nickname')||state.nickname}catch{}
$('#nickname').value=state.nickname;
if(state.legacyCount>0){$('#legacy-demo').hidden=false;$('#legacy-value').textContent=nf.format(state.legacyCount*10)+' XP · '+nf.format(state.legacyCount)+'개 차단'}
$('#nickname-form').addEventListener('submit',e=>{e.preventDefault();state.nickname=$('#nickname').value.trim().slice(0,18);$('#nickname').value=state.nickname;try{localStorage.setItem('xmas-nickname',state.nickname)}catch{}notify('주민 이름을 저장했습니다.')});
function leaderboard(){
 const scale=period==='today'?1:period==='week'?6:13,arr=ranks.map((r,i)=>({...r,blocks:r.base*scale+(period==='today'?0:(7-i)*2)}));
 $('#podium').innerHTML=[1,0,2].map(i=>{const r=arr[i];return '<article class="podium-card '+(i===0?'first':i===2?'third':'')+'"><span class="medal">'+['1위 · GOLD','2위 · SILVER','3위 · BRONZE'][i]+'</span>'+resident(r)+'<b>'+r.name+'</b><small>'+r.title+'</small><strong>'+nf.format(r.blocks*10)+' XP</strong></article>'}).join('');
 $('#rank-list').innerHTML=arr.map((r,i)=>'<div class="ledger-row"><span class="rank-num">'+(i+1)+'</span><span class="resident-info"><div class="mini-avatar" aria-hidden="true">'+r.icon+'</div><span><b>'+r.name+'</b><small>'+r.title+'</small></span></span><span>'+nf.format(r.blocks*10)+' XP</span><span>'+nf.format(r.blocks)+'개</span></div>').join('')
}
$$('[data-period]').forEach(btn=>btn.addEventListener('click',()=>{period=btn.dataset.period;$$('[data-period]').forEach(b=>{b.classList.toggle('selected',b===btn);b.setAttribute('aria-pressed',String(b===btn))});leaderboard()}));
leaderboard();
function showNotConnected(){
 connected=false;$('#connection-name').textContent='확장 프로그램 미연결';$('#connection-name').classList.remove('connected');$('#connection-info').textContent='설치 후 확장 프로그램을 불러오고 이 페이지를 새로고침하세요. 기존 베타 사용자는 최신 버전으로 업데이트해야 연결됩니다.';
 $('#my-xp').textContent='—';$('#my-blocks').textContent='—';$('#stats-time').textContent='기록 아직 없음';$('#resident-level').textContent='확장 프로그램 연결 필요';$('#not-installed').hidden=false;
}
function receiveStats(n){
 clearTimeout(connectionTimer);clearTimeout(retryTimer);connected=true;
 const count=Math.floor(n),xp=count*10,lv=Math.floor(xp/60)+1,name=['솔로 견습생','솔로 전사','솔로 마스터'][Math.min(2,lv-1)];
 $('#my-xp').textContent=nf.format(xp)+' XP';$('#my-blocks').textContent=nf.format(count)+'개';$('#stats-time').textContent='이 브라우저의 누적 기록';$('#resident-level').textContent='LV. '+lv+' '+name;
 $('#connection-name').textContent='확장 프로그램 연결됨';$('#connection-name').classList.add('connected');$('#connection-info').textContent='X-MAS 확장 프로그램에 저장된 실제 기록입니다. 통합 순위표와는 별도로 표시됩니다.';$('#not-installed').hidden=true;
}
window.addEventListener('message',e=>{if(e.source!==window||e.origin!==location.origin||e.data?.type!=='XMAS_EXTENSION_STATS'||e.data.requestId!==statsRequest)return;const n=e.data.totalBlocked;if(Number.isSafeInteger(n)&&n>=0&&n<=100000000)receiveStats(n)});
function requestStats(){
 clearTimeout(connectionTimer);clearTimeout(retryTimer);statsRequest=++requestId;$('#connection-name').textContent='확장 프로그램 연결 확인 중';$('#connection-name').classList.remove('connected');$('#connection-info').textContent='설치한 브라우저에서 X-MAS 기록을 확인합니다.';$('#not-installed').hidden=true;if(!connected){$('#my-xp').textContent='—';$('#my-blocks').textContent='—';$('#stats-time').textContent='연결 확인 중'}
 const message={type:'XMAS_EXTENSION_STATS_REQUEST',requestId:statsRequest};
 window.postMessage(message,location.origin);
 retryTimer=setTimeout(()=>window.postMessage(message,location.origin),650);
 connectionTimer=setTimeout(showNotConnected,1600);
}
$('#refresh-stats').addEventListener('click',requestStats);
let currentView='';
function route(){
 const requested=location.hash.slice(1),v=requested==='download'||requested==='resident'?requested:'home';
 const changed=v!==currentView;
 if(changed){currentView=v;['home','download','resident'].forEach(n=>$('#'+n+'-view').hidden=n!==v);$('#back-home').hidden=v==='home';$('#home-nav').hidden=v!=='home';if(v==='resident'){requestStats();}else{clearTimeout(connectionTimer);clearTimeout(retryTimer)}}
 if(v==='home'&&(requested==='product'||requested==='faq')){requestAnimationFrame(()=>$('#'+requested).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));}
 else if(changed||requested==='home'){window.scrollTo({top:0,behavior:'instant'});}
}
window.addEventListener('hashchange',route);route();
window.addEventListener('focus',()=>{if(currentView==='resident')requestStats()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&currentView==='resident')requestStats()});
