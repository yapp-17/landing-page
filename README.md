# X-MAS — Christmas Not Found

크리스마스 관련 웹 콘텐츠를 차단하고 차단 횟수에 따라 포인트를 적립하는 Chrome 확장 프로그램의 랜딩페이지입니다. Figma Make에서 제작한 픽셀 마을 디자인을 기존 Next.js 프로젝트에 적용했습니다.

## 실행

Next.js(App Router, TypeScript) + Tailwind CSS v4 프로젝트입니다. Node.js 20.9 이상이 필요합니다.

```bash
npm ci
npm run dev      # 개발 서버: http://localhost:3000
npm run typecheck
npm run build    # 프로덕션 빌드
npm run start    # 빌드 결과 실행
```

## 배포 (Vercel)

저장소를 Vercel에 연결하면 기존 Next.js 프로젝트 설정을 그대로 사용할 수 있습니다.

## 구성

- `app/layout.tsx` — 메타데이터, 파비콘
- `app/globals.css` — Figma 디자인의 테마, 반응형 스타일, 애니메이션
- `components/village/App.tsx` — 404 인트로, 메인, 설치 안내, 주민 수첩, 기간별 시연용 랭킹, 포인트 조회
- `components/village/PixelArt.tsx`, `VillageGuests.tsx` — 픽셀 마을과 캐릭터 일러스트
- `components/village/useVillageSound.ts` — 선택 가능한 배경음악과 효과음
- `public/solo-hunter-extension.zip` — 설치용 ZIP
- `public/X-MAS-intro.gif` — 인트로에 활용할 수 있는 원본 GIF 에셋 (현재 화면은 Figma의 404 애니메이션을 사용)
- `extension/` — Manifest V3 Chrome 확장 프로그램 베타 소스

## 확장 프로그램 연결

1. 설치 화면에서 ZIP을 내려받아 압축을 풉니다.
2. Chrome의 `chrome://extensions`에서 개발자 모드를 켜고 압축을 푼 X-MAS 폴더를 로드합니다.
3. 주민 수첩 화면에서 확장 프로그램 팝업을 열고 **이 탭의 주민 수첩 연결**을 누릅니다.
4. 사냥 모드를 켜고 크리스마스 콘텐츠를 차단하면 로컬 차단 수와 XP가 주민 수첩에 표시됩니다.

기존 링크인 `#resident`, `#product`도 계속 지원합니다. 이전 확장 프로그램(0.2.0)은 기존 배포 주소에서만 포인트 조회가 가능하므로 새 배포 주소에서는 0.3.0 버전으로 업데이트해 주세요.

## 참고 사항

- 순위표는 시연용 데이터이며 실제 사용자 통합 집계 서버는 아직 연결되지 않았습니다.
- 포인트는 확장 프로그램에 로컬 저장되며 브라우징 이력 및 페이지 내용은 전송되지 않습니다. 주민 수첩 연결 시 승인된 사이트에 숫자형 누적 카운터만 전달됩니다.
- Chrome 웹 스토어 등록 전 텍스트 기반 베타입니다. 사이트 구조에 따라 일부 이미지, 동적 광고 및 영상은 감지되지 않을 수 있습니다.
- 확장 프로그램 소스를 수정한 경우 `public/solo-hunter-extension.zip`도 다시 생성합니다.
