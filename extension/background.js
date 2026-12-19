// Personal browsing data stays in extension storage. Only numeric block totals,
// the extension UUID, and the chosen nickname are sent to the X-MAS server.
const API = 'https://yapp17-server.fly.dev';
const DEFAULTS = {
  totalBlocked: 0,
  textBlocked: 0,
  imageBlocked: 0,
  clientId: '',
  token: '',
  nickname: '',
  sentText: 0,
  sentImage: 0,
  pendingDelta: null,
};
let queue = Promise.resolve();

async function state() {
  const s = {...DEFAULTS, ...await chrome.storage.local.get(DEFAULTS)};
  // Older beta builds kept only one aggregate counter. Preserve it as text
  // blocks so an upgrade doesn't reset the resident's locally shown history.
  if (s.totalBlocked > 0 && s.textBlocked === 0 && s.imageBlocked === 0) {
    s.textBlocked = s.totalBlocked;
    await chrome.storage.local.set({textBlocked: s.textBlocked});
  }
  return s;
}

async function request(path, options = {}, token = '') {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `HTTP ${response.status}`);
  return body;
}

async function syncPending() {
  while (true) {
    let s = await state();
    if (!s.token) return;
    let pending = s.pendingDelta;
    if (!pending) {
      const text = Math.min(10000, Math.max(0, s.textBlocked - s.sentText));
      const image = Math.min(10000 - text, Math.max(0, s.imageBlocked - s.sentImage));
      if (text + image === 0) return;
      pending = {key: crypto.randomUUID(), text, image};
      await chrome.storage.local.set({pendingDelta: pending});
    }
    await request('/me/points', {
      method: 'POST',
      body: JSON.stringify({text: pending.text, image: pending.image, idempotency_key: pending.key}),
    }, s.token);
    s = await state();
    await chrome.storage.local.set({
      sentText: s.sentText + pending.text,
      sentImage: s.sentImage + pending.image,
      pendingDelta: null,
    });
  }
}

async function register(nickname) {
  const clean = String(nickname || '').trim();
  if (!clean) throw new Error('닉네임을 입력해 주세요.');
  let s = await state();
  const clientId = s.clientId || crypto.randomUUID();
  await chrome.storage.local.set({clientId, nickname: clean});
  const user = await request('/users/anonymous', {
    method: 'POST',
    body: JSON.stringify({client_id: clientId, nickname: clean}),
  });
  await chrome.storage.local.set({token: user.token, nickname: user.nickname});
  await syncPending();
  return user;
}

async function addBlocks(text, image) {
  const s = await state();
  const nextText = Math.min(100000000, s.textBlocked + text);
  const nextImage = Math.min(100000000, s.imageBlocked + image);
  await chrome.storage.local.set({
    textBlocked: nextText,
    imageBlocked: nextImage,
    totalBlocked: Math.min(100000000, nextText + nextImage),
  });
  await syncPending();
  return state();
}

async function readStats() {
  let s = await state();
  let me = null;
  if (s.token) {
    try {
      await syncPending();
      s = await state();
      me = await request('/me', {}, s.token);
    } catch {
      // Local counters remain available while the API is offline.
    }
  }
  return {
    totalBlocked: s.totalBlocked,
    textBlocked: s.textBlocked,
    imageBlocked: s.imageBlocked,
    nickname: me?.nickname || s.nickname,
    point: me?.point,
    rank: me?.rank,
    serverConnected: Boolean(me),
  };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return false;
  if (msg?.type === 'XMAS_ADD_BLOCKS') {
    const text = Number.isSafeInteger(msg.text) ? msg.text : Number.isSafeInteger(msg.count) ? msg.count : 0;
    const image = Number.isSafeInteger(msg.image) ? msg.image : 0;
    if (text < 0 || image < 0 || text + image < 1 || text + image > 10000) {
      reply({ok: false});
      return false;
    }
    queue = queue.catch(() => {}).then(() => addBlocks(text, image))
      .then(stats => reply({ok: true, ...stats})).catch(() => reply({ok: false}));
    return true;
  }
  if (msg?.type === 'XMAS_REGISTER_USER') {
    queue = queue.catch(() => {}).then(() => register(msg.nickname))
      .then(user => reply({ok: true, nickname: user.nickname, point: user.point, rank: user.rank}))
      .catch(error => reply({ok: false, error: error.message}));
    return true;
  }
  if (msg?.type === 'XMAS_READ_STATS') {
    queue = queue.catch(() => {}).then(readStats)
      .then(reply).catch(() => reply({error: true}));
    return true;
  }
  return false;
});
