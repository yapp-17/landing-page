export default function DownloadView({ hidden, onCopy }: { hidden: boolean; onCopy: () => void }) {
  return (
    <section id="download-view" className="view subpage wrap" hidden={hidden} aria-labelledby="download-title">
      <div className="page-title">
        <p className="section-kicker">DOWNLOAD</p>
        <h1 id="download-title">X-MAS 설치하기</h1>
        <p>Chrome 확장 프로그램으로 평범한 12월을 되찾으세요.</p>
      </div>
      <div className="install-card panel">
        <div className="install-intro">
          <span className="chrome-icon large" aria-hidden="true" />
          <div>
            <h2>Chrome 확장 프로그램</h2>
            <p>무료 베타 · ZIP 파일 · v0.2.0</p>
          </div>
        </div>
        <p>Chrome 웹 스토어 등록 전 베타 버전입니다. 아래 파일을 내려받아 직접 설치할 수 있어요.</p>
        <a className="btn primary" href="/solo-hunter-extension.zip" download="X-MAS-extension.zip">
          <span className="chrome-icon" aria-hidden="true" />
          확장 프로그램 다운로드
        </a>
        <ol className="install-steps">
          <li>
            <b>압축 풀기</b>
            <span>다운로드한 ZIP 파일의 압축을 풀어주세요.</span>
          </li>
          <li>
            <b>확장 프로그램 관리</b>
            <span>
              Chrome 주소창에 <code>chrome://extensions</code>를 입력하세요.{' '}
              <button id="copy-address" type="button" className="copy" onClick={onCopy}>
                복사
              </button>
            </span>
          </li>
          <li>
            <b>개발자 모드 켜기</b>
            <span>압축해제된 확장 프로그램을 로드합니다를 선택하고 폴더를 불러오세요.</span>
          </li>
          <li>
            <b>사냥 모드 ON</b>
            <span>X-MAS에서 사냥 모드를 켜고 차단 기록을 모아보세요.</span>
          </li>
        </ol>
        <a className="btn secondary" href="#resident">설치했어요 · 내 포인트 확인</a>
        <p className="hint">텍스트 기반 베타입니다. 일부 이미지, 동적 광고 및 영상은 감지되지 않을 수 있습니다.</p>
      </div>
    </section>
  );
}
