# 감자 (Gamza)

우리 동네 따뜻한 중고 거래 웹 애플리케이션입니다. 별도의 빌드 도구 없이 정적 HTML/CSS/JavaScript와 Supabase(Auth, Database, Storage, Realtime)를 사용해 동작합니다.

## 주요 기능

- **상품 목록 및 필터링**: 키워드 검색, 카테고리 필터, `거래 가능만 보기`, `관심만 보기`
- **상품 상세 & 내 게시글 관리**:
  - 작성자 본인의 게시글에서 **수정 / 삭제** 및 거래 상태(**판매중 / 예약중 / 거래 완료**) 변경
  - 상태 변경 시 Supabase 즉시 반영, 목록 카드 상태 배지 표시 및 `거래 완료` 게시글 흐림 처리
- **글쓰기 / 수정**: 이미지 업로드(Supabase Storage) 및 폼 유효성 검증
- **회원 인증 및 프로필**: 이메일 회원가입/로그인, 닉네임·활동 동네·프로필 캐릭터 수정
- **관심 상품 & 실시간 1:1 채팅**: 찜하기 토글 및 Supabase Realtime 기반 1:1 채팅

## 프로젝트 구조

```text
Gamza/
├── index.html          # 메인 엔트리 HTML
├── assets/             # 상품 기본 일러스트 및 프로필 아바타 SVG
├── js/
│   ├── supabase.js     # Supabase 클라이언트 및 DB/Storage/Realtime API 래퍼
│   ├── data.js         # 전역 상태 관리 및 비즈니스 로직
│   ├── list.js         # 화면 1: 상품 목록 및 검색/필터
│   ├── detail.js       # 화면 2: 상품 상세 모달 및 작성자 관리 컨트롤
│   ├── write.js        # 화면 3: 상품 등록 및 수정 폼
│   ├── auth-chat.js    # 이메일 로그인/회원가입/프로필 및 1:1 채팅 모달
│   └── app.js          # 애플리케이션 초기화
└── styles/
    ├── tokens.css      # 공통 디자인 토큰, 버튼, 상태 배지
    ├── list.css        # 상품 목록 스타일
    ├── detail.css      # 상품 상세 모달 스타일
    ├── write.css       # 글쓰기/수정 화면 스타일
    └── auth-chat.css   # 인증, 채팅 및 작성자 관리 컨트롤 스타일
```

## 로컬 실행 방법

정적 웹 서버를 실행해 브라우저에서 확인합니다.

```bash
python -m http.server 8000
```

브라우저에서 `http://localhost:8000`으로 접속하세요.

## 환경 및 보안 참고

- 프론트엔드 클라이언트([js/supabase.js](js/supabase.js))에는 공개용 Supabase URL과 Publishable Key만 사용합니다.
- `SUPABASE_SERVICE_ROLE_KEY` 등 민감한 키가 담긴 `.env` 파일은 `.gitignore`에 의해 Git 추적에서 제외됩니다.
