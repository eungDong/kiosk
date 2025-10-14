export type Category = "메인" | "사이드" | "디저트";

export type SubCategory =
  | "한식" | "양식" | "중식" | "일식" | "패스트 푸드"
  | "감자류" | "치킨류" | "빵/튀김" | "한식 반찬류" | "가벼운 스낵"
  | "케이크류" | "아이스크림" | "빙수/시원한 류" | "한식 디저트" | "쿠키/빵류" | "음료";

export type Allergen =
  | "밀" | "대두" | "우유" | "달걀" | "견과류"
  | "땅콩" | "아몬드" | "참깨" | "돼지고기" | "쇠고기"
  | "닭고기" | "연어" | "갑각류" | "조개류" | "어패류"
  | "레몬" | "망고" | "계피" | "생강" | "꿀" | "카페인";

export interface MenuItem {
  id: number;
  category: Category;
  subCategory: SubCategory;
  name: string;
  price: number;
  calories: number | string;
  allergens: string[];
  description: string;
  imageUrl?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export type PaymentMethod = "card" | "cash" | "coupon";

export interface Order {
  items: CartItem[];
  totalPrice: number;
  paymentMethod: PaymentMethod | null;
  timestamp: Date;
}

export interface AIResponse {
  response_text: string;
  selected_menus?: number[];
  action: "show_category" | "show_subcategory" | "show_menu" | "add_to_cart" | "recommend" | "checkout" | "conversation";
  category?: Category;
  subCategory?: SubCategory;
  menu_ids?: number[];
  quantities?: number[]; // 각 메뉴의 수량 (menu_ids와 1:1 대응)
  reasoning?: string;
  menu_names?: string[];
}

export type VoiceState = "idle" | "listening" | "processing" | "speaking";
