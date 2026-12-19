import { RANKS, XP_PER_BLOCK, nf } from '@/lib/ranks';

const FAQ: { q: string; a: string }[] = [
  {
    q: '어떻게 설치하나요?',
    a: '메인 화면의 새로 다운로드하기를 누르고 베타 ZIP 파일을 다운로드하세요. Chrome 확장 프로그램 관리 페이지에서 개발자 모드를 켜고 압축을 푼 폴더를 불러오면 됩니다.',
  },
  {
    q: '어떤 콘텐츠를 차단하나요?',
    a: '크리스마스, 커플, 데이트 등 관련 문구가 포함된 웹페이지 요소를 텍스트 기반으로 감지합니다. 이미지 속 글자나 일부 동적 광고, 영상은 놓칠 수 있습니다.',
  },
  {
    q: '포인트는 어떻게 적립되나요?',
    a: '확장 프로그램이 콘텐츠를 차단할 때마다 10 XP가 쌓입니다. 이미 설치한 주민 메뉴에서 이 브라우저에 저장된 포인트와 차단 기록을 확인할 수 있습니다.',
  },
  {
    q: '랭킹은 실시간으로 집계되나요?',
    a: '현재 프로토타입의 랭킹은 예시 데이터입니다. 실제 사용자 전체의 통합 집계는 아직 연결되지 않았습니다.',
  },
  {
    q: '모바일에서도 사용할 수 있나요?',
    a: '현재는 데스크톱 Chrome용 베타 확장 프로그램입니다. 모바일 브라우저는 지원하지 않습니다.',
  },
];

export default function HomeView({ hidden }: { hidden: boolean }) {
  return (
    <div id="home-view" className="view" hidden={hidden}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner wrap">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="chrome-icon" aria-hidden="true" /> Chrome 확장 프로그램
            </p>
            <h1 id="hero-title">
              우리 마을에는
              <br />
              크리스마스가
              <br />
              <span>없습니다.</span>
            </h1>
            <p className="lead">
              팝업부터 검색 결과까지, 크리스마스 콘텐츠를 차단하고
              <br className="desktop-break" /> 눈덩이 사냥으로 포인트를 모아보세요.
            </p>
            <div className="actions">
              <a className="btn primary" href="#download">
                <span className="chrome-icon" aria-hidden="true" />
                새로 다운로드하기
              </a>
              <a className="btn secondary" href="#resident">
                <span className="resident-icon" aria-hidden="true">◎</span>
                이미 설치한 주민
              </a>
            </div>
            <p className="hint">무료 베타 · 데스크톱 Chrome 지원</p>
          </div>
          <aside className="top-panel" aria-labelledby="top-heading">
            <div className="top-head">
              <div>
                <p className="section-kicker">LEADERBOARD</p>
                <h2 id="top-heading">오늘의 TOP 3</h2>
              </div>
              <span className="demo-note">시연용 순위</span>
            </div>
            <div id="home-top" className="top-ranks">
              {RANKS.slice(0, 3).map((r, i) => (
                <article className="top-resident" key={r.name}>
                  <span className="top-rank">{i + 1}</span>
                  <div className={`avatar ${r.hat}`} aria-hidden="true">{r.icon}</div>
                  <b>{r.name}</b>
                  <strong>{nf.format(r.base * XP_PER_BLOCK)} XP</strong>
                </article>
              ))}
            </div>
            <p className="top-caption">차단 콘텐츠 1개당 10 XP</p>
          </aside>
        </div>
      </section>

      <section className="product section wrap" id="product" aria-labelledby="product-heading">
        <div className="section-intro">
          <h2 id="product-heading">
            크리스마스 없는 인터넷,
            <br />
            이렇게 즐겨보세요.
          </h2>
          <p>원하는 콘텐츠만 보고, 차단하는 재미까지.</p>
        </div>
        <div className="features">
          <article className="feature">
            <div className="mini-ui ad-ui" aria-label="광고가 차단된 브라우저 예시">
              <div className="mini-bar"><i /><i /><i /><span>웹페이지</span></div>
              <div className="mini-body">
                <div className="skeleton"><b /><i /><i /></div>
                <div className="blocked-ad">
                  <span className="blocked-x">×</span>
                  <b>팝업 광고 차단</b>
                  <small>+10 XP</small>
                </div>
              </div>
            </div>
            <h3>크리스마스 광고 차단</h3>
            <p>크리스마스 관련 문구를 감지해 팝업과 배너 등 웹페이지의 관련 요소를 숨깁니다.</p>
          </article>
          <article className="feature">
            <div className="mini-ui search-ui" aria-label="검색 결과 필터링 예시">
              <div className="mini-bar"><i /><i /><i /><span>검색</span></div>
              <div className="search-field"><span>⌕</span> 크리스마스</div>
              <div className="search-result">
                <span className="filter-icon">✓</span>
                <div>
                  <b>관련 검색 결과 숨김</b>
                  <small>차단된 콘텐츠</small>
                </div>
              </div>
            </div>
            <h3>검색 결과 필터링</h3>
            <p>크리스마스 관련 검색 결과와 게시물을 텍스트 기반 필터로 가려줍니다.</p>
          </article>
          <article className="feature">
            <div className="mini-ui points-ui" aria-label="포인트 적립 예시">
              <span className="snow-icon" aria-hidden="true">❄</span>
              <div>
                <small>획득 포인트</small>
                <strong>+10 XP</strong>
                <span>콘텐츠 차단 완료!</span>
              </div>
              <div className="progress-demo"><i /></div>
            </div>
            <h3>눈덩이 사냥 &amp; 랭킹</h3>
            <p>콘텐츠를 차단할 때마다 10 XP를 모으고, 내 포인트와 마을 랭킹에서 기록을 확인하세요.</p>
          </article>
        </div>
      </section>

      <section className="faq-section" id="faq" aria-labelledby="faq-heading">
        <div className="wrap faq-layout">
          <div className="section-intro">
            <h2 id="faq-heading">자주 묻는 질문</h2>
            <p>X-MAS가 궁금하다면 확인해 보세요.</p>
          </div>
          <div className="faq-list">
            {FAQ.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
