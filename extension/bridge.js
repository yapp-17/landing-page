// Share only the local numeric counter with the old official site or a site
// that the user explicitly connects from the extension popup.
(() => {
  if (window.top !== window) return;
  const legacyOrigin = 'https://solo-hunter-kr.basicarmadillo8.chatgpt.site';
  const origin = location.origin;
  let lastRequestId = null;
  function isNotebook() {
    return Boolean(document.querySelector('[data-xmas-site] [data-xmas-notebook]'));
  }
  async function respond() {
    if (!Number.isSafeInteger(lastRequestId)) return;
    const requestId = lastRequestId;
    const { notebookOrigin } = await chrome.storage.local.get('notebookOrigin');
    if (origin !== legacyOrigin && (origin !== notebookOrigin || !isNotebook())) return;
    const record = await chrome.runtime.sendMessage({type: 'XMAS_READ_STATS'});
    if (Number.isSafeInteger(record?.totalBlocked)) {
      window.postMessage({type: 'XMAS_EXTENSION_STATS', requestId, totalBlocked: record.totalBlocked}, origin);
    }
  }
  window.addEventListener('message', e => {
    if (e.source !== window || e.origin !== origin ||
        e.data?.type !== 'XMAS_EXTENSION_STATS_REQUEST' ||
        !Number.isSafeInteger(e.data.requestId)) return;
    lastRequestId = e.data.requestId;
    respond().catch(() => {});
  });
  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (sender.id !== chrome.runtime.id || message?.type !== 'XMAS_CONNECT_NOTEBOOK') return false;
    if (!isNotebook()) { reply({ok:false}); return false; }
    chrome.storage.local.set({notebookOrigin: origin, notebookUrl: location.href.split('#')[0]+'#notebook'})
      .then(() => { reply({ok:true}); return respond(); })
      .catch(() => reply({ok:false}));
    return true;
  });
  chrome.storage.onChanged.addListener(changes => {
    if (changes.notebookOrigin || changes.totalBlocked) respond().catch(() => {});
  });
})();
