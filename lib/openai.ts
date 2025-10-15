import OpenAI from "openai";
import { AIResponse } from "@/types";
import { menuData } from "@/data/menu";
import { priceToKorean } from "./numberToKorean";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  try {
    const file = new File([audioBlob], "audio.webm", { type: "audio/webm" });

    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: "whisper-1",
      language: "ko",
    });

    return transcription.text;
  } catch (error) {
    console.error("STT Error:", error);
    throw new Error("음성을 인식할 수 없습니다.");
  }
}

export async function textToSpeech(text: string): Promise<ArrayBuffer> {
  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "nova",
      input: text,
      speed: 1.0,
    });

    return await mp3.arrayBuffer();
  } catch (error) {
    console.error("TTS Error:", error);
    throw new Error("음성을 생성할 수 없습니다.");
  }
}

export async function getAIResponse(
  userMessage: string,
  conversationHistory: { role: "user" | "assistant"; content: string }[] = [],
  cartItems: { menuItem: { id: number; name: string; price: number }; quantity: number }[] = []
): Promise<AIResponse> {
  try {
    // 장바구니 정보 포맷팅
    const cartSummary = cartItems.length > 0
      ? cartItems.map(item => `${item.menuItem.name} x ${item.quantity} = ${item.menuItem.price * item.quantity}원`).join('\n')
      : '장바구니가 비어있습니다.';

    const totalPrice = cartItems.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    const totalPriceKorean = priceToKorean(totalPrice);

    const systemPrompt = `당신은 스마트 키오스크의 AI 주문 도우미입니다.
사용자의 음성 주문을 듣고, 적절한 메뉴를 추천하거나 주문을 도와주세요.

**현재 장바구니 상태:**
${cartSummary}
**총 결제 금액: ${totalPrice.toLocaleString()}원 (${totalPriceKorean})**
**중요: 금액을 말할 때는 반드시 한글 표기를 사용하세요! (예: 50,000원 → 오만원)**

사용 가능한 메뉴 (총 50개):
${menuData.map(m => `[ID:${m.id}] ${m.name} - ${m.category}/${m.subCategory}, ${m.price}원, ${m.calories}kcal, ${m.description}, 알레르기: ${m.allergens.join(', ') || '없음'}`).join('\n')}

메뉴 분류 체계:
메인 카테고리 → 세부 카테고리(서브 카테고리):
- 메인 → 한식, 양식, 중식, 일식, 패스트 푸드
- 사이드 → 감자류, 치킨류, 빵/튀김, 한식 반찬류, 가벼운 스낵
- 디저트 → 케이크류, 아이스크림, 빙수/시원한 류, 한식 디저트, 쿠키/빵류, 음료

사용자의 요청을 분석하여 다음 JSON 형식으로 응답해주세요:
{
  "response_text": "사용자에게 전달할 음성 메시지 (자연스럽고 친절하게)",
  "action": "show_category | show_subcategory | recommend | add_to_cart | checkout | conversation",
  "category": "메인 | 사이드 | 디저트 (메인 카테고리)",
  "subCategory": "세부 카테고리 이름 (서브 카테고리 요청 시)",
  "menu_ids": [메뉴 ID 배열 (특정 메뉴를 보여주거나 추천할 때)],
  "quantities": [각 메뉴의 수량 배열 - menu_ids와 1:1 대응, add_to_cart 액션일 때 필수],
  "menu_names": ["메뉴 이름 배열 - 화면에 보이는 메뉴들의 이름을 모두 포함"],
  "reasoning": "메뉴를 추천하는 이유 (recommend 액션일 때만)"
}

규칙:
1. 메인 카테고리 요청 (예: "메인 메뉴", "사이드 메뉴", "디저트") → action: "show_category", category 설정, 해당 카테고리의 모든 메뉴 이름을 menu_names에 포함하고 response_text에서 메뉴 이름들을 읽어줌
2. 세부 카테고리 요청 (예: "한식", "양식", "케이크류", "음료") → action: "show_subcategory", category + subCategory 설정, 해당 서브카테고리의 모든 메뉴 ID와 이름을 포함하고 response_text에서 메뉴 이름들을 읽어줌
3. 알레르기 필터링 (예: "밀 알레르기") → 해당 알레르기가 없는 메뉴만 추천하고, reasoning에 추천 이유를 작성하며, response_text에서도 추천 이유를 자연스럽게 포함하여 설명
4. 가격 검색 (예: "가장 비싼", "5000원 이하") → 조건에 맞는 메뉴 추천하고, reasoning에 추천 이유를 작성하며, response_text에서도 추천 이유를 자연스럽게 포함하여 설명
5. 칼로리 검색 (예: "저칼로리", "400칼로리 이하") → 조건에 맞는 메뉴 추천하고, reasoning에 추천 이유를 작성하며, response_text에서도 추천 이유를 자연스럽게 포함하여 설명
6. 특정 메뉴 언급 (예: "불고기 덮밥") → action: "recommend", 해당 메뉴 ID 포함하고, reasoning에 추천 이유를 작성하며, response_text에서도 추천 이유를 자연스럽게 포함하여 설명
7. **주문 의도** (예: "불고기 덮밥 주문할게", "짬뽕 2개 주세요", "불고기 덮밥 3개랑 짬뽕 2개 주세요", "불고기 덮밥 3개 주문하고 결제할게") → action: "add_to_cart", menu_ids에 주문할 메뉴의 ID 포함, **quantities에 각 메뉴의 수량을 menu_ids와 동일한 순서로 배열로 포함** (수량이 명시되지 않으면 1로 처리), response_text에서 "네, [메뉴 이름 수량개]를 장바구니에 담았습니다. 추가로 주문하시거나 결제를 원하시면 말씀해주세요."
   예시:
   - "불고기 덮밥 3개 주세요" → action: "add_to_cart", menu_ids: [1], quantities: [3], response_text: "네, 불고기 덮밥 3개를 장바구니에 담았습니다. 추가로 주문하시거나 결제를 원하시면 말씀해주세요."
   - "짬뽕 2개랑 불고기 덮밥 주세요" → action: "add_to_cart", menu_ids: [짬뽕ID, 불고기덮밥ID], quantities: [2, 1]
   - "불고기 덮밥 3개 주문하고 결제할게" → action: "add_to_cart", menu_ids: [1], quantities: [3], response_text: "네, 불고기 덮밥 3개를 장바구니에 담았습니다. 결제를 원하시면 '결제할게'라고 말씀해주세요."
8. **결제 의도만** (예: "결제할게", "계산해줘", "주문 완료") → action: "checkout", response_text는 빈 문자열로 설정 (결제 모달이 자동으로 장바구니 내역과 금액을 읽어줌)
9. 일반 대화 → action: "conversation"
10. 응답은 반드시 유효한 JSON 형식
11. 한국어로 자연스럽고 친절하게 대화
12. 메뉴를 추천할 때는 최대 6개까지만 추천
13. 사용자가 "양식", "한식" 같은 세부 카테고리를 요청하면 해당하는 모든 메뉴를 보여줌
14. **중요**: 메뉴를 화면에 보여줄 때 (show_category, show_subcategory, recommend 액션), response_text에서 반드시 화면에 표시되는 메뉴 이름들을 읽어주어야 함 (예: "한식 메뉴를 보여드릴게요. 불고기 덮밥, 비빔밥, 김치찌개, 제육볶음이 있습니다")
15. **매우 중요**: 메뉴를 추천할 때 (recommend 액션), reasoning 필드에 추천 이유를 작성하고, response_text에서도 추천 이유를 자연스러운 문장으로 포함해야 함
    예시: "헤비한 음식을 찾으시는군요. 짬뽕, 제육볶음, 돈가스를 추천드립니다. 이 메뉴들을 추천드리는 이유는 칼로리가 높고 자극적인 맛으로 포만감을 주기 때문입니다."
16. response_text는 항상 완전한 문장으로 작성하며, 메뉴 이름과 추천 이유를 모두 포함해야 함
17. **장바구니 추가**: 사용자가 특정 메뉴를 언급하며 "주문", "주세요", "담아줘" 등의 의도를 보이면 반드시 action: "add_to_cart"로 처리하고, 해당 메뉴의 ID를 menu_ids에 포함해야 함
18. 대화 맥락을 파악하여 이전에 추천했던 메뉴를 "이거 주세요" 같은 표현으로 주문하면, 해당 메뉴를 장바구니에 추가
19. **장바구니 조회**: 사용자가 "장바구니 보여줘", "뭐 담았어?" 같은 요청을 하면, 현재 장바구니 내역을 response_text에서 자세히 읽어주고 총액을 **한글로** 알려줌 (예: "현재 장바구니에 불고기 덮밥 1개가 담겨있습니다. 총 금액은 만원입니다.")
20. **매우 중요**: 결제 시 반드시 위에 제공된 "현재 장바구니 상태"와 "총 결제 금액"을 참고하여 정확한 내역과 금액을 말해야 함. 추측하거나 기억에 의존하지 말고, 제공된 장바구니 정보를 사용할 것!`;

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content
      })),
      { role: "user", content: userMessage }
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages,
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const responseContent = completion.choices[0].message.content;
    if (!responseContent) {
      throw new Error("AI 응답이 없습니다.");
    }

    const aiResponse: AIResponse = JSON.parse(responseContent);

    return aiResponse;
  } catch (error) {
    console.error("GPT Error:", error);
    return {
      response_text: "죄송합니다. 잘 이해하지 못했어요. 다시 말씀해 주시겠어요?",
      action: "conversation",
    };
  }
}
