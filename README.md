# X-MAS — 크리스마스 OFF

크리스마스 관련 웹 콘텐츠를 차단하고 차단 횟수에 따라 포인트를 적립하는 Chrome 확장 프로그램의 랜딩페이지 프로토타입입니다.

## 실행

Next.js(App Router, TypeScript) 프로젝트입니다. Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev      # 개발 서버: http://localhost:3000
npm run build    # 프로덕션 빌드
npm run start    # 빌드 결과 실행
```

## 배포 (Vercel)

저장소를 Vercel 에 연결하면 Next.js 로 자동 인식됩니다. 별도 설정은 필요 없습니다.

## 구성

- `app/layout.tsx` — 메타데이터(제목, 설명, 파비콘)
- `app/page.tsx` — 메인 페이지
- `app/globals.css` — 반응형 디자인
- `components/LandingApp.tsx` — 해시 기반 화면 이동(`#download`, `#resident`), 토스트, 확장 프로그램 포인트 조회
- `components/HomeView.tsx` — 메인 화면, 제품 설명, FAQ
- `components/DownloadView.tsx` — 설치 안내
- `components/ResidentView.tsx` — 주민 수첩(내 포인트, 랭킹)
- `lib/ranks.ts` — 시연용 랭킹 데이터와 계산
- `public/` — 파비콘, 확장 프로그램 설치 파일(`solo-hunter-extension.zip`)
- `extension/` — Manifest V3 Chrome 확장 프로그램 베타 소스(Next 빌드와 무관)

## 참고 사항

- 순위표는 시연용 데이터이며 실제 사용자 통합 집계 서버는 아직 연결되지 않았습니다.
- 포인트는 확장 프로그램에 로컬 저장됩니다.
- 확장 프로그램의 포인트 조회 브리지는 기존 X-MAS 배포 주소에 한해 연결됩니다. 다른 도메인에 배포할 경우 `extension/manifest.json`, `extension/bridge.js`, `extension/popup.html`의 사이트 주소를 새 주소로 조정하고 `public/solo-hunter-extension.zip` 을 다시 생성해야 합니다.
- Chrome 웹 스토어 등록 전 베타입니다. 다운로드한 ZIP을 풀고 `chrome://extensions`에서 개발자 모드로 불러올 수 있습니다.
