const toggle = document.querySelector('#toggle');
const count = document.querySelector('#count');
const xp = document.querySelector('#xp');
const status = document.querySelector('#status');
const dashboard = document.querySelector('#dashboard');
let enabled = false;
function paint() {
  toggle.textContent = '사냥 모드 ' + (enabled ? 'ON' : 'OFF');
  toggle.setAttribute('aria-pressed', String(enabled));
}
function stats() {
  chrome.runtime.sendMessage({type:'XMAS_READ_STATS'}, record => {
    if (chrome.runtime.lastError || !Number.isSafeInteger(record?.totalBlocked)) return;
    const n = record.totalBlocked;
    const points = Number.isSafeInteger(record.point) ? record.point : record.textBlocked + record.imageBlocked * 5;
    count.textContent = `${n.toLocaleString('ko-KR')}개 차단 · 텍스트 ${record.textBlocked} / 이미지 ${record.imageBlocked}`;
    xp.textContent = `${points.toLocaleString('ko-KR')} 포인트`;
    if (record.serverConnected) status.textContent = `${record.nickname} · ${record.rank}위 · 서버 동기화 완료`;
  });
}
function updateDashboard() {
  chrome.storage.local.get('notebookUrl', ({notebookUrl}) => {
    if (typeof notebookUrl === 'string' && /^https?:\/\//.test(notebookUrl)) dashboard.href = notebookUrl;
  });
}
chrome.storage.local.get({enabled:false}, record => {enabled=record.enabled;paint();stats();updateDashboard()});
chrome.storage.onChanged.addListener(changes => {if(changes.totalBlocked)stats();if(changes.notebookUrl)updateDashboard()});
toggle.addEventListener('click', () => {
  enabled=!enabled;
  chrome.storage.local.set({enabled},()=>{paint();stats()});
});
document.querySelector('#connect').addEventListener('click', async () => {
  status.textContent = '연결 중…';
  try {
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    if (!tab?.id) throw new Error('no tab');
    const response = await chrome.tabs.sendMessage(tab.id, {type:'XMAS_CONNECT_NOTEBOOK'});
    if (!response?.ok) throw new Error('not notebook');
    status.textContent = '주민 수첩이 연결되었습니다.';
    updateDashboard();
  } catch {
    status.textContent = '주민 수첩 화면을 새로고침한 뒤 다시 연결해 주세요.';
  }
});
