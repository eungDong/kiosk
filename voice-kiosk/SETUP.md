# 음성주문 키오스크 설치 가이드

## 빠른 시작

### 1. OpenAI API 키 발급

1. [OpenAI Platform](https://platform.openai.com/api-keys)에 접속
2. 계정 로그인 (없으면 회원가입)
3. "Create new secret key" 클릭
4. API 키 복사 (다시 볼 수 없으니 안전한 곳에 보관)

### 2. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```bash
cp .env.local.example .env.local
```

`.env.local` 파일을 열고 API 키 입력:

```env
NEXT_PUBLIC_OPENAI_API_KEY=sk-your-api-key-here
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 사용 방법

### 일반 터치 주문 (먹고가기/포장하기)

1. 랜딩 페이지에서 "먹고가기" 또는 "포장하기" 선택
2. 카테고리 → 서브카테고리 → 메뉴 순서로 탐색
3. 원하는 메뉴 클릭하여 장바구니에 추가
4. 장바구니에서 수량 조절 및 삭제 가능
5. "결제하기" 클릭
6. 결제 방식 선택 (카드/현금/쿠폰)
7. 주문 완료 및 주문 번호 확인
8. 5초 후 자동으로 초기 화면으로 이동

### AI 음성 주문

1. 랜딩 페이지에서 "AI 주문" 선택
2. 환영 메시지가 자동으로 재생됩니다
3. 마이크 버튼을 눌러 음성 명령 시작
4. 음성 명령 예시:
   - "메뉴보기" - 전체 메뉴 카테고리 안내
   - "메인" - 메인 카테고리 선택
   - "한식" - 한식 서브카테고리 선택
   - "불고기 덮밥 2개 줘" - 메뉴 주문
   - "불고기 덮밥에 대해 자세히 설명해줘" - 상세 정보
   - "뒤로가기" - 이전 단계로
   - "결제하기" - 결제 진행
   - "카드" - 결제 방식 선택
   - "예" / "아니오" - 확인/거부

## 문제 해결

### 마이크 권한 오류
- 브라우저 설정에서 마이크 권한 허용
- HTTPS 또는 localhost에서만 작동

### OpenAI API 오류
- API 키가 올바른지 확인
- API 크레딧이 충분한지 확인
- 네트워크 연결 상태 확인

### 음성 인식 안됨
- 마이크가 제대로 작동하는지 확인
- 조용한 환경에서 명확하게 발음
- 한국어로 말하기

### 빌드 오류
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install

# 캐시 삭제
rm -rf .next
npm run dev
```

## 개발 팁

### 메뉴 데이터 수정
`lib/menuData.ts` 파일에서 메뉴 항목 추가/수정/삭제

### 음성 안내 메시지 수정
`lib/voiceLogic.ts`의 `generateResponse` 함수에서 메시지 커스터마이징

### UI 스타일 변경
Tailwind CSS 클래스 사용 - 각 페이지 컴포넌트에서 수정 가능

## 프로덕션 배포

### Vercel 배포

1. [Vercel](https://vercel.com)에 로그인
2. "New Project" 클릭
3. GitHub 저장소 연결
4. Environment Variables에 `NEXT_PUBLIC_OPENAI_API_KEY` 추가
5. Deploy 클릭

### 기타 플랫폼

```bash
# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

## 비용 안내

OpenAI API 사용 요금:
- **Whisper (STT)**: $0.006 / 분
- **TTS**: $15.00 / 1M characters

예상 비용 (주문 1건당):
- 음성 입력: 약 10초 = $0.001
- 음성 출력: 약 200자 = $0.003
- **주문 1건당 약 $0.004 (약 5원)**

## 라이선스

MIT License - 자유롭게 사용 및 수정 가능
