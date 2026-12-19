'use client';

// 화면 전환은 해시(#download, #resident)로 한다. 확장 프로그램 팝업이 `/#resident` 로 링크하므로 주소 형식을 바꾸지 않는다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Brand from './Brand';
import HomeView from './HomeView';
import DownloadView from './DownloadView';
import ResidentView, { type Connection } from './ResidentView';

type View = 'home' | 'download' | 'resident';

const NICKNAME_KEY = 'xmas-nickname';
const LEGACY_KEY = 'xmas-resident-v1';

function scrollBehavior(): ScrollBehavior {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
}

export default function LandingApp() {
  const [view, setView] = useState<View>('home');
  const viewRef = useRef<View | null>(null);

  // 토스트
  const [toast, setToast] = useState({ message: '', show: false });
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = useCallback((message: string) => {
    setToast({ message, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2300);
  }, []);

  const copyAddress = useCallback(async () => {
    const text = 'chrome://extensions';
    const message = 'Chrome 주소가 복사되었습니다.';
    try {
      await navigator.clipboard.writeText(text);
      notify(message);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed';
      field.style.left = '-10000px';
      document.body.append(field);
      field.select();
      try {
        notify(document.execCommand('copy') ? message : '주소를 직접 복사해 주세요.');
      } catch {
        notify('주소를 직접 복사해 주세요.');
      }
      field.remove();
    }
  }, [notify]);

  // 주민 이름과 이전 웹 체험 기록(브라우저 localStorage)
  const [nickname, setNickname] = useState('');
  const [legacyCount, setLegacyCount] = useState(0);
  useEffect(() => {
    try {
      let name = '';
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
      if (old && typeof old === 'object') {
        name = typeof old.nickname === 'string' ? old.nickname.slice(0, 18) : '';
        const n = Number(old.count);
        setLegacyCount(Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
      }
      setNickname(localStorage.getItem(NICKNAME_KEY) || name);
    } catch {}
  }, []);
  const saveNickname = useCallback(() => {
    const name = nickname.trim().slice(0, 18);
    setNickname(name);
    try {
      localStorage.setItem(NICKNAME_KEY, name);
    } catch {}
    notify('주민 이름을 저장했습니다.');
  }, [nickname, notify]);

  // 확장 프로그램 연결: bridge.js 와 window.postMessage 로 누적 차단 수만 주고받는다.
  const [connection, setConnection] = useState<Connection>({ status: 'checking', count: null });
  const requestId = useRef(0);
  const activeRequest = useRef(0);
  const connectionTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const retryTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const clearTimers = () => {
    clearTimeout(connectionTimer.current);
    clearTimeout(retryTimer.current);
  };

  const requestStats = useCallback(() => {
    clearTimers();
    activeRequest.current = ++requestId.current;
    setConnection((c) => ({ status: 'checking', count: c.status === 'connected' ? c.count : null }));
    const message = { type: 'XMAS_EXTENSION_STATS_REQUEST', requestId: activeRequest.current };
    window.postMessage(message, location.origin);
    retryTimer.current = setTimeout(() => window.postMessage(message, location.origin), 650);
    connectionTimer.current = setTimeout(() => setConnection({ status: 'disconnected', count: null }), 1600);
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window || e.origin !== location.origin) return;
      if (e.data?.type !== 'XMAS_EXTENSION_STATS' || e.data.requestId !== activeRequest.current) return;
      const n = e.data.totalBlocked;
      if (Number.isSafeInteger(n) && n >= 0 && n <= 100_000_000) {
        clearTimers();
        setConnection({ status: 'connected', count: Math.floor(n) });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // 해시 라우팅
  useEffect(() => {
    // 첫 실행은 effect 안(렌더 중)이라 flushSync 를 쓸 수 없다. 이후 hashchange 에서는
    // 숨겨져 있던 섹션으로 스크롤하기 전에 화면이 바뀌어 있어야 하므로 동기로 반영한다.
    const route = (sync: boolean) => {
      const requested = location.hash.slice(1);
      const v: View = requested === 'download' || requested === 'resident' ? requested : 'home';
      const changed = v !== viewRef.current;
      if (changed) {
        viewRef.current = v;
        if (sync) flushSync(() => setView(v));
        else setView(v);
        if (v === 'resident') requestStats();
        else clearTimers();
      }
      if (v === 'home' && (requested === 'product' || requested === 'faq')) {
        requestAnimationFrame(() => document.getElementById(requested)?.scrollIntoView({ behavior: scrollBehavior() }));
      } else if (changed || requested === 'home') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    const refreshIfResident = () => {
      if (viewRef.current === 'resident' && document.visibilityState === 'visible') requestStats();
    };
    const onHashChange = () => route(true);
    route(false);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('focus', refreshIfResident);
    document.addEventListener('visibilitychange', refreshIfResident);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('focus', refreshIfResident);
      document.removeEventListener('visibilitychange', refreshIfResident);
      clearTimers();
      clearTimeout(toastTimer.current);
    };
  }, [requestStats]);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Brand label="X-MAS 홈" />
          <nav id="home-nav" aria-label="메인 메뉴" hidden={view !== 'home'}>
            <a href="#product">제품 소개</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a id="back-home" className="back-link" href="#home" hidden={view === 'home'}>
            홈으로 돌아가기
          </a>
        </div>
      </header>
      <main>
        <HomeView hidden={view !== 'home'} />
        <DownloadView hidden={view !== 'download'} onCopy={copyAddress} />
        <ResidentView
          hidden={view !== 'resident'}
          connection={connection}
          onRefresh={requestStats}
          nickname={nickname}
          onNicknameChange={setNickname}
          onNicknameSave={saveNickname}
          legacyCount={legacyCount}
        />
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <Brand />
          <span>© 2026 X-MAS</span>
        </div>
      </footer>
      <div id="toast" role="status" className={`toast${toast.show ? ' show' : ''}`}>
        {toast.message}
      </div>
    </>
  );
}
