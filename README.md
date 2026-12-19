# X-MAS — 크리스마스 OFF

크리스마스 관련 웹 콘텐츠를 차단하고 차단 횟수에 따라 포인트를 적립하는 Chrome 확장 프로그램의 랜딩페이지 프로토타입입니다.

## 실행

별도의 패키지 설치나 빌드 없이 정적 웹사이트로 실행할 수 있습니다.

```bash
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다.

## 구성

- `index.html` — 메인 화면, 제품 설명, FAQ, 설치 안내, 주민 수첩
- `style.css` — 반응형 디자인
- `app.js` — 화면 이동, 랭킹 기간 선택, 확장 프로그램 포인트 조회
- `extension/` — Manifest V3 Chrome 확장 프로그램 베타 소스
- `solo-hunter-extension.zip` — 랜딩페이지에서 다운로드하는 설치 파일

## 참고 사항

- 순위표는 시연용 데이터이며 실제 사용자 통합 집계 서버는 아직 연결되지 않았습니다.
- 포인트는 확장 프로그램에 로컬 저장됩니다.
- 확장 프로그램의 포인트 조회 브리지는 기존 X-MAS 배포 주소에 한해 연결됩니다. 다른 도메인에 배포할 경우 `extension/manifest.json`, `extension/bridge.js`, `extension/popup.html`의 사이트 주소를 새 주소로 조정하고 ZIP 파일을 다시 생성해야 합니다.
- Chrome 웹 스토어 등록 전 베타입니다. 다운로드한 ZIP을 풀고 `chrome://extensions`에서 개발자 모드로 불러올 수 있습니다.
