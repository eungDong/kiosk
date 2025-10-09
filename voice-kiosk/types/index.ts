// 메뉴 타입 정의
export interface MenuItem {
  category: string;           // 메인, 사이드, 디저트
  subCategory: string;        // 한식, 양식, 중식, 일식, 패스트푸드 등
  name: string;               // 메뉴명
  calories: number;           // 칼로리
  allergies: string[];        // 알레르기 정보
  price?: number;             // 가격 (추가 가능)
  description?: string;       // 메뉴 설명 (추가 가능)
  image?: string;             // 이미지 경로
  ingredients?: string[];     // 재료 정보
  recommendedFor?: string[];  // 추천 대상
  notRecommendedFor?: string[]; // 비추천 대상
}

// 장바구니 아이템
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

// 주문 타입
export type OrderType = 'dine-in' | 'takeout';

// 결제 방식
export type PaymentMethod = 'card' | 'cash' | 'coupon';

// 주문 상태
export interface Order {
  orderNumber: string;
  orderType: OrderType;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  totalAmount: number;
  timestamp: Date;
}

// AI 대화 상태
export type AIConversationState =
  | 'welcome'                    // 초기 환영
  | 'waiting-for-menu-or-order'  // 메뉴보기 or 주문하기 대기
  | 'processing-order'           // 주문 처리 중
  | 'confirm-order'              // 주문 확인
  | 'add-more-items'             // 추가 주문 여부
  | 'category-selection'         // 카테고리 선택
  | 'subcategory-selection'      // 세부 카테고리 선택
  | 'menu-list'                  // 메뉴 리스트 보기
  | 'menu-detail'                // 메뉴 상세보기
  | 'payment-selection'          // 결제 방식 선택
  | 'payment-confirm'            // 결제 확인
  | 'complete';                  // 주문 완료

// AI 컨텍스트
export interface AIContext {
  state: AIConversationState;
  currentCategory?: string;
  currentSubCategory?: string;
  currentMenuItem?: MenuItem;
  lastUserInput?: string;
  retryCount: number;
  shortVersion?: boolean;  // 짧은 버전 안내 사용 여부
}
