# SecuDecode SOC Workstation

브라우저 메모리 안에서만 동작하는 SOC 페이로드 디코더 및 위협 분석 워크스테이션입니다.
패킷 Hex 덤프, URL/한글 인코딩, Base64, Hex, CharCode 페이로드를 정제·디코딩하고
SQLi, XSS, RCE, LFI, Log4j/JNDI 시그니처와 IoC를 자동 분석합니다.

## 주요 기능

- **Zero-Network-Leakage**: 페이로드는 외부 서버로 전송되지 않으며 모든 연산은 로컬 메모리에서 수행됩니다.
- **Packet Hex Dump Sanitizer**: Wireshark / tcpdump 오프셋·ASCII 영역 제거, `A0`/`00`/`0A`/`0D` 바이트 정제.
- **URL / Charset Codec**: UTF-8 및 레거시 EUC-KR 2바이트 한글 디코딩, 최대 10회 반복 디코딩(Depth 표시).
- **Base64 / Hex / CharCode**: URL-Safe Base64·패딩 자동 보정, 구분자 혼합 Hex 파서, 정적 CharCode 파서.
- **Pipeline Chaining**: 디코딩 결과를 입력창으로 되돌려 다단계 난독화를 연속 해제.
- **Threat & IoC Report**: 위험도 배지, 공격 유형 카드, IPv4/URL/도메인/해시 추출 및 Defang 복사.
- **사용법 팝업**: 첫 방문 시 서비스 개요와 4단계 사용 흐름을 안내하며, 헤더의 `사용법` 버튼으로 다시 열 수 있습니다.
- **텔레그램 문의**: 이름·회사/소속·답변 받을 이메일과 문의 내용을 same-origin 서버리스 릴레이(`/api/inquiry`)로 전송하거나 문의 문구를 클립보드에 복사합니다.

## 문의 기능 보안 원칙

텔레그램 봇 토큰과 관리자 채팅 ID는 브라우저 번들에 포함하면 누구나 추출할 수 있으므로
클라이언트에 전달하지 않습니다. 문의는 Vercel 서버리스 함수가 환경변수에서 자격 증명을 읽어
텔레그램으로 전달하는 방식으로 동작합니다. 분석 대상 페이로드는 이 경로로 전송되지 않으며,
사용자가 직접 작성한 문의 내용만 전송됩니다.

## 안전 설계

- 디코딩 결과와 위협 리포트는 `<textarea>`의 `value` 및 JSX 텍스트 노드로만 렌더링합니다.
- 단일 입력은 최대 2MB(2,097,152 bytes)로 제한하며, 반복 디코딩은 최대 10회입니다.
- 위협 탐지 정규식은 중첩 수량자 없는 선형 패턴만 사용합니다.
- `vercel.json`에 CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` 헤더를 정의합니다.

## 로컬 실행

정적 UI만 실행:
```bash
npm install
npm run dev
```

문의 API까지 포함해 실행 (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`를 `.env.local`에 설정):
```bash
npx vercel dev
```

## 프로덕션 빌드

```bash
npm run build
npm run preview
```

`tsc -b` 타입 검사 후 Vite가 `dist/`에 정적 SPA를 생성합니다.

## Vercel 배포

Git 저장소를 Vercel에 연결하면 Vite 프로젝트로 자동 감지됩니다.
`vercel.json`이 `/api/*`를 제외한 SPA 폴백 라우팅과 보안 응답 헤더를 적용합니다.

문의 전송을 활성화하려면 Vercel 프로젝트의 **Environment Variables**에 다음 값을 설정합니다.

| 변수 | 설명 |
|---|---|
| `TELEGRAM_BOT_TOKEN` | 텔레그램 봇 토큰 (서버 전용) |
| `TELEGRAM_CHAT_ID` | 관리자 채팅 ID (서버 전용) |

두 값은 저장소나 브라우저 코드에 절대 포함하지 마세요. `.env.example`을 참고해 로컬 테스트용
`.env.local`을 만들 수 있으며, 해당 파일은 Git에서 제외됩니다.
