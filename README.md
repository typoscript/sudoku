# Sudoku PWA

아이폰 홈 화면에 추가해 네이티브 앱처럼 즐길 수 있는 미니멀·오프라인 퍼스트 스도쿠 웹 게임입니다.

## 바로 플레이하기

- **Live Demo (GitHub Pages)**: [https://typoscript.github.io/sudoku/](https://typoscript.github.io/sudoku/)
- **아이폰 앱처럼 설치하기**: Safari로 위 링크 접속 → 하단 **공유(↑)** 버튼 → **홈 화면에 추가**

## 주요 기능

- **유일해 보장 퍼즐 생성기**: 비트마스크 + MRV 백트래킹 솔버로 모든 퍼즐이 정확히 하나의 해답만 가지도록 검증
- **자유 난이도 & 스테이지 모드**
  - 난이도 4단계: 쉬움(Easy), 보통(Medium), 어려움(Hard), 전문가(Expert)
  - 스테이지 모드: 시드 기반 결정적 생성으로 같은 스테이지는 항상 동일한 퍼즐 제공 (Stage 1~60)
- **편의 기능**: 같은 숫자 및 행·열·3×3 박스 하이라이트, 연필 메모 모드(3×3 미니 그리드 + 자동 정리), 실수 카운트(5회 제한 / 무제한 토글), 실행취소(Undo) / 다시실행(Redo), 일시정지
- **자동 저장 & 백업**: `localStorage` 기반 진행 판·클리어 스테이지·난이도별 통계 자동 저장 (앱을 닫았다 열어도 그대로 복원) 및 JSON 내보내기/불러오기
- **다국어 & 다크모드**: 한국어/English 전환 지원(설정 저장 + 기기 언어 자동 감지) 및 시스템/라이트/다크 테마 지원
- **iOS PWA 오프라인 대응**: `vite-plugin-pwa` 서비스 워커 프리캐시로 오프라인 완전 동작, `100dvh` + Safe Area 대응, 더블탭 줌 및 텍스트 선택 방지

## 아키텍처

```text
src/
├── engine/      # React 의존성 없는 순수 TypeScript 스도쿠 엔진 (생성기, 솔버, 검증, 메모, Undo/Redo)
├── storage/     # localStorage 자동 저장, 통계/클리어 스테이지 관리, JSON 백업/복원
├── i18n/        # 한국어/영어 다국어 사전 및 React 컨텍스트
├── hooks/       # 게임 상태/타이머/자동저장, 테마, 키보드 단축키 커스텀 훅
└── components/  # 아이폰 세로 화면(100dvh) 최적화 모바일 퍼스트 React UI
```

## 기술 스택

- **Frontend**: React 19, TypeScript, Vite
- **PWA**: `vite-plugin-pwa` (Workbox)
- **Testing**: Vitest

## 로컬 실행 및 테스트

```bash
npm install
npm run dev        # 개발 서버 실행
npm test           # Vitest 단위 테스트 실행 (엔진 + 스토리지)
npm run typecheck  # TypeScript 타입 검사
npm run build      # 프로덕션 PWA 빌드
```
