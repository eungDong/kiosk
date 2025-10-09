import { AIConversationState, AIContext, MenuItem } from '@/types';
import { findMenuByName, getAllCategories, getSubCategories, getMenuBySubCategory } from './menuData';

// 음성 명령 파싱 및 상태 전환 로직

export function parseUserInput(input: string, context: AIContext): {
  intent: string;
  menuName?: string;
  quantity?: number;
  category?: string;
  subCategory?: string;
  userRequest?: string;
} {
  const lowerInput = input.toLowerCase().trim();

  // 메뉴 리스트 상태에서 메뉴 이름만 말하면 상세 설명으로 간주
  if (context.state === 'menu-list') {
    const menuName = extractMenuName(input);
    // 수량이나 주문 키워드가 없으면 상세 설명으로 간주
    const hasOrderKeyword = lowerInput.includes('주문') || lowerInput.includes('줘') || lowerInput.includes('개') || lowerInput.includes('장바구니');
    const hasQuantity = extractQuantity(input) !== undefined;

    if (menuName && !hasOrderKeyword && !hasQuantity) {
      return { intent: 'show_detail', menuName };
    }
  }

  // 메뉴보기 intent
  if (lowerInput.includes('메뉴') && (lowerInput.includes('보') || lowerInput.includes('보여') || lowerInput.includes('다시'))) {
    return { intent: 'show_menu' };
  }

  // 다시 말해줘 intent
  if (lowerInput.includes('다시') && (lowerInput.includes('말') || lowerInput.includes('들려') || lowerInput.includes('설명'))) {
    return { intent: 'repeat' };
  }

  // 뒤로가기 intent
  if (lowerInput.includes('뒤로') || lowerInput.includes('이전')) {
    return { intent: 'go_back' };
  }

  // 결제 intent
  if (lowerInput.includes('결제')) {
    return { intent: 'payment' };
  }

  // 추가 주문 intent (confirm-order 상태에서만)
  // payment-confirm 상태에서는 이 로직을 건너뛰고 OpenAI extractConfirmation 사용
  if (context.state === 'confirm-order') {
    if (lowerInput.includes('추가')) {
      return { intent: 'add_more' };
    }
  }

  // "아니오"는 결제로 진행 (confirm-order 상태에서만)
  if (context.state === 'confirm-order' && (lowerInput.includes('아니') || lowerInput.includes('아뇨'))) {
    return { intent: 'no_more' };
  }

  // 메뉴 빼기 intent - 주문보다 먼저 체크해야 함
  if (
    lowerInput.includes('빼') ||
    lowerInput.includes('삭제') ||
    lowerInput.includes('제거') ||
    lowerInput.includes('취소')
  ) {
    return { intent: 'remove_menu', userRequest: input };
  }

  // 상세 설명 요청 - 주문보다 먼저 체크해야 함
  if (
    lowerInput.includes('설명') ||
    lowerInput.includes('자세히') ||
    lowerInput.includes('알려') ||
    lowerInput.includes('정보') ||
    lowerInput.includes('어떤') ||
    lowerInput.includes('소개') ||
    lowerInput.includes('재료') ||
    lowerInput.includes('성분') ||
    lowerInput.includes('들어가')
  ) {
    // "주문" 키워드가 있으면 주문 의도로 간주
    if (!lowerInput.includes('주문')) {
      const menuName = extractMenuName(input);
      return { intent: 'show_detail', menuName };
    }
  }

  // 메뉴 주문 키워드 체크 - 서브카테고리보다 먼저 체크해야 함
  // "초코 쿠키 다섯 개 줘"가 "쿠키/빵류" 서브카테고리로 잘못 인식되는 것을 방지
  const hasOrderKeyword =
    lowerInput.includes('주문') ||
    lowerInput.includes('줘') ||
    lowerInput.includes('주세요') ||
    lowerInput.includes('개');

  // 주문 키워드가 있으면 메뉴 주문으로 처리 (서브카테고리 체크 건너뛰기)
  if (hasOrderKeyword) {
    return { intent: 'order_menu', userRequest: input };
  }

  // 서브카테고리 먼저 체크 (더 구체적인 입력 우선 처리)
  // 모든 카테고리의 서브카테고리를 검색
  const categories = getAllCategories();

  // 모든 서브카테고리를 수집하고 길이순으로 정렬 (긴 것부터 매칭)
  const allSubCategories: Array<{ category: string; subCategory: string }> = [];
  for (const category of categories) {
    const subCategories = getSubCategories(category);
    for (const subCategory of subCategories) {
      allSubCategories.push({ category, subCategory });
    }
  }

  // 길이가 긴 서브카테고리부터 매칭 (예: "한식 반찬류"가 "한식"보다 먼저 매칭됨)
  allSubCategories.sort((a, b) => b.subCategory.length - a.subCategory.length);

  // 서브카테고리 매칭 헬퍼 함수
  const matchSubCategory = (input: string, subCat: string): boolean => {
    const normalizedInput = input.replace(/\s+/g, '').replace(/\//g, '').replace(/요$/, ''); // "요" 제거
    const normalizedSubCat = subCat.toLowerCase().replace(/\s+/g, '').replace(/\//g, '');

    // "한식" 서브카테고리 특수 처리: "반찬"이나 "디저트" 키워드가 있으면 "한식"만으로는 매칭 안 됨
    if (subCat === '한식') {
      const lowerInput = input.toLowerCase();
      if (lowerInput.includes('반찬') || lowerInput.includes('디저트')) {
        return false; // "한식 반찬", "한식 디저트"는 "한식"이 아님
      }
    }

    // 완전 매칭 (양방향)
    if (normalizedInput.includes(normalizedSubCat) || normalizedSubCat.includes(normalizedInput)) {
      // "한식 반찬" -> "한식반찬류"에 포함되므로 매칭
      // 단, 너무 짧은 입력은 제외 (최소 3글자 이상)
      if (normalizedInput.length >= 3) {
        return true;
      }
    }

    // 슬래시로 구분된 부분 매칭 (예: "쿠키/빵류" -> "쿠키" 또는 "빵류")
    const parts = subCat.toLowerCase().split('/');
    for (const part of parts) {
      const normalizedPart = part.replace(/\s+/g, '');
      if (normalizedInput.includes(normalizedPart) && normalizedPart.length >= 2) {
        return true;
      }
    }

    // 원본 매칭 (공백 포함, 양방향)
    const lowerInput = input.toLowerCase().replace(/요$/, ''); // "요" 제거
    const lowerSubCat = subCat.toLowerCase();
    if (lowerInput.includes(lowerSubCat) || lowerSubCat.includes(lowerInput)) {
      if (input.trim().length >= 3) {
        return true;
      }
    }

    return false;
  };

  // subcategory-selection 상태에서는 현재 카테고리의 서브카테고리만 체크
  if (context.state === 'subcategory-selection' && context.currentCategory) {
    const subCategories = getSubCategories(context.currentCategory);
    for (const subCategory of subCategories) {
      if (matchSubCategory(lowerInput, subCategory)) {
        return { intent: 'select_subcategory', subCategory, category: context.currentCategory };
      }
    }
  }

  // 전체 서브카테고리 검색 (category-selection 상태이거나 위에서 매칭 실패한 경우)
  for (const { category, subCategory } of allSubCategories) {
    if (matchSubCategory(lowerInput, subCategory)) {
      // 서브카테고리를 직접 말한 경우, 카테고리도 함께 반환
      return { intent: 'select_subcategory', subCategory, category };
    }
  }

  // 카테고리 선택 (서브카테고리가 없을 때만)
  // 단, 서브카테고리와 겹치지 않는지 확인
  for (const category of categories) {
    if (lowerInput.includes(category.toLowerCase())) {
      // "한식 반찬류", "한식 디저트" 등 서브카테고리가 이미 매칭되지 않았는지 확인
      // "반찬", "디저트"가 함께 있으면 서브카테고리이므로 스킵
      if (category === '한식') {
        if (lowerInput.includes('반찬') || lowerInput.includes('디저트')) {
          continue; // 서브카테고리로 처리해야 하므로 스킵
        }
      }
      if (category === '디저트') {
        if (lowerInput.includes('한식')) {
          continue; // "한식 디저트"는 서브카테고리이므로 스킵
        }
      }
      return { intent: 'select_category', category };
    }
  }

  // 결제 방식 선택은 OpenAI extractPaymentMethod로 처리 (더 유연한 인식)
  // payment-selection 상태에서는 page.tsx의 default 케이스에서 extractPaymentMethod 호출

  // 메뉴 이름이 있으면 주문으로 처리
  const menuName = extractMenuName(input);
  if (menuName) {
    return { intent: 'order_menu', userRequest: input };
  }

  // 메뉴 추천 요청 감지
  if (
    lowerInput.includes('추천') ||
    lowerInput.includes('뭐 먹') ||
    lowerInput.includes('어떤') ||
    lowerInput.includes('배') ||
    lowerInput.includes('아프') ||
    lowerInput.includes('건강') ||
    lowerInput.includes('다이어트') ||
    lowerInput.includes('맵') ||
    lowerInput.includes('달') ||
    lowerInput.includes('짜') ||
    lowerInput.includes('좋을까')
  ) {
    return { intent: 'menu_recommendation', userRequest: input };
  }

  // 알 수 없는 입력
  return { intent: 'unknown' };
}

// 메뉴 이름 추출
function extractMenuName(input: string): string | undefined {
  // 간단한 휴리스틱: 메뉴 데이터와 매칭
  const menu = findMenuByName(input);
  return menu?.name;
}

// 여러 메뉴 추출 (export)
export function extractMultipleMenus(input: string): Array<{ name: string; quantity: number }> {
  const menus: Array<{ name: string; quantity: number }> = [];

  // "그리고", "하고", "," 등으로 분리
  const separators = /그리고|하고|,|와|랑/g;
  const parts = input.split(separators).map(part => part.trim());

  for (const part of parts) {
    const menuName = extractMenuName(part);
    if (menuName) {
      const quantity = extractQuantity(part) || 1;
      menus.push({ name: menuName, quantity });
    }
  }

  return menus;
}

// 수량 추출
function extractQuantity(input: string): number | undefined {
  const numbers = input.match(/(\d+)/);
  if (numbers) {
    return parseInt(numbers[0], 10);
  }

  // 한글 숫자 변환
  const koreanNumbers: { [key: string]: number } = {
    한: 1,
    하나: 1,
    일: 1,
    두: 2,
    둘: 2,
    이: 2,
    세: 3,
    셋: 3,
    삼: 3,
    네: 4,
    넷: 4,
    사: 4,
    다섯: 5,
    오: 5,
    여섯: 6,
    육: 6,
    일곱: 7,
    칠: 7,
    여덟: 8,
    팔: 8,
    아홉: 9,
    구: 9,
    열: 10,
  };

  for (const [korean, num] of Object.entries(koreanNumbers)) {
    if (input.includes(korean)) {
      return num;
    }
  }

  return undefined;
}

// 상태에 따른 응답 메시지 생성
export function generateResponse(state: AIConversationState, context: AIContext): string {
  switch (state) {
    case 'welcome':
      return '안녕하세요! 한식, 양식, 중식, 일식, 패스트푸드, 사이드, 디저트 메뉴가 준비되어 있습니다. 주문하실 메뉴를 바로 말씀하시거나, 메뉴를 먼저 보시려면 "메뉴보기"라고 해주세요.';

    case 'waiting-for-menu-or-order':
      return '주문하실 메뉴를 말씀하시거나, "메뉴보기"를 선택해주세요.';

    case 'category-selection':
      // 짧은 버전과 긴 버전 구분 (context.shortVersion 사용)
      if (context.shortVersion) {
        return '메인 메뉴는 한식, 양식, 중식, 일식, 패스트푸드가 있고요, 사이드는 감자류, 치킨류, 빵과 튀김, 한식 반찬류, 가벼운 스낵이 있습니다. 디저트는 케이크, 아이스크림, 빙수, 한식 디저트, 쿠키와 빵, 음료가 있어요. 어떤 카테고리로 하시겠어요?';
      }
      return '메인 메뉴로는 한식, 양식, 중식, 일식, 패스트푸드가 있어 배고플 때 추천드립니다. 사이드로는 감자류, 치킨류, 빵과 튀김, 한식 반찬류, 가벼운 스낵이 준비되어 있습니다. 디저트는 케이크, 아이스크림, 빙수, 한식 디저트, 쿠키와 빵, 음료가 있어, 후식으로 추천드립니다. 어떤 카테고리를 보시겠어요? 음성 안내를 다시 들으시려면 "다시 알려줘" 라고 말씀해줏세요.';

    case 'subcategory-selection':
      if (context.currentCategory) {
        const subCategories = getSubCategories(context.currentCategory);
        return `${context.currentCategory}에는 ${subCategories.join(', ')}가 있습니다. 어떤 메뉴를 보시겠어요? 뒤로 가시려면 "뒤로가기"라고 해주세요.`;
      }
      return '카테고리를 선택해주세요.';

    case 'menu-list':
      if (context.currentCategory && context.currentSubCategory) {
        const menuItems = getMenuBySubCategory(context.currentCategory, context.currentSubCategory);
        const menuNames = menuItems.map((item) => item.name).join(', ');
        return `${menuNames}가 있습니다. 자세한 정보가 필요하시면 메뉴 이름과 함께 "설명해줘"라고 하시고, 주문은 "짬뽕 3개줘" 처럼 메뉴명 및 수량으로 말씀해주세요.`;
      }
      return '메뉴를 선택해주세요.';

    case 'menu-detail':
      if (context.currentMenuItem) {
        const item = context.currentMenuItem;
        return `${item.name}은 ${item.calories}칼로리이고, 알레르기 성분은 ${item.allergies.join(', ')}입니다. 가격은 ${item.price?.toLocaleString()}원이에요.`;
      }
      return '메뉴 정보를 불러올 수 없습니다.';

    case 'confirm-order':
      return '결제 하시겠어요? 결제하시려면 "결제하기", 메뉴 추가는 메뉴 이름과 수량을, 빼시려면 "짬뽕 3개 빼줘" 처럼 빼시려는 메뉴명과 수량을 이야기 해주세요. 만약 메뉴를 다시 보시려면 "뒤로가기" 를 외쳐주세요.';

    case 'add-more-items':
      return '추가하실 메뉴와 수량을 말씀해주시거나, 메뉴를 보시려면 "메뉴보기"라고 해주세요.';

    case 'payment-selection':
      return '카드, 현금, 쿠폰 중에서 결제 방식을 선택해주세요. 메뉴 추가는 "뒤로가기"로 돌아가시면 됩니다.';

    case 'payment-confirm':
      return `${context.lastUserInput} 결제 맞으시죠? 맞으시면 "예", 다시 선택하시려면 "아니오"라고 해주세요.`;

    default:
      return '다시 말씀해주세요.';
  }
}

// 메뉴 상세 설명 생성
export function generateMenuDescription(menuItem: MenuItem): string {
  const allergiesText = menuItem.allergies.length > 0 ? menuItem.allergies.join(', ') : '없음';

  // 간단한 설명 생성 (음성 안내용)
  let description = `${menuItem.name}에 대해 자세히 설명드리겠습니다. `;

  // 메뉴 설명
  if (menuItem.description) {
    description += `${menuItem.description} `;
  }

  // 재료 정보
  if (menuItem.ingredients && menuItem.ingredients.length > 0) {
    description += `주요 재료는 ${menuItem.ingredients.join(', ')}입니다. `;
  }

  // 칼로리 정보
  description += `칼로리는 ${menuItem.calories}킬로칼로리이며, `;

  // 가격 정보
  description += `가격은 ${menuItem.price?.toLocaleString()}원입니다. `;

  // 알레르기 정보
  description += `알레르기 성분은 ${allergiesText}이 포함되어 있습니다. `;

  // 추천 대상
  if (menuItem.recommendedFor && menuItem.recommendedFor.length > 0) {
    description += `이 메뉴는 ${menuItem.recommendedFor.join(', ')}께 추천드립니다. `;
  }

  // 비추천 대상
  if (menuItem.notRecommendedFor && menuItem.notRecommendedFor.length > 0) {
    description += `다만 ${menuItem.notRecommendedFor.join(', ')}께는 권장하지 않습니다. `;
  }

  return description;
}
