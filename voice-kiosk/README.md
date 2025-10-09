# 음성주문 키오스크

Next.js와 OpenAI API를 사용한 음성 인식 키오스크 시스템입니다.

## 주요 기능

### 1. 랜딩 페이지
- **먹고가기**: 매장 내 식사
- **포장하기**: 테이크아웃
- **AI 주문**: 음성 주문

### 2. 일반 터치 주문 (먹고가기/포장하기)
- 카테고리별 메뉴 탐색
- 장바구니 관리 (추가/삭제/수량 조절)
- 결제 방식 선택 (카드/현금/쿠폰)
- 주문 완료 및 자동 초기화

### 3. AI 음성 주문
- 음성 인식을 통한 주문
- TTS(Text-to-Speech)로 안내 메시지 재생
- 대화형 메뉴 탐색
- 메뉴 상세 정보 제공
- 음성으로 결제 진행

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env.local` 파일을 생성하고 OpenAI API 키를 추가하세요:

```env
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```

OpenAI API 키는 [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)에서 발급받을 수 있습니다.

### 3. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 프로젝트 구조

```
voice-kiosk/
├── app/
│   ├── page.tsx              # 랜딩 페이지
│   ├── manual-order/         # 일반 터치 주문
│   └── ai-order/             # AI 음성 주문
├── components/               # 재사용 가능한 컴포넌트
├── lib/
│   ├── menuData.ts           # 메뉴 데이터
│   ├── openai.ts             # OpenAI API 통합
│   └── voiceLogic.ts         # 음성 주문 로직
├── hooks/
│   ├── useCart.ts            # 장바구니 상태 관리
│   ├── useVoiceRecognition.ts # STT 훅
│   └── useTextToSpeech.ts    # TTS 훅
└── types/
    └── index.ts              # TypeScript 타입 정의
```

## 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **AI**: OpenAI API (Whisper STT, TTS)

## 음성 주문 플로우

1. **환영 메시지**: 매장 소개 및 주문 방법 안내
2. **메뉴 탐색**:
   - 카테고리 선택 (메인/사이드/디저트)
   - 서브카테고리 선택
   - 메뉴 리스트 확인
3. **메뉴 주문**: 메뉴명 + 수량 말하기
4. **추가 주문**: 추가 메뉴 주문 여부 확인
5. **결제**: 결제 방식 선택 (카드/현금/쿠폰)
6. **완료**: 주문 번호 발급 및 자동 초기화

## 음성 명령 예시

- "메뉴보기" - 메뉴 탐색 시작
- "메인" - 메인 카테고리 선택
- "한식" - 한식 서브카테고리 선택
- "불고기 덮밥 2개 줘" - 메뉴 주문
- "불고기 덮밥에 대해 자세히 설명해줘" - 메뉴 상세 정보
- "뒤로가기" - 이전 단계로
- "결제하기" - 결제 진행
- "카드" - 카드 결제 선택

## 주의사항

- 음성 주문 기능은 HTTPS 환경 또는 localhost에서만 작동합니다.
- 마이크 권한이 필요합니다.
- OpenAI API 사용량에 따라 요금이 부과될 수 있습니다.

## 라이선스

MIT
