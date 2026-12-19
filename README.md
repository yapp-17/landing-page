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
- `components/village/App.tsx` — 404 인트로, 메인, 설치 안내, 주민 수첩, 서버 랭킹과 포인트 조회
- `components/village/PixelArt.tsx`, `VillageGuests.tsx` — 픽셀 마을과 캐릭터 일러스트
- `components/village/useVillageSound.ts` — 선택 가능한 배경음악과 효과음
- `public/solo-hunter-extension.zip` — `yapp-17/extension` WXT 빌드로 생성한 설치용 ZIP
- `public/X-MAS-intro.gif` — 인트로에 활용할 수 있는 원본 GIF 에셋 (현재 화면은 Figma의 404 애니메이션을 사용)
- `extension/` — 초기 Manifest V3 베타 소스. 배포 ZIP은 별도 저장소 `yapp-17/extension`에서 빌드합니다.

## 확장 프로그램 연결

1. 설치 화면에서 ZIP을 내려받아 압축을 풉니다.
2. Chrome의 `chrome://extensions`에서 개발자 모드를 켜고 압축을 푼 `X-MAS` 폴더를 로드합니다.
3. `#notebook`을 열고 주민 수첩에서 닉네임을 저장하면 확장 프로그램이 UUID와 닉네임으로 서버에 주민을 등록합니다.
4. 팝업에서 자동 사냥 또는 수동 사냥을 선택합니다. 자동은 감지한 텍스트·이미지를 가리고, 수동은 키워드를 눌러 눈덩이를 던졌을 때 텍스트 포인트를 적립합니다.
5. 텍스트는 1점, 이미지는 5점으로 서버에 적립됩니다. `#notebook`에는 서버 전체 랭킹과 내 서버 포인트가 표시됩니다.

서버 기본 주소는 `https://yapp17-server.fly.dev`입니다. 다른 주소를 사용할 때는 `NEXT_PUBLIC_SERVER_API_URL`을 설정하세요. 서버의 `ALLOWED_ORIGINS`에도 랜딩 페이지 origin과 확장 프로그램 origin을 등록해야 합니다.

기존 링크인 `#resident`, `#product`도 계속 지원합니다.

## 참고 사항

- 차단 카운터는 확장 프로그램 로컬 저장소에 보관합니다. 서버에는 UUID, 닉네임, 텍스트/이미지별 숫자와 점수만 전송하며 브라우징 이력이나 페이지 내용은 보내지 않습니다.
- Chrome 웹 스토어 등록 전 텍스트 기반 베타입니다. 사이트 구조에 따라 일부 이미지, 동적 광고 및 영상은 감지되지 않을 수 있습니다.
- 확장 프로그램은 `yapp-17/extension`에서 빌드한 뒤 그 결과물로 `public/solo-hunter-extension.zip`을 갱신합니다.
