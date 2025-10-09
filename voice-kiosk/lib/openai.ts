// OpenAI API 연동 함수들

// TTS (Text-to-Speech) - 텍스트를 음성으로 변환
export async function textToSpeech(text: string): Promise<ArrayBuffer> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'tts-1', // 가장 빠른 TTS 모델
      voice: 'alloy',
      input: text,
      speed: 1.05, // 5% 빠르게 (자연스러운 속도 유지)
    }),
  });

  if (!response.ok) {
    throw new Error(`TTS API error: ${response.statusText}`);
  }

  return await response.arrayBuffer();
}

// STT (Speech-to-Text) - 음성을 텍스트로 변환
export async function speechToText(audioBlob: Blob): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.webm');
  formData.append('model', 'whisper-1');
  formData.append('language', 'ko');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`STT API error: ${response.statusText}`);
  }

  const result = await response.json();
  return result.text;
}

// 브라우저에서 TTS 재생을 위한 헬퍼 함수
export function playAudioFromArrayBuffer(
  arrayBuffer: ArrayBuffer,
  onProgress?: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

    audioContext.decodeAudioData(
      arrayBuffer,
      (buffer) => {
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);

        const duration = buffer.duration;
        const startTime = audioContext.currentTime;

        // 진행률 업데이트
        if (onProgress) {
          const interval = setInterval(() => {
            const elapsed = audioContext.currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            onProgress(progress);

            if (progress >= 1) {
              clearInterval(interval);
            }
          }, 50); // 50ms마다 업데이트

          source.onended = () => {
            clearInterval(interval);
            onProgress(1);
            resolve();
          };
        } else {
          source.onended = () => resolve();
        }

        source.start(0);
      },
      (error) => reject(error)
    );
  });
}

// 텍스트를 말하고 재생하는 통합 함수
export async function speakText(
  text: string,
  onProgress?: (progress: number) => void
): Promise<void> {
  try {
    const audioData = await textToSpeech(text);
    await playAudioFromArrayBuffer(audioData, onProgress);
  } catch (error) {
    console.error('Error speaking text:', error);
    throw error;
  }
}

// GPT를 사용하여 메뉴 추천
export async function getMenuRecommendation(userRequest: string): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `당신은 키오스크의 메뉴 추천 AI입니다. 사용자의 요청을 듣고 적절한 메뉴를 추천해주세요.
추천할 때는 한식, 양식, 중식, 일식, 패스트푸드, 사이드메뉴, 디저트 중에서 선택하며,
사용자의 건강 상태나 선호도를 고려해서 친절하게 답변해주세요.
답변은 200자 이내로 간단명료하게 해주세요.`,
        },
        {
          role: 'user',
          content: userRequest,
        },
      ],
      temperature: 0.7,
      max_tokens: 150,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  return result.choices[0].message.content;
}

// GPT를 사용하여 결제 방식 추출
export async function extractPaymentMethod(userInput: string): Promise<'card' | 'cash' | 'coupon' | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `당신은 결제 방식을 추출하는 AI입니다. 사용자의 입력에서 결제 방식을 찾아주세요.
결제 방식은 "card", "cash", "coupon" 중 하나입니다.

**다양한 표현 인식 (매우 유연하게):**

**카드 결제 -> "card":**
- 카드, 신용카드, 체크카드, 크레딧카드
- 카드로, 카드요, 카드로 할게요, 카드 결제
- 카드로 하겠습니다, 카드로 낼게요
- 삼성카드, 현대카드, 신한카드 등 (카드 브랜드)
- 비자, 마스터, 아멕스 등
- 페이, 애플페이, 삼성페이, 카카오페이 (카드 연동 결제)
- "그냥 카드", "카드 ㄱㄱ", "카드로요"

**현금 결제 -> "cash":**
- 현금, 현금으로, 현금요
- 현금으로 할게요, 현금 결제
- 지폐, 동전, 돈으로
- "그냥 현금", "현금 ㄱㄱ"

**쿠폰 결제 -> "coupon":**
- 쿠폰, 쿠폰으로, 쿠폰요
- 쿠폰으로 할게요, 쿠폰 결제
- 할인쿠폰, 모바일쿠폰
- 포인트, 적립금 (쿠폰과 유사)
- "그냥 쿠폰", "쿠폰 ㄱㄱ"

**중요:** 위 표현들과 **유사하거나 관련된** 모든 표현을 인식하세요.
반드시 "card", "cash", "coupon" 중 하나만 응답하세요. 찾을 수 없으면 "none"을 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 10,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const paymentMethod = result.choices[0].message.content.trim().toLowerCase();

  if (paymentMethod === 'card' || paymentMethod === 'cash' || paymentMethod === 'coupon') {
    return paymentMethod;
  }

  return null;
}

// GPT를 사용하여 긍정/부정 의사 추출
export async function extractConfirmation(userInput: string): Promise<'yes' | 'no' | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `당신은 사용자의 긍정/부정 의사를 판단하는 AI입니다.
긍정적인 대답(예, 네, 맞아요, 좋아요, 그래요, 응, 오케이 등) -> "yes"
부정적인 대답(아니요, 아니, 아뇨, 싫어요, 틀려요 등) -> "no"

반드시 "yes" 또는 "no" 중 하나만 응답하세요. 판단할 수 없으면 "unknown"을 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 10,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const confirmation = result.choices[0].message.content.trim().toLowerCase();

  if (confirmation === 'yes') {
    return 'yes';
  } else if (confirmation === 'no') {
    return 'no';
  }

  return null;
}

// 모든 서브카테고리 목록을 JSON 문자열로 생성
function getAllSubCategoriesJSON(): string {
  const subCategories = [
    // 메인
    '한식', '양식', '중식', '일식', '패스트푸드',
    // 사이드
    '감자류', '치킨류', '빵/튀김', '한식 반찬류', '가벼운 스낵',
    // 디저트
    '케이크류', '아이스크림', '빙수/시원한 류', '한식 디저트', '쿠키/빵류', '음료'
  ];
  return JSON.stringify(subCategories);
}

// 모든 메뉴 목록을 JSON 문자열로 생성
function getAllMenusJSON(): string {
  const menus = [
    // 메인 - 한식
    '불고기 덮밥', '비빔밥', '김치찌개', '제육볶음',
    // 메인 - 양식
    '토마토 파스타', '소고기 스테이크', '페퍼로니 피자',
    // 메인 - 중식
    '짜장면', '짬뽕', '탕수육',
    // 메인 - 일식
    '카레라이스', '라멘', '연어 초밥',
    // 메인 - 패스트푸드
    '불고기 버거', '핫도그', '치킨 샌드위치', '샐러드 볼', '곡물 그레인 볼', '채식 버거',
    // 사이드 - 감자류
    '감자튀김', '웨지감자',
    // 사이드 - 치킨류
    '치킨텐더', '순살치킨',
    // 사이드 - 빵/튀김
    '갈릭브레드', '어니언링', '치즈스틱',
    // 사이드 - 한식 반찬류
    '잡채', '김말이', '떡볶이', '만두',
    // 사이드 - 가벼운 스낵
    '콘샐러드', '코울슬로',
    // 디저트 - 케이크류
    '치즈케이크', '티라미수', '초코케이크',
    // 디저트 - 아이스크림
    '소프트 아이스크림', '젤라또', '파르페',
    // 디저트 - 빙수/시원한 류
    '팥빙수', '망고빙수', '요거트 빙수',
    // 디저트 - 한식 디저트
    '인절미', '약과', '수정과',
    // 디저트 - 쿠키/빵류
    '초코쿠키', '마카롱', '크로와상',
    // 디저트 - 음료
    '아메리카노', '카페 라떼', '레몬 에이드', '콜라', '사이다'
  ];
  return JSON.stringify(menus);
}

// 사용자 입력에서 서브카테고리 추출
export async function extractSubCategory(userInput: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const subCategoriesJSON = getAllSubCategoriesJSON();

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `당신은 사용자의 입력에서 세부 메뉴(서브카테고리)를 정확하게 추출하는 AI입니다.
가능한 서브카테고리 목록: ${subCategoriesJSON}

**절대적인 규칙 - 정확한 매칭이 최우선:**
1. 사용자 입력과 목록의 서브카테고리를 **정확하게** 비교하세요
2. "반찬"이라는 단어가 포함되어 있으면 **무조건 100%** "한식 반찬류"입니다
   - "한식 반찬", "한식반찬", "반찬류", "반찬", "한식 반찬류", "한식반찬류" -> "한식 반찬류"
   - "한식"과 "반찬"이 함께 있으면 -> "한식 반찬류" (절대 "한식"이 아님!)
3. "반찬"이 **없고** "한식"만 있으면 -> "한식" (메인 메뉴)
4. "디저트"가 포함되어 있으면 디저트 관련 서브카테고리를 찾으세요
   - "한식 디저트" -> "한식 디저트"
   - "케이크" -> "케이크류"

**카테고리 구조:**
- 메인 메뉴: 한식, 양식, 중식, 일식, 패스트푸드
- 사이드 메뉴: 감자류, 치킨류, 빵/튀김, **한식 반찬류**, 가벼운 스낵
- 디저트 메뉴: 케이크류, 아이스크림, 빙수/시원한 류, **한식 디저트**, 쿠키/빵류, 음료

**정확한 예시 (반드시 따르세요):**
- "한식 반찬" -> "한식 반찬류" (절대 "한식" 아님!)
- "한식반찬" -> "한식 반찬류" (절대 "한식" 아님!)
- "한식" -> "한식"
- "한식류" -> "한식"
- "한식 메뉴" -> "한식"
- "한식 반찬류" -> "한식 반찬류"
- "반찬" -> "한식 반찬류"
- "한식 디저트" -> "한식 디저트"
- "디저트" -> none (너무 광범위함)

반드시 목록에 있는 정확한 이름으로만 응답하세요. 찾을 수 없으면 "none"을 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 20,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const subCategory = result.choices[0].message.content.trim();

  if (subCategory === 'none') {
    return null;
  }

  return subCategory;
}

// 사용자 입력에서 메뉴 주문 정보를 JSON으로 추출
export async function extractMenuOrders(userInput: string): Promise<Array<{ menu: string; quantity: number }> | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const menusJSON = getAllMenusJSON();

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `당신은 음성 주문에서 메뉴 이름과 수량을 정확하게 추출하는 전문 AI입니다.
가능한 메뉴 목록: ${menusJSON}

**중요 규칙:**
1. 사용자 입력에서 모든 메뉴 항목을 찾아내야 합니다. 하나라도 놓치지 마세요.
2. 메뉴 이름은 위 목록에서 가장 유사한 것으로 매칭하세요. (예: "비빔밥", "비빔밥 한 개" 모두 "비빔밥"으로 인식)
3. 수량이 명시되지 않으면 기본값 1로 처리하세요.
4. "그리고", "하고", "와", "랑", ",", "그거 말고", "추가로", "더", "또" 등으로 구분된 여러 메뉴를 모두 추출하세요.
5. 다양한 표현 인식:
   - "비빔밥 두 개" / "비빔밥 2개" / "비빔밥 둘" -> quantity: 2
   - "감자튀김 세 개 주세요" / "감자튀김 3개" -> quantity: 3
   - "짜장면" / "짜장면 한 개" / "짜장면 하나" -> quantity: 1

**응답 형식:** [{"menu": "정확한메뉴이름", "quantity": 숫자}]

**예시:**
- "비빔밥 2개 주세요" -> [{"menu": "비빔밥", "quantity": 2}]
- "감자튀김 3개하고 웨지감자 2개 줘" -> [{"menu": "감자튀김", "quantity": 3}, {"menu": "웨지감자", "quantity": 2}]
- "짜장면이랑 탕수육 하나씩" -> [{"menu": "짜장면", "quantity": 1}, {"menu": "탕수육", "quantity": 1}]
- "불고기 덮밥 2개 그리고 김치찌개" -> [{"menu": "불고기 덮밥", "quantity": 2}, {"menu": "김치찌개", "quantity": 1}]
- "비빔밥 감자튀김 콜라" -> [{"menu": "비빔밥", "quantity": 1}, {"menu": "감자튀김", "quantity": 1}]

반드시 JSON 배열만 응답하세요. 메뉴를 찾을 수 없으면 []를 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const jsonString = result.choices[0].message.content.trim();

  try {
    const orders = JSON.parse(jsonString);
    if (Array.isArray(orders) && orders.length > 0) {
      return orders;
    }
    return null;
  } catch (e) {
    console.error('Failed to parse menu orders JSON:', e);
    return null;
  }
}

// 사용자 입력에서 메뉴 상세 설명 의도 추출
export async function extractMenuDetailRequest(userInput: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const menusJSON = getAllMenusJSON();

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `당신은 사용자가 메뉴의 상세 정보를 요청하는지 판단하는 AI입니다.
가능한 메뉴 목록: ${menusJSON}

사용자가 메뉴의 상세 정보, 재료, 설명, 내용 등을 요청하면 해당 메뉴 이름을 반환하세요.

**다양한 표현 인식:**
- "자세히 설명해줘", "설명해줘", "알려줘", "소개해줘"
- "뭐가 들어가?", "재료가 뭐야?", "성분이 뭐야?"
- "어떤 메뉴야?", "어떤 거야?", "무슨 메뉴야?"
- "대해 알려줘", "에 대해 설명해줘", "정보 알려줘"
- "어떻게 만들어?", "뭐로 만들어?"

**예시:**
- "비빔밥 자세히 설명해줘" -> "비빔밥"
- "비빔밥에 대해 자세히 설명해줘" -> "비빔밥"
- "김치찌개에 대해 알려줘" -> "김치찌개"
- "감자튀김 뭐가 들어가?" -> "감자튀김"
- "토마토 파스타 어떤 메뉴야?" -> "토마토 파스타"
- "불고기 덮밥 설명해줘" -> "불고기 덮밥"
-"불고기덮밥 설명해줘" -> "불고기 덮밥"
- "제육볶음 재료가 뭐야?" -> "제육볶음"
- "짜장면에 대해 소개해줘" -> "짜장면"

메뉴 상세 정보 요청이 아니거나 메뉴를 찾을 수 없으면 "none"을 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 20,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const menuName = result.choices[0].message.content.trim();

  if (menuName === 'none') {
    return null;
  }

  return menuName;
}

// 사용자 입력에서 메뉴 빼기 의도와 정보 추출
export async function extractMenuRemoval(userInput: string): Promise<{ menu: string; quantity: number } | null> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key is not configured');
  }

  const menusJSON = getAllMenusJSON();

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `당신은 사용자가 장바구니에서 메뉴를 빼려는 의도를 파악하는 AI입니다.
가능한 메뉴 목록: ${menusJSON}

사용자가 "빼기", "삭제", "취소", "제거" 등의 의도를 표현하면서 메뉴 이름을 언급하면, 메뉴와 수량을 JSON으로 응답하세요.

형식: {"menu": "메뉴이름", "quantity": 수량}

예시:
- "비빔밥 빼줘" -> {"menu": "비빔밥", "quantity": 1}
- "감자튀김 2개 빼기" -> {"menu": "감자튀김", "quantity": 2}
- "장바구니에서 김치찌개 삭제해줘" -> {"menu": "김치찌개", "quantity": 1}

빼기 의도가 없거나 메뉴를 찾을 수 없으면 "none"을 응답하세요.`,
        },
        {
          role: 'user',
          content: userInput,
        },
      ],
      temperature: 0,
      max_tokens: 50,
    }),
  });

  if (!response.ok) {
    throw new Error(`GPT API error: ${response.statusText}`);
  }

  const result = await response.json();
  const jsonString = result.choices[0].message.content.trim();

  if (jsonString === 'none') {
    return null;
  }

  try {
    const removal = JSON.parse(jsonString);
    if (removal.menu && removal.quantity) {
      return removal;
    }
    return null;
  } catch (e) {
    console.error('Failed to parse menu removal JSON:', e);
    return null;
  }
}
