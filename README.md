# Smart Kiosk - AI Face Recognition & Voice Order System

얼굴 인식 기반 자동 모드 추천과 AI 음성 주문 기능이 결합된 스마트 키오스크 시스템입니다.

## 주요 특징

### 🎯 AI 얼굴 인식 (자동 모드 추천)
키오스크 시작 시 자동으로 얼굴 인식을 통해 사용자 나이를 감지하고 최적의 주문 방식을 추천합니다:
- **Face++ API 연동**: 정확한 나이 예측
- **다중 프레임 분석**: 3초간 5장의 사진 촬영 후 평균 나이 계산
- **스마트 얼굴 선택**: 여러 얼굴 감지 시 가장 큰 얼굴(카메라에 가장 가까운 사용자) 우선 분석
- **60세 이상 자동 전환**: 고령자 감지 시 음성 주문 모드로 자동 이동
- **60세 미만**: 모드 선택 화면으로 이동
- **건너뛰기 옵션**: 얼굴 인식을 원하지 않는 경우 수동 선택 가능

### ✨ 2가지 주문 모드 선택
얼굴 인식 후 또는 수동으로 원하는 주문 방식을 선택할 수 있습니다:
- **터치 주문 모드**: 화면을 직접 터치하여 주문
- **음성 주문 모드**: AI 직원과 대화하며 음성으로 주문 (60세 이상 자동 추천)

### 🎤 완전 자동화된 음성 주문 (시각장애인 접근성)
- ✅ **자동 인사**: 음성 모드 시작 시 AI가 먼저 인사하며 메뉴 안내
- ✅ **자동 음성 인식**: 버튼 없이 자동으로 음성 감지 및 인식
- ✅ **VAD (Voice Activity Detection)**: 말이 끝나면 자동으로 인식 종료
- ✅ **자동 대화 재개**: AI 응답이 끝나면 자동으로 다시 듣기 시작
- ✅ **에러 복구**: 음성을 인식하지 못하면 자동으로 재시도

### 🤖 AI 직원처럼 대화
음성 주문 모드는 실제 직원과 대화하는 것처럼 자연스럽게 진행됩니다:
```
AI: "안녕하세요! 스마트 키오스크입니다. 무엇을 도와드릴까요?"
→ (자동으로 음성 인식 시작)

사용자: "한식 메뉴 보여줘"
→ (자동으로 인식 종료 및 처리)

AI: "한식 메뉴를 보여드릴게요. 불고기 덮밥, 비빔밥이 있습니다."
→ (화면에 한식 메뉴 표시)
→ (자동으로 다시 듣기 시작)

사용자: "불고기 덮밥 주문할게"
→ (자동 처리)
```

## 주요 기능

### 1. 터치 주문 모드
- **50개 메뉴** 제공 (엑셀 데이터 기반)
- 카테고리별 메뉴 탐색
  - **메인**: 한식, 양식, 중식, 일식, 패스트 푸드
  - **사이드**: 감자류, 치킨류, 빵/튀김, 한식 반찬류, 가벼운 스낵
  - **디저트**: 케이크류, 아이스크림, 빙수/시원한 류, 한식 디저트, 쿠키/빵류, 음료
- 메뉴 카드 (이모지 아이콘, 이름, 가격, 칼로리, 설명, 알레르기 정보)
- 장바구니 및 결제 영역
- 결제 플로우: 결제 방식 선택 → 결제 완료 화면 → 초기화면 복귀

### 2. 음성 주문 모드 (완전 자동화)
- **자동 인사말**: AI가 먼저 메뉴를 안내하며 주문을 도움
- **자동 STT (Speech-to-Text)**: 버튼 없이 자동으로 음성 감지 및 텍스트 변환
- **GPT 분석**: 사용자 의도 파악 및 메뉴 추천
- **자동 TTS (Text-to-Speech)**: AI 응답을 음성으로 출력
- **VAD**: 2초간 침묵 감지 시 자동 종료
- **자동 재시작**: 응답이 끝나면 자동으로 다시 듣기 시작

### 3. 멀티모달 인터랙션
AI가 사용자의 발화를 이해하고, **특정 메뉴나 카테고리에 대한 의도**를 감지하면:
- 해당 **카테고리 또는 메뉴 목록이 화면에 시각적으로 표시**
- 동시에 GPT 응답을 **화면에 자막 형태로 표시**
- TTS를 통해 **음성 안내** 제공
- 자동으로 다음 대화 준비

## 기술 스택

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **AI Services**:
  - **Face++ API**: 얼굴 인식 및 나이 예측
  - **OpenAI API**:
    - GPT-4o (대화 및 주문 의도 분석)
    - Whisper (음성 인식)
    - TTS (음성 합성)
- **Audio Processing**: Web Audio API (VAD - Voice Activity Detection)
- **Media**: getUserMedia API (카메라 접근)

## 설치 방법

1. 의존성 설치:
```bash
npm install
```

2. 환경 변수 설정 (`.env.local`):
```env
# OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Face++ API Keys
FACE_API_KEY=your_face_api_key_here
FACE_API_SECRET=your_face_api_secret_here
```

**Face++ API 키 발급 방법:**
- Face++ 공식 사이트 가입: https://www.faceplusplus.com/
- 무료 티어에서 API Key와 API Secret 발급
- `.env.local` 파일에 키 입력

3. 개발 서버 실행:
```bash
npm run dev
```

4. 브라우저에서 접속: http://localhost:3000
   - 카메라 권한 허용 필요
   - 마이크 권한 허용 필요 (음성 주문 시)

## 프로젝트 구조

```
smart-kiosk/
├── app/
│   ├── api/
│   │   ├── face-detection/     # 얼굴 인식 API (NEW!)
│   │   │   └── route.ts        # Face++ 연동
│   │   ├── voice/route.ts      # STT 엔드포인트
│   │   ├── tts/route.ts        # TTS 엔드포인트
│   │   └── chat/route.ts       # GPT 엔드포인트
│   ├── layout.tsx
│   ├── page.tsx                # 얼굴 인식 & 모드 선택 & 라우팅
│   └── globals.css
├── components/
│   ├── FaceRecognition.tsx     # 얼굴 인식 화면 (NEW!)
│   ├── ModeSelection.tsx       # 주문 방식 선택 화면
│   ├── TouchOrderPage.tsx      # 터치 주문 전체 페이지
│   ├── VoiceOrderPageV2.tsx    # 음성 주문 전체 페이지
│   ├── MenuCard.tsx
│   ├── MenuGrid.tsx
│   ├── CartPanel.tsx
│   └── CheckoutModal.tsx
├── hooks/
│   ├── useVoiceInteractionV2.ts  # 자동 음성 인식 훅 (VAD 포함)
│   └── useWebSpeechRecognition.ts
├── lib/
│   ├── openai.ts               # OpenAI API 유틸리티
│   └── numberToKorean.ts
├── data/
│   └── menu.ts                 # 메뉴 데이터 (50개)
└── types/
    └── index.ts
```

## 전체 사용 흐름

### 1. 얼굴 인식 (자동 시작)
   - 키오스크 접속 시 자동으로 얼굴 인식 화면 표시
   - "얼굴 인식 시작" 버튼 클릭 또는 "건너뛰기" 선택
   - 3초간 5장의 사진 촬영
   - Face++ API로 나이 분석 (가장 큰 얼굴 우선)
   - 평균 나이 계산

### 2. 자동 모드 추천
   - **60세 이상**: 음성 주문 모드로 자동 이동
   - **60세 미만**: 모드 선택 화면으로 이동

### 3. 모드 선택 (60세 미만 또는 건너뛰기 선택 시)
   - "터치 주문" 또는 "음성 주문" 선택
   - 감지된 나이 표시 (얼굴 인식 완료 시)

### 4. 음성 주문 흐름 (음성 모드 선택 시)
   1. **AI 인사** (자동)
      - AI: "안녕하세요! 스마트 키오스크입니다. 메뉴를 주문하시려면..."
      - 자동으로 듣기 시작

   2. **사용자 발화** (자동 감지)
      - 사용자가 말을 시작하면 자동 인식
      - 2초간 침묵하면 자동 종료

   3. **AI 응답** (자동)
      - 화면에 자막 표시
      - 음성으로 응답
      - 관련 메뉴 카드 표시

   4. **반복** (자동)
      - AI 응답이 끝나면 자동으로 2번으로 돌아감

## 음성 주문 예시

### 카테고리 탐색
- "메인 메뉴 보여줘"
- "디저트 뭐 있어?"
- "한식 메뉴 추천해줘"

### 알레르기 필터링
- "견과류 알레르기가 있어요"
- "유제품 없는 메뉴 보여줘"

### 가격/칼로리 검색
- "가장 비싼 메뉴는?"
- "5000원 이하 메뉴 있어?"
- "저칼로리 메뉴 추천해줘"

### 직접 주문
- "불고기 덮밥 주문할게"
- "짜장면이랑 탕수육 주세요"

## 시각장애인 접근성

### 완전 자동화된 음성 인터랙션
- ✅ **버튼 없음**: 모든 과정이 자동으로 진행
- ✅ **자동 인사**: AI가 먼저 안내
- ✅ **자동 음성 감지**: 말하기만 하면 됨
- ✅ **자동 재시도**: 실패 시 자동으로 다시 듣기
- ✅ **연속 대화**: 응답 후 자동으로 다음 질문 대기

### 음성 피드백
- 모든 상태를 음성으로 안내
- 에러 발생 시 음성으로 설명
- 실시간 자막 표시 (동반자를 위한 시각 정보)

## 접근성 고려사항

- **시각장애인**: 음성만으로 전체 주문 프로세스 완료 가능 (버튼 조작 불필요)
- **청각장애인**: 터치 인터페이스로 완전한 주문 가능
- **노약자**: 큰 폰트, 명확한 버튼, 단순한 UI
- **알레르기**: 모든 메뉴에 상세한 알레르기 정보 제공

## 주요 컴포넌트 설명

### FaceRecognition (얼굴 인식)
- **카메라 접근**: getUserMedia API로 실시간 카메라 스트림
- **다중 프레임 캡처**: 3초간 5장의 사진 자동 촬영
- **Face++ API 연동**: 각 프레임을 Face++ API로 전송
- **스마트 얼굴 선택**: 여러 얼굴 감지 시 가장 큰 얼굴 우선 분석
- **평균 나이 계산**: 5장의 사진에서 감지된 나이의 평균값 사용
- **진행률 표시**: 촬영 및 분석 진행 상황 실시간 표시
- **건너뛰기 옵션**: 얼굴 인식을 원하지 않는 사용자를 위한 옵션

### API Route: /api/face-detection
- **Face++ API 통합**: 얼굴 감지 및 나이 예측
- **다중 얼굴 처리**: `face_rectangle` 면적 계산으로 가장 큰 얼굴 선택
- **에러 처리**: API 오류 및 얼굴 미감지 상황 처리
- **응답 데이터**: 나이, 얼굴 개수, 얼굴 영역 정보 반환

### VoiceOrderPageV2 (완전 자동화)
- 전체 화면 음성 주문 인터페이스
- 자동 인사말 재생
- 자동 음성 감지 및 인식
- 실시간 상태 표시 (듣기/처리/말하기)
- 추천 메뉴 자동 표시

### useVoiceInteractionV2 Hook (VAD 포함)
- **startAutoMode()**: 자동 모드 시작 (인사말 재생)
- **VAD (Voice Activity Detection)**: 음성 활동 감지
  - 볼륨 임계값: 30
  - 침묵 감지: 2초
- **자동 재시작**: 응답 후 0.5초 뒤 자동 듣기
- **에러 복구**: 실패 시 2초 뒤 자동 재시도

### ModeSelection
- 모드 선택 화면
- 터치/음성 모드 선택
- 감지된 나이 표시 (얼굴 인식 완료 시)
- 각 모드 설명 제공

## 개발 시 주의사항

1. **API 키 필수**:
   - OpenAI API 키 필요
   - Face++ API 키 및 시크릿 필요

2. **브라우저 권한**:
   - 카메라 권한 허용 필요 (얼굴 인식)
   - 마이크 권한 허용 필요 (음성 주문)

3. **HTTPS 환경**:
   - 카메라/마이크는 HTTPS에서 정상 작동
   - 개발 환경은 localhost 허용

4. **API 비용**:
   - GPT-4o 모델 사용 시 비용 발생
   - Face++ 무료 월 1,000건 후 비용 발생

5. **환경별 조정**:
   - VAD 임계값은 환경에 따라 조정 필요
   - Face++ API는 조도에 영향을 받을 수 있음

## 데이터 소스

메뉴 데이터는 Open AI 를 통해 임의의 메뉴 및 정보들을 사용하였습니다.

## 전체 시스템 흐름 상세 가이드

### 📋 전체 흐름 개요

```
시작 → 얼굴 인식 → 주문 방식 선택 → 주문 진행 → 결제 → 완료
```

---

### 1️⃣ 시작 화면 - 얼굴 인식 단계

**파일**: `components/FaceRecognition.tsx`

사용자가 키오스크에 접근하면 가장 먼저 얼굴 인식 화면이 나타납니다.

#### 주요 함수 및 동작

| 함수 | 설명 |
|------|------|
| `startCamera()` | 카메라를 켜서 사용자의 얼굴을 비춥니다 |
| `speakText()` | "안녕하세요. 얼굴 인식 화면입니다..."라는 음성 안내를 재생합니다 |
| `useWebSpeechRecognition` | 사용자의 음성을 듣고 텍스트로 변환합니다 |
| `processVoiceCommand()` | 사용자가 "시작" 또는 "건너뛰기"라고 말하면 그에 맞게 동작합니다 |

#### 얼굴 인식 선택 시 흐름

```
handleStartDetection()
  ↓
captureMultipleFrames() → 3초 동안 5장의 사진 촬영
  ↓
detectAgeFromFrames() → Face++ API로 나이 분석
  ↓
onAgeDetected(나이) → 다음 화면으로 이동
```

#### 건너뛰기 선택 시

```
onSkip() → 바로 주문 방식 선택 화면으로 이동
```

---

### 2️⃣ 주문 방식 선택 화면

**파일**: `components/ModeSelection.tsx`

얼굴 인식이 끝나면(또는 건너뛰면) 터치 주문과 음성 주문 중 하나를 선택하는 화면이 나옵니다.

#### 주요 동작

| 함수 | 설명 |
|------|------|
| `speakText()` | "주문 방식 선택 화면입니다. 터치 주문을 원하시면 '터치'라고..."라는 음성 안내 재생 |
| `processVoiceCommand()` | 사용자가 "터치" 또는 "음성"이라고 말하면 해당 모드로 전환 |
| `onSelectMode("touch")` | 터치 주문 모드로 이동 |
| `onSelectMode("voice")` | 음성 주문 모드로 이동 |

---

### 3️⃣-A 터치 주문 모드

**파일**: `components/TouchOrderPage.tsx`

전통적인 키오스크처럼 화면을 터치하여 주문합니다.

#### 주요 기능

- 메뉴 카테고리별로 분류하여 표시
- 장바구니에 메뉴 추가/삭제
- 수량 조절
- 결제하기

---

### 3️⃣-B 음성 주문 모드 (핵심 기능)

**파일**: `components/VoiceOrderPageV2.tsx`, `hooks/useVoiceInteractionV2.ts`

음성으로 대화하며 주문하는 모드입니다. 이 부분이 가장 복잡하고 중요한 부분입니다.

#### 🎯 음성 주문의 핵심 흐름 (8단계)

##### **1단계: 초기 인사말**
```typescript
playGreeting() // "안녕하세요! 주문하실 메뉴를 말씀해주세요."
  ↓
startAutoMode() // 자동 모드 시작
```

##### **2단계: 사용자 음성 듣기**
```typescript
useWebSpeechRecognition // Web Speech API로 실시간 음성 → 텍스트 변환
// 예: "불고기 덮밥 주세요" → 텍스트로 변환
```

##### **3단계: AI가 음성 이해하기**
```typescript
processUserInput() // 사용자가 말한 텍스트 처리
  ↓
/api/chat 엔드포인트로 요청
  ↓
OpenAI GPT-4가 사용자의 의도 분석
```

**AI가 이해하는 명령어들:**

| 사용자 발화 | AI 분석 결과 | action |
|------------|-------------|--------|
| "메인 메뉴 보여줘" | 카테고리 요청 | `show_category` |
| "한식 보여줘" | 세부 카테고리 | `show_subcategory` |
| "매운 거 추천해줘" | 메뉴 추천 | `recommend` |
| "땅콩 알레르기 있어요" | 알레르기 필터링 | 땅콩 제외 메뉴 추천 |
| "불고기 덮밥 2개 주세요" | 주문 추가 | `add_to_cart`, quantities: [2] |
| "결제할게" | 결제 요청 | `checkout` |

##### **4단계: AI 응답 생성**
```typescript
getAIResponse() // GPT-4가 JSON 형식으로 응답 반환
```

**응답 예시:**
```json
{
  "response_text": "불고기 덮밥을 추천드립니다. 10,000원입니다.",
  "action": "recommend",
  "menu_ids": [1],
  "menu_names": ["불고기 덮밥"]
}
```

##### **5단계: TTS로 응답 재생**
```typescript
speakResponse() // OpenAI TTS API로 음성 변환 및 재생
// 음성 재생이 끝나면 자동으로 다시 듣기 시작
```

##### **6단계: 화면에 메뉴 표시**
```typescript
filteredMenus // AI가 추천한 메뉴들을 화면에 표시
// 사용자는 음성으로 "이거 주세요"라고 말하거나 화면 터치 가능
```

##### **7단계: 장바구니에 추가**
```typescript
if (action === "add_to_cart") {
  onAddToCart(menu, quantity) // 해당 메뉴를 장바구니에 추가
}
```

##### **8단계: 결제**
```typescript
사용자: "결제할게"
  ↓
pause() // 메인 음성 인식 일시 중지
  ↓
CheckoutModal 열림
```

---

### 4️⃣ 결제 화면

**파일**: `components/CheckoutModal.tsx`

결제 화면도 음성으로 제어할 수 있습니다.

#### 주요 동작 흐름

```typescript
speakText("총 결제 금액은 만오천원입니다. 결제 방법을 선택해주세요...")
  ↓
processVoiceInput() // "카드", "현금", "쿠폰" 중 인식
  ↓
확인 단계: "카드로 만오천원을 결제하시겠습니까?"
  ↓
사용자: "네" 또는 "아니오"
  ↓
handlePayment() // 결제 처리 (시뮬레이션)
  ↓
주문번호 생성 및 표시
```

#### 결제 취소 시
```typescript
resumeWithGreeting() // "다시 돌아오셨군요! 주문하실 메뉴를 말씀해주세요."
// 메인 음성 인식 재개
```

---

### 🔧 주요 핵심 기술

#### 1. 음성 인식 (STT - Speech to Text)

- **Web Speech API**: 브라우저 내장 기능으로 사용자의 음성을 실시간으로 텍스트로 변환
- `useWebSpeechRecognition` 훅에서 관리
- Chrome 브라우저에서만 작동

#### 2. AI 대화 처리

- **OpenAI GPT-4**: 사용자의 말을 이해하고 적절한 응답과 행동을 결정
- `/api/chat` 엔드포인트에서 처리
- `getAIResponse()` 함수가 GPT-4와 통신
- 50개의 메뉴 정보를 모두 GPT에게 제공하여 정확한 추천 가능

#### 3. 음성 합성 (TTS - Text to Speech)

- **OpenAI TTS API**: AI의 응답을 자연스러운 음성으로 변환
- `/api/tts` 엔드포인트에서 처리
- `textToSpeech()` 함수가 OpenAI TTS와 통신
- "nova" 목소리 사용

#### 4. 얼굴 인식

- **Face++ API**: 사용자의 나이를 자동으로 감지
- `/api/face-detection` 엔드포인트에서 처리
- 5장의 사진을 찍어서 평균 나이를 계산
- 60세 이상이면 자동으로 음성 주문 모드 추천

---

### 🎨 특별한 기능들

#### 1. 에코 방지 (Echo Cancellation)

TTS가 재생되는 동안에는 음성 인식을 일시 중지하여 AI가 자신의 목소리를 듣고 반응하는 것을 방지합니다.

```typescript
stopListening()  // TTS 시작 시 음성 인식 중지
  ↓
TTS 재생 중...
  ↓
startListening() // TTS 종료 후 음성 인식 재개
```

#### 2. 일시 정지/재개 시스템

```typescript
pause()              // 결제 모달이 열릴 때 메인 음성 인식 중지
resume()             // 결제 모달이 닫힐 때 음성 인식 재개
resumeWithGreeting() // 인사말과 함께 재개
isPausedRef          // 일시 정지 상태 기억
```

#### 3. 중복 처리 방지

```typescript
processedResponseId // 같은 AI 응답을 두 번 처리하지 않도록 방지
// 장바구니에 메뉴가 중복으로 추가되는 것을 방지
```

#### 4. 대화 기록 (Conversation History)

```typescript
conversationHistory // 사용자와 AI의 대화 내용 저장
// GPT가 이전 대화를 기억하여 맥락에 맞는 응답 생성
// 예: "이거 주세요" → 이전에 추천한 메뉴를 주문
```

#### 5. 한글 가격 읽기

```typescript
priceToKorean() // 50,000원 → "오만원"으로 변환
// TTS가 숫자를 자연스럽게 읽을 수 있도록 함
```

---

### 📊 데이터 흐름 예시

**사용자가 "불고기 덮밥 2개 주세요"라고 말했을 때:**

```
1. Web Speech API
   "불고기 덮밥 2개 주세요" (음성)
   ↓
   "불고기 덮밥 2개 주세요" (텍스트)

2. processUserInput()
   텍스트를 받아서 /api/chat으로 전송
   ↓

3. GPT-4 분석
   {
     "response_text": "네, 불고기 덮밥 2개를 장바구니에 담았습니다.",
     "action": "add_to_cart",
     "menu_ids": [1],
     "quantities": [2]
   }
   ↓

4. 화면 업데이트
   onAddToCart(불고기덮밥, 2) 실행
   장바구니에 추가됨
   ↓

5. TTS 재생
   "네, 불고기 덮밥 2개를 장바구니에 담았습니다."
   ↓

6. 다시 듣기 시작
   사용자의 다음 명령을 기다림
```

---

### 🔄 페이지 관리

**파일**: `app/page.tsx`

전체 페이지 흐름을 관리하는 메인 컴포넌트입니다.

#### 상태 관리

| 상태 | 설명 |
|------|------|
| `mode` | 현재 어떤 화면인지 ("faceRecognition", "selection", "touch", "voice") |
| `cartItems` | 장바구니에 담긴 메뉴들 |
| `detectedAge` | 얼굴 인식으로 감지된 나이 |

#### 페이지 전환 함수

| 함수 | 동작 |
|------|------|
| `handleAgeDetected()` | 얼굴 인식 완료 → 모드 선택으로 이동 |
| `handleSkipFaceRecognition()` | 건너뛰기 → 모드 선택으로 이동 |
| `handleSelectMode()` | 터치/음성 주문 선택 |
| `handleBack()` | 뒤로 가기 → 모드 선택으로 돌아감 |

---

### 🗂️ 주요 파일별 역할 요약

| 파일 경로 | 역할 |
|----------|------|
| `app/page.tsx` | 전체 흐름 관리 및 페이지 라우팅 |
| `components/FaceRecognition.tsx` | 얼굴 인식 화면 및 카메라 제어 |
| `components/ModeSelection.tsx` | 주문 방식 선택 화면 |
| `components/TouchOrderPage.tsx` | 터치 주문 전체 페이지 |
| `components/VoiceOrderPageV2.tsx` | 음성 주문 전체 페이지 |
| `components/CheckoutModal.tsx` | 결제 화면 및 결제 처리 |
| `hooks/useVoiceInteractionV2.ts` | 음성 주문 핵심 로직 (STT, AI 처리, TTS) |
| `hooks/useWebSpeechRecognition.ts` | Web Speech API 래퍼 |
| `app/api/chat/route.ts` | GPT-4 대화 처리 API |
| `app/api/tts/route.ts` | OpenAI TTS API |
| `app/api/face-detection/route.ts` | Face++ 얼굴 인식 API |
| `data/menu.ts` | 50개 메뉴 데이터 |

---

## 향후 개선 계획

- [ ] VAD 임계값 자동 조정
- [ ] 실제 결제 게이트웨이 연동
- [ ] 주문 히스토리 저장
- [ ] 다국어 지원
- [ ] 실제 메뉴 이미지 추가
- [ ] 관리자 대시보드
- [ ] 얼굴 인식 정확도 향상 (조도 자동 조정)

## 라이센스

MIT License
