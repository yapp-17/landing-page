'use client'

import { useEffect, useReducer } from 'react'
import { Icon } from './PixelArt'

const targets = ['banner', 'result', 'popup'] as const
type Target = typeof targets[number]
type Phase = 'ready' | 'firing' | 'blocked'
type Mode = 'manual' | 'auto'
type DemoState = {
  mode: Mode
  round: number
  hits: number
  ads: Record<Target, Phase>
}
type DemoAction =
  | { type: 'mode'; mode: Mode }
  | { type: 'shoot'; target: Target; round: number }
  | { type: 'blocked'; target: Target; round: number }
  | { type: 'reset' }

const resetAds = (): Record<Target, Phase> => ({ banner: 'ready', result: 'ready', popup: 'ready' })
const initial: DemoState = { mode: 'manual', round: 0, hits: 0, ads: resetAds() }

function reducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'mode':
      return state.mode === action.mode ? state : { ...state, mode: action.mode, round: state.round + 1, ads: resetAds() }
    case 'reset':
      return { ...state, round: state.round + 1, hits: 0, ads: resetAds() }
    case 'shoot':
      if (action.round !== state.round || state.ads[action.target] !== 'ready') return state
      return { ...state, ads: { ...state.ads, [action.target]: 'firing' } }
    case 'blocked':
      if (action.round !== state.round || state.ads[action.target] !== 'firing') return state
      return { ...state, hits: state.hits + 1, ads: { ...state.ads, [action.target]: 'blocked' } }
  }
}

const names: Record<Target, string> = {
  banner: '크리스마스 쇼핑 특가 광고',
  result: '크리스마스 데이트 추천 검색 결과',
  popup: '크리스마스 선물 팝업 광고',
}

const gifs: Record<Target, string> = {
  banner: 'snowball-02-front-splat.gif',
  result: 'snowball-01-arc-splat.gif',
  popup: 'snowball-03-diagonal-splat.gif',
}

function Advertisement({ target, state, dispatch, children }: {
  target: Target
  state: DemoState
  dispatch: React.Dispatch<DemoAction>
  children: React.ReactNode
}) {
  const phase = state.ads[target]
  const round = state.round
  const clickable = phase === 'ready' && state.mode === 'manual'

  useEffect(() => {
    if (phase !== 'firing') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => dispatch({ type: 'blocked', target, round }), reduced ? 250 : 1900)
    return () => window.clearTimeout(timer)
  }, [phase, round, target, dispatch])

  if (phase === 'blocked') {
    if (target === 'popup') return null
    return <div className={`portal-blocked portal-blocked-${target}`}><span>✓ 콘텐츠 차단 완료</span><strong>+10 XP</strong></div>
  }

  return (
    <button
      type="button"
      className={`portal-target portal-target-${target} ${clickable ? 'portal-detected' : ''}`}
      data-phase={phase}
      onClick={() => {
        if (clickable) dispatch({ type: 'shoot', target, round })
      }}
      disabled={!clickable}
      aria-label={clickable ? `${names[target]} 차단하기` : names[target]}
    >
      <div className="portal-ad-art">{children}</div>
      {clickable && <span className="portal-detected-label"><span aria-hidden="true" /> 감지됨 · 클릭하여 차단</span>}
      {phase === 'firing' && <div className="portal-shot" aria-hidden="true">
        {/* One-shot GIFs are requested with a new round identifier to replay. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/assets/snowballs/${gifs[target]}?demo=${round}-${target}`} width={320} height={200} alt="" />
        <span className="portal-shot-label">+10 XP</span>
      </div>}
    </button>
  )
}

export default function PortalDemo() {
  const [state, dispatch] = useReducer(reducer, initial)
  const completed = targets.every(target => state.ads[target] === 'blocked')
  const firing = targets.some(target => state.ads[target] === 'firing')
  const next = targets.find(target => state.ads[target] === 'ready')

  useEffect(() => {
    if (state.mode !== 'auto' || firing || !next) return
    const timer = window.setTimeout(() => dispatch({ type: 'shoot', target: next, round: state.round }), 650)
    return () => window.clearTimeout(timer)
  }, [state.mode, state.round, firing, next])

  return <section className="portal-demo-section" aria-labelledby="portal-demo-title">
    <div className="portal-demo-heading">
      <div>
        <h2 id="portal-demo-title">설치 전에 체험해 보세요</h2>
        <p>수동·자동 모드를 선택하고 눈덩이 사냥을 직접 체험하세요.</p>
      </div>
      <span className="portal-demo-indicator"><span /> LIVE DEMO</span>
    </div>

    <div className="portal-demo">
      <div className="portal-control-bar">
        <div className="portal-mode-control">
          <span className="portal-control-label"><Icon name="snow" className="size-4" /> 사냥 모드</span>
          <div className="portal-mode-options" aria-label="체험 사냥 모드" role="group">
            <button type="button" aria-pressed={state.mode === 'manual'} onClick={() => dispatch({ type: 'mode', mode: 'manual' })}>수동 사냥</button>
            <button type="button" aria-pressed={state.mode === 'auto'} onClick={() => dispatch({ type: 'mode', mode: 'auto' })}>자동 사냥</button>
          </div>
        </div>
        <div className="portal-points-control">
          <div className="portal-score" aria-live="polite">
            <span>체험 포인트</span>
            <strong key={state.hits}>{(state.hits * 10).toLocaleString('ko-KR')} <small>XP</small></strong>
          </div>
          <button type="button" className="portal-reset" onClick={() => dispatch({ type: 'reset' })} aria-label="체험 다시 시작"><Icon name="refresh" className="size-4" /> 다시 시작</button>
        </div>
      </div>
      <p role="status" className="portal-mode-hint">
        <span className={completed ? 'portal-hint-done' : ''}>
          {completed ? '이번 화면의 콘텐츠를 모두 차단했어요!' : state.mode === 'manual' ? '빨간색으로 깜빡이는 콘텐츠를 클릭하세요.' : '크리스마스 콘텐츠를 자동으로 감지하고 차단합니다.'}
        </span>
        <span>{state.hits}개 차단</span>
      </p>
      <div className="portal-browser" aria-label="가상 포털 사이트">
        <div className="portal-chrome">
          <div className="portal-window-dots" aria-hidden="true"><i/><i/><i/></div>
          <div className="portal-address"><span aria-hidden="true">▣</span> today.example</div>
          <span className="portal-browser-demo">체험용</span>
        </div>
        <div className="portal-site">
          <div className="portal-masthead">
            <strong className="portal-brand">TODAY<span>.</span></strong>
            <div className="portal-searchbar" aria-label="예시 검색창"><span>오늘의 뉴스와 소식을 검색해 보세요</span><span aria-hidden="true"><Icon name="search" className="size-5" /></span></div>
          </div>
          <div className="portal-navigation" aria-hidden="true"><span>뉴스</span><span>날씨</span><span>쇼핑</span><span>라이프</span><span>스포츠</span><span>지도</span></div>
          <Advertisement target="banner" state={state} dispatch={dispatch}>
            <div className="portal-shopping-art">
              <div><span className="portal-ad-caption">광고 · WINTER MARKET</span><strong>크리스마스, 마음을 전하세요</strong><span>선물·케이크·홈파티 준비 특가</span></div>
              <div className="portal-promo"><span>시즌 한정</span><b>40<small>%</small></b><span>SALE</span></div>
            </div>
          </Advertisement>
          <div className="portal-feed-grid">
            <div className="portal-news-feed">
              <div className="portal-feed-heading"><h3>오늘의 소식</h3><span>최신 뉴스</span></div>
              <div className="portal-news-list">
                <div><span className="portal-news-category">생활</span><p>한파 대비, 겨울철 실내 적정 온도는?</p><small>라이프 · 10분 전</small></div>
                <div><span className="portal-news-category">문화</span><p>주말에 가볼 만한 전시와 공연 소식</p><small>문화 · 32분 전</small></div>
              </div>
              <Advertisement target="result" state={state} dispatch={dispatch}>
                <div className="portal-search-ad">
                  <span className="portal-search-ad-tag">추천 콘텐츠</span>
                  <strong>크리스마스 데이트 코스 BEST 5</strong>
                  <p>연인과 함께하는 특별한 연말 데이트 장소를 만나보세요.</p>
                </div>
              </Advertisement>
            </div>
            <aside className="portal-sidebar">
              <div className="portal-weather">
                <div><span>서울 날씨</span><strong>−2°C</strong><small>맑음 · 체감 −5°C</small></div><div className="portal-weather-symbol" aria-hidden="true">☀</div>
              </div>
              <Advertisement target="popup" state={state} dispatch={dispatch}>
                <div className="portal-popup-art">
                  <div className="portal-popup-top"><span>광고</span><span aria-hidden="true">×</span></div>
                  <p>지금만 특별한 혜택!</p>
                  <strong>크리스마스<br/>선물 특가</strong>
                  <span className="portal-popup-cta">혜택 보기 →</span>
                </div>
              </Advertisement>
            </aside>
          </div>
        </div>
      </div>
      <div className="portal-demo-footer"><span>시연용 포털 · 체험 XP는 주민 수첩에 반영되지 않아요.</span><span>모드를 바꾸면 새 광고가 나타나요.</span></div>
    </div>
  </section>
}
