'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Avatar, Icon, Village } from './PixelArt'
import useVillageSound from './useVillageSound'
import VillageGuests from './VillageGuests'
import PortalDemo from './PortalDemo'
import { fetchRankings, type RankingItem } from './serverApi'

const shell = 'mx-auto w-full max-w-[1280px] px-5 sm:px-9 lg:px-14'
const pixel = 'font-pixel text-[12px] leading-loose'
const action = 'game-action inline-flex min-h-12 items-center justify-center gap-2.5 border px-5 text-[15px] font-bold transition-colors'
const primary = `${action} border-ice bg-ice text-night shadow-[3px_3px_0_#9c6c29] hover:bg-[#fff391]`
const secondary = `${action} border-[#77515e] bg-[#302129] text-snow hover:border-ice hover:text-ice`
const number = (n: number) => n.toLocaleString('ko-KR')
const names = ['눈송이사냥꾼', '산타는없다', '고요한12월', '겨울잠주민', '눈덩이수집가', '북쪽가로등', '차가운코코아', '새벽산책자']
const totals = [
  [2480, 1920, 1640, 1300, 1100, 960, 830, 710],
  [9820, 11250, 7450, 6800, 8400, 4890, 3610, 3340],
  [45250, 38640, 49520, 32110, 28430, 25120, 18980, 12670],
]
const periods = ['오늘', '이번 주', '전체']
const features = [
  { num:'01', icon:'snow', title:'눈덩이로 콘텐츠 사냥', bullets:[['','크리스마스 광고, 팝업, 검색 결과에 눈덩이를 던져보세요.'],['펑!',' 크리스마스 콘텐츠가 사라져요.']], tag:'BLOCKED', line:'크리스마스 특가 광고' },
  { num:'02', icon:'power', title:'자동·수동 사냥', bullets:[['자동 사냥:',' 콘텐츠를 알아서 차단해요.'],['수동 사냥:',' 원하는 콘텐츠에 직접 눈덩이를 던져요.']], tag:'AUTO / MANUAL', line:'사냥 모드 선택' },
  { num:'03', icon:'trophy', title:'사냥할수록 쌓이는 포인트', bullets:[['텍스트 +1 · 이미지 +5 포인트',''],['','모은 포인트는 주민 수첩에서 확인해요.']], tag:'+1 / +5 PT', line:'텍스트 · 이미지 차단' },
]
const faq = [
  ['왜 크리스마스를 차단하는 서비스를 만들었나요?', '모두가 크리스마스를 기다리는 것은 아니니까요. X-MAS는 크리스마스를 평범한 하루로 보내고 싶은 사람들을 위해 만들어졌습니다. 누구나 자신이 원하는 방식으로 인터넷을 즐길 수 있도록요.'],
  ['일반적인 광고 차단 프로그램과 무엇이 다른가요?', '기존 광고 차단 프로그램이 광고 자체를 제거한다면, X-MAS는 사용자가 보고 싶지 않은 주제의 콘텐츠를 선택적으로 차단합니다. 광고뿐 아니라 검색 결과와 일반 웹 콘텐츠도 차단 대상이 될 수 있습니다.'],
  ['콘텐츠를 차단하는 데 왜 눈덩이와 랭킹이 필요한가요?', '불편한 콘텐츠를 마주하는 순간을 게임처럼 즐길 수 있도록 설계했습니다. 크리스마스 콘텐츠에 눈덩이를 던지고, XP를 모으며, 마을의 다른 주민들과 경쟁하는 새로운 브라우징 경험을 제공합니다.'],
  ['크리스마스가 지나면 사용할 수 없는 서비스인가요?', '아닙니다. 크리스마스는 X-MAS의 첫 번째 테마입니다. 향후 커플 콘텐츠, 시험기간의 방해 요소, 영화 스포일러, 충동구매를 유발하는 콘텐츠 등 다양한 주제로 확장할 수 있습니다.'],
]
const ranks = (period: number) => totals[period].map((xp, id) => ({ id, name:names[id], xp, level: 1+Math.floor(totals[2][id]/2000), count:xp/10 })).sort((a,b) => b.xp-a.xp)
const medals = ['#ffe76a', '#e1dfe3', '#ff9e83']
const getRoute = () => {
  const hash = window.location.hash.slice(1)
  // Keep the existing extension and shared bookmarks working.
  return hash === 'resident' ? 'notebook' : hash === 'product' ? 'features' : hash
}
function stored(key: string, fallback = '') {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}
function store(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* local storage may be unavailable */ }
}

function Brand() {
  return <a href="#" aria-label="X-MAS 홈" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-snow">
    <Icon name="snow" className="size-6 text-berry" /><span className="font-pixel text-[17px] sm:text-[20px]">X-MAS</span>
  </a>
}

const flakes = Array.from({ length: 37 }, (_,i) => ({ x:(i*37+i*i*3)%100, delay:-(i*7.7)%29, time:16+(i*11)%17, size:i%8===0?4:i%3===0?2:3 }))
function Snow({ active }: {active:boolean}) {
  return active && <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
    {flakes.map((s,i) => <i key={i} className="absolute top-0 bg-[#fff9f4] opacity-55" style={{left:`${s.x}%`,width:s.size,height:s.size,animation:`snowfall ${s.time}s ${s.delay}s linear infinite`}} />)}
  </div>
}

function ErrorCode() {
  return <svg viewBox="0 0 152 52" aria-hidden="true" className="intro-code mx-auto" shapeRendering="crispEdges">
    <defs>
      <linearGradient id="frost" x2="0" y2="1">
        <stop stopColor="#fffaf8"/><stop offset=".48" stopColor="#fff4ae"/>
        <stop offset=".48" stopColor="#ffe76a"/><stop offset="1" stopColor="#ffc846"/>
      </linearGradient>
      <path id="four" fillRule="evenodd" d="M20 2H36V28H42V38H36V46H24V38H2V24H6V18H10V14H14V8H20ZM24 14H22V18H18V22H14V28H24Z"/>
      <g id="digits">
        <use href="#four" x="5"/><use href="#four" x="103"/>
        <path fillRule="evenodd" d="M61 2H91V6H97V12H101V36H97V42H91V46H61V42H55V36H51V12H55V6H61ZM65 10V14H61V34H65V38H87V34H91V14H87V10Z"/>
      </g>
      <pattern id="scan" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height=".2" fill="#23121a" opacity=".14"/></pattern>
    </defs>
    <use href="#digits" y="4" fill="#69402a"/>
    <use href="#digits" y="2" fill="#c68331"/>
    <use href="#digits" fill="url(#frost)"/>
    <use href="#digits" fill="url(#scan)"/>
    <path fill="#ff5267" d="M66 14H72V18H75V21H77V18H80V14H86V20H82V23H80V25H82V28H86V34H80V30H77V27H75V30H72V34H66V28H70V25H72V23H70V20H66Z"/>
    <use className="code-slice" href="#digits" fill="#ff5267"/>
    <use className="code-slice echo" href="#digits" fill="#fff17a"/>
  </svg>
}

function Intro({ finish, snow }: {finish:()=>void; snow:boolean}) {
  const skip = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    skip.current?.focus({preventScroll:true})
    const timer = window.setTimeout(finish, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1000 : 2650)
    return () => window.clearTimeout(timer)
  }, [finish])
  return <div role="dialog" aria-modal="true" aria-labelledby="intro-title" className="intro fixed inset-0 z-50 overflow-y-auto bg-night text-center" onKeyDown={e => { if (e.key === 'Escape') finish(); if (e.key === 'Tab') {e.preventDefault(); skip.current?.focus()} }}>
    <div className="relative grid min-h-full place-items-center">
      <div className="absolute inset-0 opacity-60"><Village /></div>
      <div className="intro-sky absolute inset-0" />
      <Snow active={snow}/>
      <div className="pointer-events-none absolute inset-[4vmin] text-ice/60" aria-hidden="true">
        {['top-0 left-0 border-t-2 border-l-2','top-0 right-0 border-t-2 border-r-2','bottom-0 left-0 border-b-2 border-l-2','bottom-0 right-0 border-b-2 border-r-2'].map(c=><i key={c} className={`absolute size-4 sm:size-6 ${c}`}/>)}
      </div>
      <div className="relative z-50 py-10">
        <ErrorCode />
        <h1 id="intro-title" className="mt-5 font-pixel text-[clamp(12px,3.9vw,30px)] leading-relaxed tracking-[.035em]"><span className="sr-only">404 </span>CHRISTMAS <span className="text-[#ff5267]">NOT FOUND</span></h1>
        <p className="mt-3 text-[clamp(14px,3.8vw,19px)] font-medium text-[#f4e6e8]">이 마을에서 크리스마스를 찾을 수 없습니다.</p>
        <div className="mx-auto mt-[clamp(32px,7vh,72px)] w-[min(70vw,340px)]">
          <p className="mb-3 text-sm font-semibold text-ice">X-MAS 마을로 이동 중...</p>
          <div className="border border-ice/60 bg-night p-1"><div className="intro-load h-2.5 bg-mint" /></div>
        </div>
        <button ref={skip} onClick={finish} className="mt-6 inline-flex min-h-11 items-center gap-3 border border-[#75515c] bg-night/90 px-5 text-sm font-bold text-snow hover:border-ice hover:text-ice">바로 입장하기 <Icon name="arrow" className="size-4 text-ice" /></button>
      </div>
    </div>
  </div>
}

function Today() {
  return <section aria-labelledby="today" className={`${shell} relative -mt-6 sm:-mt-8`}>
    <div className="border border-stroke bg-[#21181e] px-4 py-4 shadow-[0_12px_40px_#11090e66] sm:px-6 sm:py-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
        <h2 id="today" className="flex items-center gap-2.5 text-[17px] font-extrabold"><Icon name="trophy" className="size-5 text-[#ffe76a]" /> 오늘의 TOP 3 <span className="ml-0.5 border border-stroke px-1.5 py-0.5 text-xs font-medium text-muted">시연</span></h2>
        <a href="#notebook" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-ice hover:underline">전체 랭킹 <Icon name="arrow" className="size-4" /></a>
      </div>
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {ranks(0).slice(0,3).map((r,i) => <div key={r.id} className={`flex min-h-[72px] items-center gap-2.5 border px-3 lg:gap-3.5 lg:px-4 ${i===0?'border-[#8b6738] bg-[#33252a]':'border-stroke bg-[#2a1f26]'}`}>
          <span className={`${pixel} shrink-0`} style={{color:medals[i]}}>0{i+1}</span>
          <div className="grid size-10 shrink-0 place-items-center border border-[#5b414c] bg-[#35232e]"><Avatar type={r.id} className="size-9" /></div>
          <span className="min-w-0 flex-1 break-keep text-sm font-bold">{r.name}</span>
          <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-mint"><span className="font-mono tabular-nums">{number(r.xp)}</span> <span className="text-xs">XP</span></span>
        </div>)}
      </div>
    </div>
  </section>
}

const snowballGifs = ['snowball-02-front-splat.gif','snowball-01-arc-splat.gif','snowball-03-diagonal-splat.gif']

function SnowballDemo() {
  const stage = useRef<HTMLDivElement>(null)
  const [run,setRun] = useState(0)
  useEffect(() => {
    if (!stage.current) return
    if (!window.IntersectionObserver) { setRun(1); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setRun(n=>n||1); observer.disconnect() }
    }, {threshold:.25})
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={stage} className="snow-hunt-demo">
    <div key={run} className={`snow-hunt-stage ${run?'is-fired':''}`} aria-label="크리스마스 광고에 눈덩이를 던져 차단하는 시연">
      <div className="snow-hunt-ad" aria-hidden="true">
        <span className="text-[10px] font-black tracking-widest text-[#ffe76a]">CHRISTMAS SALE</span>
        <strong>크리스마스 특가 광고</strong>
        <span className="snow-hunt-ad-offer">50% OFF</span>
      </div>
      {run>0 && <>
        {/* GIFs are one-shot animations; a fresh URL replays the shot. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="snow-hunt-gif" src={`/assets/snowballs/${snowballGifs[(run-1)%snowballGifs.length]}?shot=${run}`} alt="" width={320} height={200} />
        <div className="snow-hunt-stamp" aria-hidden="true"><span>BLOCKED</span><b>+10 XP</b></div>
      </>}
    </div>
    <button type="button" onClick={()=>setRun(n=>n+1)} className="snow-hunt-replay"><Icon name="snow" className="size-4" /> 눈덩이 {run?'다시 던지기':'던지기'} <Icon name="refresh" className="ml-auto size-4" /></button>
  </div>
}

function BrowserDemo({ item, feature = false }: {item: typeof features[number]; feature?: boolean}) {
  return <div data-demo={item.num} className="overflow-hidden border border-stroke bg-[#1d151b]">
    <div className="flex h-8 items-center gap-1.5 border-b border-stroke bg-[#2e2029] px-3" aria-hidden="true">{['#ff6676','#f4c756','#d5bec4'].map(c => <span key={c} className="size-1.5" style={{backgroundColor:c}} />)}<span className="ml-2 h-2 w-20 bg-[#49353e]" /></div>
    {feature && item.num==='01' ? <SnowballDemo /> : <div className={`px-3 py-4 ${feature?'feature-demo-body':''}`}>
      <div className="mb-2 h-1.5 w-1/3 bg-[#49343d]" aria-hidden="true" />
      {item.num==='02' ? <div className="grid grid-cols-2 gap-2 text-center text-sm font-bold">
        <div className="border border-[#b28d45] bg-[#ffe76a] px-2 py-2 text-[#291821]">자동 사냥 <span className="block font-mono text-xs">AUTO</span></div>
        <div className="border border-[#70505d] bg-[#302129] px-2 py-2 text-[#f4e6e8]">수동 사냥 <span className="block font-mono text-xs text-[#d1b4bf]">MANUAL</span></div>
      </div> : <div className="demo-line relative flex min-h-12 flex-wrap items-center justify-between gap-1 border border-dashed border-[#70505d] px-2 py-2 text-sm text-muted">
        <span>{item.line}</span>
        {item.num==='01' && <i aria-hidden="true" className="snowball" />}
        <span className={`font-mono text-xs font-bold ${item.num==='03'?'text-mint':'text-[#ff8b9a]'}`}>{item.tag}</span>
      </div>}
    </div>}
  </div>
}

function Landing({hover}: {hover:()=>void}) {
  return <>
    <section aria-labelledby="hero" className="relative isolate overflow-hidden bg-night">
      <div className="hero-village absolute inset-0 -z-10"><Village panoramic /></div>
      <VillageGuests />
      <div className={`${shell} hero-copy flex flex-col items-center justify-center text-center`}>
        <div className="mb-4 inline-flex max-w-full items-center gap-2 text-berry"><span aria-hidden="true" className="size-1.5 shrink-0 bg-berry shadow-[0_0_6px_#ff5267] " /><span className="font-pixel text-[10px] leading-relaxed sm:text-xs">404 CHRISTMAS NOT FOUND</span></div>
        <h1 id="hero" className="text-[clamp(1.6rem,8.35vw,5rem)] leading-[1.07] font-black tracking-[-.065em]">우리 마을에는<br/><span className="hero-red"><span className="christmas-word">크리스마스</span>가 없습니다.</span></h1>
        <p className="hero-description mt-5 text-[18px] leading-[1.55] font-semibold text-snow sm:text-[23px]">크리스마스 콘텐츠를 차단하고,<br/>평범한 12월 25일을 되찾으세요.</p>
        <div className="village-actions">
          <a href="#download" className="pixel-key" onMouseEnter={hover}>
            <span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="key-sprite size-7" fill="currentColor" shapeRendering="crispEdges">
                <path d="M10 1H14V10H19V12H17V14H15V16H13V18H11V16H9V14H7V12H5V10H10Z"/>
                <path d="M2 15H5V20H19V15H22V23H2Z"/>
              </svg>
              새로 다운로드하기
              <i aria-hidden="true" />
            </span>
          </a>
          <a href="#notebook" className="pixel-key resident-key" onMouseEnter={hover}>
            <span><Avatar className="key-sprite -mx-1 size-9" />이미 설치한 주민<i aria-hidden="true" /></span>
          </a>
        </div>
      </div>
    </section>
    <Today />
    <section id="features" className="feature-section mt-16 sm:mt-20" aria-labelledby="features-title">
      <div className={`${shell} py-14 sm:py-20`}>
        <div className="text-center">
          <p className="text-[16px] font-extrabold tracking-wide text-ice">제품 소개</p>
          <h2 id="features-title" className="mt-3 text-[34px] leading-[1.18] font-black tracking-[-.045em] break-keep sm:text-[46px]">마을에서는 무슨 일이 일어나나요?</h2>
        </div>
        <div className="mt-9 grid gap-5 lg:grid-cols-3">
          {features.map(f => <article key={f.num} className="feature-card flex flex-col border border-[#dcbdc4] bg-[#fffdfb] p-6 text-left text-[#291821] sm:p-7 lg:p-6">
            <div className="mb-5 flex items-center justify-between">
              <span className="grid size-12 place-items-center border-2 border-[#a42b43] bg-[#ffe76a] text-[#6a2535]"><Icon name={f.icon} className="size-6" /></span>
              <span className={`${pixel} text-[#a42b43]`}>{f.num}</span>
            </div>
            <h3 className="text-[25px] leading-tight font-black tracking-[-.035em] break-keep sm:text-[28px]">{f.title}</h3>
            <ul className="mt-4 mb-6 flex-1 space-y-3 text-[18px] leading-[1.55] font-medium break-keep text-[#53414a] sm:text-[19px]">
              {f.bullets.map(([lead, copy], i) => <li key={i} className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-[.58em] size-1.5 shrink-0 bg-[#b13148]"/><span>{lead && <strong className="font-extrabold text-[#9e2941]">{lead}</strong>}{copy}</span></li>)}
            </ul>
            <BrowserDemo item={f} feature />
          </article>)}
        </div>
      </div>
    </section>
    <section id="faq" className="mx-auto grid max-w-3xl gap-7 px-5 pt-12 pb-20 text-center">
      <div><p className={`${pixel} text-ice`}>02 / FAQ</p><h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight break-keep sm:text-[42px]">자주 묻는 질문</h2></div>
      <div className="border-t border-stroke text-left">{faq.map(([q,a]) => <details key={q} className="group border-b border-stroke"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-bold hover:text-ice [&::-webkit-details-marker]:hidden">{q}<Icon name="plus" className="size-5 shrink-0 text-ice transition-transform group-open:rotate-45" /></summary><p className="pb-5 text-[15px] leading-relaxed text-muted">{a}</p></details>)}</div>
    </section>
  </>
}

function PageTop({ label, title, description }: {label:string; title:string; description:string}) {
  return <div className="mb-8 text-center">
    <a href="#" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted hover:text-ice"><Icon name="back" className="size-4" /> 마을로 돌아가기</a>
    <p className={`${pixel} text-ice`}>{label}</p>
    <h1 className="mt-3 text-4xl leading-tight font-black tracking-[-.05em] sm:text-6xl">{title}</h1>
    <p className="mt-4 text-base text-muted">{description}</p>
  </div>
}

function Download() {
  const [downloaded, setDownloaded] = useState(false)
  return <div className={`${shell} pt-6 pb-20`}>
    <PageTop label="RESIDENT OFFICE / 01" title="X-MAS 마을 입주하기" description="확장 프로그램을 설치하면, 크리스마스가 없는 마을의 주민이 됩니다." />
    <div className="grid overflow-hidden border border-stroke bg-panel md:grid-cols-[.84fr_1.16fr]">
      <div className="download-info p-5 sm:p-8 lg:p-10">
        <span className={`${pixel} inline-block border border-[#92703b] bg-[#33251e] px-2 text-mint`}>FREE BETA</span>
        <h2 className="mt-5 text-[28px] leading-tight font-black sm:text-[32px]">X-MAS for Chrome</h2>
        <p className="mt-3 text-[17px] leading-[1.65] font-medium text-[#53414a] sm:text-lg">크리스마스 콘텐츠를 숨기고 눈덩이를 모아 보세요. 현재 Chrome 웹 스토어가 아닌 ZIP 파일로 제공되는 무료 베타입니다.</p>
        <div className="mt-6 flex flex-col items-start gap-3">
          <a className={primary} href="/solo-hunter-extension.zip" download="X-MAS-extension.zip" onClick={() => setDownloaded(true)}><Icon name="download" /> 확장 프로그램 다운로드</a>
          <a href="#notebook" className={secondary}><Icon name="user" /> 설치 완료 · 주민 수첩으로</a>
        </div>
        <p role="status" className="mt-4 text-[15px] text-[#59464e]">{downloaded ? 'ZIP 다운로드를 요청했어요.' : 'Chrome 데스크톱 · 베타 0.3.0 · ZIP'}</p>
      </div>
      <div className="relative min-h-[285px] border-t border-stroke md:border-t-0 md:border-l">
        <div className="absolute inset-0"><Village gate /></div>
      </div>
    </div>
    <PortalDemo />
  </div>
}

function Ranking() {
  const [records,setRecords] = useState<RankingItem[]>([])
  const [status,setStatus] = useState('랭킹을 불러오는 중…')
  useEffect(() => {
    let active = true
    fetchRankings().then(items => {
      if (!active) return
      setRecords(items)
      setStatus(items.length ? '' : '아직 등록된 주민이 없습니다.')
    }).catch(() => active && setStatus('랭킹을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'))
    return () => { active = false }
  }, [])
  return <section className="resident-surface rank-panel mt-9 p-4 sm:p-7" aria-labelledby="rank-title">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className={`${pixel} resident-red`}>VILLAGE LEADERBOARD</p><h2 id="rank-title" className="mt-3 flex items-center gap-3 text-3xl font-black"><span className="rank-title-icon"><Icon name="trophy" className="size-6" /></span>마을 랭킹</h2><p className="mt-2 text-sm text-[#6c4c58]">확장 프로그램에서 적립한 전체 포인트</p></div>
    </div>
    <div role="region" aria-labelledby="rank-title" tabIndex={0} className="mt-6 focus-visible:outline-2 focus-visible:outline-ice">
      {status && <p role="status" className="py-6 text-center text-sm font-bold text-[#6c4c58]">{status}</p>}
      <div className="rank-podium grid grid-cols-3 items-end gap-2 pt-5 sm:gap-5 sm:pt-8">
        {[...records].slice(0,3).map((r,i) => { const place = i+1; return <div key={r.id} className={`rank-stand rank-place-${place} min-w-0 text-center`}>
          <span className="stand-medal font-pixel">{String(r.rank).padStart(2,'0')}</span>
          {place===1 && <><i className="resident-sparkle rank-sparkle-a" aria-hidden="true"/><i className="resident-sparkle rank-sparkle-b" aria-hidden="true"/><span className="stand-champion"><Icon name="trophy" className="size-4" /> 1위</span></>}
          <div className="stand-avatar"><Avatar type={i} className={`mx-auto ${place===1?'size-16 sm:size-24':'size-12 sm:size-19'}`} /></div>
          <p className="px-1 text-[13px] font-black break-keep sm:text-xl">{r.nickname}</p><p className="stand-xp mt-2 mb-4 font-mono text-sm font-black sm:text-2xl">{number(r.point)} <span className="text-xs sm:text-sm">포인트</span></p>
          <div className="stand-base px-1 py-2.5 text-xs font-bold sm:text-sm">전체 누적 포인트</div>
        </div>})}
      </div>
      <div className="resident-rank-table mt-6 overflow-hidden">
        <table className="w-full table-fixed text-left text-sm">
          <caption className="sr-only">서버 전체 랭킹</caption>
          <thead><tr><th className="w-[20%] px-2 py-3 sm:px-5" scope="col">순위</th><th className="px-1 py-3" scope="col">주민</th><th className="w-[35%] px-2 py-3 text-right sm:px-5" scope="col">포인트</th></tr></thead>
          <tbody>{records.slice(3).map(r => <tr key={r.id}><td className={`${pixel} px-2 py-3 resident-red sm:px-5`}>{String(r.rank).padStart(2,'0')}</td><th scope="row" className="px-1 py-3 font-bold break-keep">{r.nickname}</th><td className="resident-red px-2 py-3 text-right font-mono font-extrabold sm:px-5">{number(r.point)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  </section>
}

function Notebook() {
  const [nickname,setNickname] = useState('')
  const [registered,setRegistered] = useState(false)
  const [savedName,setSavedName] = useState('')
  const [message,setMessage] = useState('')
  const [count,setCount] = useState<number|null>(null)
  const [point,setPoint] = useState<number|null>(null)
  const [localPoint,setLocalPoint] = useState<number|null>(null)
  const [rank,setRank] = useState<number|null>(null)
  const [connection,setConnection] = useState('')
  const [avatarType,setAvatarType] = useState(0)
  const [showPicker,setShowPicker] = useState(false)
  const timer = useRef<number>(0)
  const retry = useRef<number>(0)
  const requestId = useRef(0)
  const registerId = useRef(0)
  const registerTimer = useRef<number>(0)
  // Use the real extension bridge, including the v0.2.0 protocol used by existing residents.
  const refresh = useCallback(() => {
    window.clearTimeout(timer.current)
    window.clearTimeout(retry.current)
    setConnection('확장 프로그램을 확인하는 중…')
    const request = {type:'XMAS_EXTENSION_STATS_REQUEST', requestId: ++requestId.current}
    window.postMessage(request, location.origin)
    retry.current = window.setTimeout(() => window.postMessage(request, location.origin), 650)
    timer.current = window.setTimeout(() => {
      setCount(null); setPoint(null); setLocalPoint(null); setRank(null)
      setConnection('응답이 없어요. 확장 프로그램 팝업에서 이 탭을 연결해 주세요.')
    }, 1800)
  }, [])
  useEffect(() => {
    let name = stored('xmas-nickname')
    if (!name) {
      try { name = JSON.parse(stored('xmas-resident-v1', 'null'))?.nickname || '' } catch {}
    }
    setNickname(name.slice(0,18)); setSavedName(name)
    setRegistered(Boolean(name) && stored('xmas-registered-name') === name)
    const savedAvatar = Number(stored('xmas-avatar','0'))
    if (savedAvatar >= 0 && savedAvatar < 5) setAvatarType(savedAvatar)
    function receive(event: MessageEvent) {
      if (event.source !== window || event.origin !== location.origin) return
      if (event.data?.type === 'XMAS_EXTENSION_REGISTER_RESULT' && event.data.requestId === registerId.current) {
        window.clearTimeout(registerTimer.current)
        setMessage(event.data.ok ? `서버에 ${event.data.nickname} 주민으로 등록했습니다.` : '서버 등록에 실패했습니다. 확장 프로그램 연결을 확인해 주세요.')
        if (event.data.ok && typeof event.data.nickname === 'string') {
          setRegistered(true); store('xmas-registered-name', event.data.nickname)
          setSavedName(event.data.nickname)
          setNickname(event.data.nickname)
          store('xmas-nickname', event.data.nickname)
        }
        refresh()
        return
      }
      if (event.data?.type !== 'XMAS_EXTENSION_STATS' || event.data.requestId !== requestId.current) return
      const value = event.data.totalBlocked
      if (!Number.isSafeInteger(value) || value < 0 || value > 100_000_000) return
      window.clearTimeout(timer.current); window.clearTimeout(retry.current)
      setCount(value)
      const {textBlocked, imageBlocked} = event.data
      setLocalPoint(Number.isSafeInteger(textBlocked) && Number.isSafeInteger(imageBlocked) ? textBlocked + 5 * imageBlocked : null)
      setPoint(Number.isSafeInteger(event.data.point) ? event.data.point : null)
      setRank(Number.isSafeInteger(event.data.rank) && event.data.rank > 0 ? event.data.rank : null)
      if (typeof event.data.nickname === 'string' && event.data.nickname) {
        setSavedName(event.data.nickname); setNickname(event.data.nickname); store('xmas-nickname', event.data.nickname)
      }
      if (event.data.serverConnected && event.data.nickname) {
        setRegistered(true); store('xmas-registered-name', event.data.nickname)
      } else if (event.data.serverConnected === false && !event.data.nickname) {
        setRegistered(false); store('xmas-registered-name', '')
      }
      setConnection(event.data.serverConnected ? '서버와 동기화되었습니다.' : (event.data.nickname ? '서버 동기화 대기 중' : '닉네임을 저장하면 차단 기록이 랭킹에 반영됩니다.'))
    }
    function visible() { if (document.visibilityState === 'visible') refresh() }
    window.addEventListener('message', receive)
    window.addEventListener('focus', visible)
    document.addEventListener('visibilitychange', visible)
    refresh()
    return () => {
      window.removeEventListener('message', receive)
      window.removeEventListener('focus', visible)
      document.removeEventListener('visibilitychange', visible)
      window.clearTimeout(timer.current); window.clearTimeout(retry.current); window.clearTimeout(registerTimer.current)
    }
  }, [refresh])
  const saveNickname = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = nickname.trim()
    if (!name) { setMessage('닉네임을 입력해 주세요.'); return }
    store('xmas-nickname', name)
    setNickname(name); setSavedName(name); setMessage('확장 프로그램에 서버 등록을 요청하는 중…')
    const id = ++registerId.current
    window.postMessage({type:'XMAS_EXTENSION_REGISTER_REQUEST', requestId:id, nickname:name}, location.origin)
    window.clearTimeout(registerTimer.current)
    registerTimer.current = window.setTimeout(() => setMessage('확장 프로그램 팝업에서 이 주민 수첩을 연결한 뒤 다시 저장해 주세요.'), 1800)
  }
  const xp = point ?? localPoint
  const level = point===null ? null : 1+Math.floor(point/2000)
  const levelXp = point===null ? 0 : point%2000
  return <div data-xmas-notebook className={`${shell} resident-notebook pt-6 pb-20`}>
    <PageTop label="RESIDENT NOTEBOOK" title="나의 주민 수첩" description="당신의 사냥 기록을 확인하고, 마을의 주민들과 순위를 비교해 보세요." />
    <section aria-label="주민 프로필" className="resident-surface resident-profile p-5 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <div className="relative">
          <button type="button" aria-label="캐릭터 변경" onClick={()=>setShowPicker(!showPicker)} className="resident-avatar-frame cursor-pointer transition-transform hover:scale-105"><Avatar type={avatarType} className="size-20 sm:size-24" posY={20} /><i className="resident-sparkle avatar-sparkle-a" aria-hidden="true"/><i className="resident-sparkle avatar-sparkle-b" aria-hidden="true"/></button>
          {showPicker && <div className="absolute top-full left-0 z-50 mt-2 flex gap-2 rounded-lg border border-[#77515e] bg-[#302129] p-3 shadow-xl">{[0,1,2,3,4].map(i=><button key={i} type="button" aria-label={`캐릭터 ${i+1}`} onClick={()=>{setAvatarType(i);store('xmas-avatar',String(i));setShowPicker(false)}} className={`size-14 overflow-hidden rounded-full border-2 transition-transform hover:scale-110 ${i===avatarType?'border-ice shadow-[0_0_8px_#ffe066]':'border-[#77515e]'}`}><Avatar type={i} className="size-14" posY={20} /></button>)}</div>}
        </div>
        <div className="min-w-0">
          <h2 className="mb-4 flex flex-wrap items-center gap-3 text-2xl font-black break-words sm:text-3xl">{savedName || '이름 없는 주민'} <span className="resident-level font-pixel">LV. {level===null?'—':level}</span>{rank!==null && <span className="resident-level font-pixel">RANK {rank}</span>}</h2>
          {!registered && <>
          <form className="flex flex-wrap items-end gap-2" onSubmit={saveNickname}>
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-bold text-[#694954] sm:max-w-72">닉네임<input maxLength={18} value={nickname} onChange={e=>{setNickname(e.target.value);setMessage('')}} placeholder="닉네임 입력" className="resident-input h-11 w-full px-3" /></label>
            <button className="resident-button resident-button-red min-h-11 px-4 text-sm font-black">서버에 저장</button>
          </form>
          <p role="status" className="mt-2 text-sm text-[#6c4c58]">{message || '다른 기기에는 동기화되지 않습니다.'}</p>
          </>}
        </div>
        <div className="resident-connection sm:col-span-2 lg:col-span-1 lg:text-right">
          <p className={`resident-status mb-3 flex items-center gap-2 text-sm font-bold lg:justify-end ${count===null?'resident-status-off':'resident-status-on'}`}><span className="size-2 bg-current" />{count===null?(connection.includes('확인하는 중')?'연결 확인 중':'확장 프로그램 미연결'):'확장 프로그램 연결됨'}</p>
          <button onClick={refresh} className="resident-button inline-flex min-h-11 items-center gap-2 px-4 text-sm font-extrabold"><Icon name="refresh" className="size-4" /> 기록 새로고침</button>
        </div>
      </div>
      <div className="resident-level-panel mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold"><span>{level===null?'레벨 진행도':`LV. ${level} → LV. ${level+1}`}</span><span className="resident-red">{level===null?'연결 후 확인':`다음 레벨까지 ${number(2000-levelXp)} 포인트`}</span></div>
        <div className="resident-meter mt-3" role={level===null?undefined:'progressbar'} aria-label={level===null?undefined:'다음 레벨 진행도'} aria-valuemin={level===null?undefined:0} aria-valuemax={level===null?undefined:2000} aria-valuenow={level===null?undefined:levelXp}><span style={{width:`${levelXp/20}%`}} /></div>
        <p className="mt-2 text-right font-mono text-xs font-bold text-[#694954]">{level===null?'— / 2,000 포인트':`${number(levelXp)} / 2,000 포인트`}</p>
      </div>
      {connection && <p role="status" className="mt-4 border-t border-[#e4cbd0] pt-3 text-sm text-[#6c4c58]">{connection}</p>}
    </section>
    <section aria-labelledby="personal-record" className="mt-9">
      <h2 id="personal-record" className="mb-4 flex items-center gap-3 text-2xl font-black text-snow"><Icon name="snow" className="size-6 text-ice" /> 내 사냥 기록</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="resident-surface record-card record-xp"><div className="record-icon"><Icon name="trophy" className="size-8" /></div><div className="min-w-0 flex-1"><p className="text-sm font-extrabold sm:text-base">{point === null && localPoint !== null ? '예상 포인트 · 기기 기록' : '누적 포인트'}</p><p key={xp??'none'} className="record-value font-pixel">{xp===null?'—':number(xp)} <small>점</small></p><p className="mt-2 text-sm font-bold text-[#76533b]">텍스트 +1 · 이미지 +5 포인트</p></div><i className="resident-sparkle record-sparkle" aria-hidden="true"/></div>
        <div className="resident-surface record-card record-blocks"><div className="record-icon"><Icon name="snow" className="size-8" /></div><div className="min-w-0 flex-1"><p className="text-sm font-extrabold sm:text-base">차단한 콘텐츠 수</p><p key={count??'none'} className="record-value font-pixel">{count===null?'—':number(count)} <small>개</small></p><p className="mt-2 text-sm font-bold text-[#6c4c58]">나의 누적 사냥 기록</p></div><i className="resident-sparkle record-sparkle" aria-hidden="true"/></div>
      </div>
      {count===null && <div className="resident-connect-guide mt-4 flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"><div><p className="font-extrabold">확장 프로그램을 설치하면 기록이 열립니다.</p><p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#6c4c58]">이 화면에서 닉네임을 저장하고 팝업에서 자동 사냥 또는 수동 사냥을 선택하세요.</p></div><a href="#download" className="resident-button inline-flex min-h-10 items-center gap-2 px-4 text-sm font-extrabold">설치 안내 <Icon name="arrow" className="size-4" /></a></div>}
    </section>
    <Ranking />
  </div>
}

export default function App() {
  const sound = useVillageSound()
  const [route,setRoute] = useState('')
  const [snow,setSnow] = useState(true)
  const [intro,setIntro] = useState(true)
  const main = useRef<HTMLElement>(null)
  const complete = useRef(() => {
    setIntro(false)
    window.requestAnimationFrame(() => main.current?.focus({preventScroll:true}))
  })
  const page = route === 'download' || route === 'notebook' ? route : 'home'
  useEffect(() => {
    if (intro || !main.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('arrived')
        observer.unobserve(entry.target)
      }
    }, {threshold: .08})
    main.current.querySelectorAll('article, ol li, #faq details, [aria-labelledby="today"], [aria-labelledby="personal-record"]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [page, intro])
  useEffect(() => {
    setSnow(stored('xmas-snow','on') === 'on')
    const initial = getRoute()
    if (initial) setIntro(false)
    const change = () => setRoute(getRoute())
    change()
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (intro) return
    if (route === 'features' || route === 'faq') {
      document.getElementById(route)?.scrollIntoView()
    } else {
      window.scrollTo({top:0,behavior:'instant'})
      main.current?.focus({preventScroll:true})
    }
  }, [route, intro])
  return <div data-xmas-site onClickCapture={sound.interact}>
    <div inert={intro}>
      <header className="relative z-10 border-b border-[#50343f] bg-[#1a1318]">
        <div className={`${shell} flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-0 py-1 sm:flex-nowrap sm:gap-6`}>
          <Brand />
          <nav aria-label="주 메뉴" className="order-3 flex w-full items-center justify-center gap-5 sm:order-none sm:ml-auto sm:w-auto sm:gap-8">
            <a href="#features" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#f4e8ed] hover:text-ice">제품 소개</a>
            <a href="#faq" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#f4e8ed] hover:text-ice">FAQ</a>
          </nav>
          <div className="flex gap-2">
            <button data-sound-toggle type="button" aria-label="배경음악과 효과음" title={sound.enabled?'소리 끄기':'소리 켜기'} aria-pressed={sound.enabled} onClick={sound.toggle} className="grid size-11 place-items-center border border-stroke bg-[#2b1d26] text-muted hover:border-ice aria-pressed:text-ice">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor" shapeRendering="crispEdges">
                <path d="M2 9H6V7H8V5H10V3H12V21H10V19H8V17H6V15H2Z"/>
                <path d={sound.enabled?'M14 8H16V10H18V14H16V16H14V14H16V10H14ZM17 4H19V6H21V9H23V15H21V18H19V20H17V18H19V15H21V9H19V6H17Z':'M15 8H17V10H19V8H21V10H19V14H21V16H19V14H17V16H15V14H17V10H15Z'}/>
              </svg>
            </button>
            <button type="button" aria-label="눈 내리기" aria-pressed={snow} onClick={()=>{setSnow(!snow);store('xmas-snow',snow?'off':'on')}} className="flex min-h-11 items-center gap-2 border border-stroke bg-[#2b1d26] px-3 text-sm font-bold text-ice hover:border-ice"><Icon name="snow" className="size-4" /><span className="hidden min-[410px]:inline">눈 내리기</span><span aria-hidden="true" className="ml-0.5 font-mono text-xs">{snow?'ON':'OFF'}</span></button>
          </div>
        </div>
      </header>
      <main ref={main} tabIndex={-1} className="min-h-[65vh] focus:outline-none">
        {page==='download'?<Download />:page==='notebook'?<Notebook />:<Landing hover={sound.hover} />}
      </main>
      <footer className="border-t border-stroke bg-[#1a1318]"><div className={`${shell} flex flex-col items-center gap-1 py-6 text-center`}><Brand /><p className="text-sm text-muted">404 Christmas Not Found · 크리스마스가 없는 마을</p>
      </div></footer>
    </div>
    <Snow active={snow} />
    {intro && <Intro finish={complete.current} snow={snow} />}
  </div>
}
