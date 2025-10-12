import { MenuItem } from "@/types";

export const menuData: MenuItem[] = [
  // 메인 - 한식
  {
    id: 1,
    category: "메인",
    subCategory: "한식",
    name: "불고기 덮밥",
    price: 8500,
    calories: 750,
    allergens: ["대두", "밀", "참깨"],
    description: "달콤한 불고기와 밥의 완벽한 조화"
  },
  {
    id: 2,
    category: "메인",
    subCategory: "한식",
    name: "비빔밥",
    price: 8000,
    calories: 680,
    allergens: ["대두", "달걀", "참깨"],
    description: "다양한 나물과 고추장의 건강한 한 끼"
  },
  {
    id: 3,
    category: "메인",
    subCategory: "한식",
    name: "김치찌개",
    price: 7500,
    calories: 500,
    allergens: ["대두", "밀", "조개류"],
    description: "얼큰하고 시원한 김치찌개"
  },
  {
    id: 4,
    category: "메인",
    subCategory: "한식",
    name: "제육볶음",
    price: 8500,
    calories: 720,
    allergens: ["대두", "밀", "돼지고기"],
    description: "매콤달콤한 제육볶음"
  },

  // 메인 - 양식
  {
    id: 5,
    category: "메인",
    subCategory: "양식",
    name: "토마토 파스타",
    price: 9500,
    calories: 650,
    allergens: ["밀", "우유"],
    description: "신선한 토마토 소스의 정통 파스타"
  },
  {
    id: 6,
    category: "메인",
    subCategory: "양식",
    name: "소고기 스테이크",
    price: 15000,
    calories: 700,
    allergens: ["쇠고기"],
    description: "육즙 가득한 프리미엄 스테이크"
  },
  {
    id: 7,
    category: "메인",
    subCategory: "양식",
    name: "페퍼로니 피자",
    price: 12000,
    calories: 850,
    allergens: ["밀", "우유", "돼지고기"],
    description: "바삭한 도우에 페퍼로니가 듬뿍"
  },

  // 메인 - 중식
  {
    id: 8,
    category: "메인",
    subCategory: "중식",
    name: "짜장면",
    price: 6000,
    calories: 700,
    allergens: ["밀", "대두", "땅콩"],
    description: "고소한 춘장 소스의 정통 짜장면"
  },
  {
    id: 9,
    category: "메인",
    subCategory: "중식",
    name: "짬뽕",
    price: 7000,
    calories: 750,
    allergens: ["밀", "갑각류", "조개류"],
    description: "얼큰한 국물이 일품인 해물 짬뽕"
  },
  {
    id: 10,
    category: "메인",
    subCategory: "중식",
    name: "탕수육",
    price: 16000,
    calories: 800,
    allergens: ["밀", "달걀", "돼지고기"],
    description: "바삭하고 새콤달콤한 탕수육"
  },

  // 메인 - 일식
  {
    id: 11,
    category: "메인",
    subCategory: "일식",
    name: "카레라이스",
    price: 7500,
    calories: 600,
    allergens: ["밀", "대두", "땅콩"],
    description: "진한 일본식 카레와 밥"
  },
  {
    id: 12,
    category: "메인",
    subCategory: "일식",
    name: "라멘",
    price: 9000,
    calories: 600,
    allergens: ["밀", "돼지고기", "달걀", "쇠고기", "조개류"],
    description: "진한 국물의 정통 일본 라멘"
  },
  {
    id: 13,
    category: "메인",
    subCategory: "일식",
    name: "연어 초밥",
    price: 12000,
    calories: "45(1개당)",
    allergens: ["연어"],
    description: "신선한 연어로 만든 초밥 8개"
  },

  // 메인 - 패스트푸드
  {
    id: 14,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "불고기 버거",
    price: 5500,
    calories: 450,
    allergens: ["밀", "대두", "쇠고기"],
    description: "불고기 패티가 들어간 한국식 버거"
  },
  {
    id: 15,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "핫도그",
    price: 3500,
    calories: 300,
    allergens: ["밀", "돼지고기", "대두", "우유"],
    description: "간편하게 즐기는 핫도그"
  },
  {
    id: 16,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "치킨 샌드위치",
    price: 6000,
    calories: 470,
    allergens: ["밀", "닭고기", "대두", "달걀"],
    description: "바삭한 치킨 패티의 샌드위치"
  },
  {
    id: 17,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "샐러드 볼",
    price: 7500,
    calories: 200,
    allergens: ["견과류", "대두"],
    description: "신선한 채소로 가득한 건강 샐러드"
  },
  {
    id: 18,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "곡물 그레인 볼",
    price: 8500,
    calories: 375,
    allergens: ["밀", "대두", "견과류"],
    description: "다양한 곡물과 채소의 영양 볼"
  },
  {
    id: 19,
    category: "메인",
    subCategory: "패스트 푸드",
    name: "채식 버거",
    price: 7000,
    calories: 400,
    allergens: ["밀", "대두", "달걀", "견과류"],
    description: "식물성 패티로 만든 채식 버거"
  },

  // 사이드 - 감자류
  {
    id: 20,
    category: "사이드",
    subCategory: "감자류",
    name: "감자튀김",
    price: 3000,
    calories: 350,
    allergens: ["밀", "대두"],
    description: "바삭한 황금 감자튀김"
  },
  {
    id: 21,
    category: "사이드",
    subCategory: "감자류",
    name: "웨지감자",
    price: 3500,
    calories: 300,
    allergens: ["밀", "대두"],
    description: "두툼한 웨지 스타일 감자튀김"
  },

  // 사이드 - 치킨류
  {
    id: 22,
    category: "사이드",
    subCategory: "치킨류",
    name: "치킨텐더",
    price: 4500,
    calories: 275,
    allergens: ["닭고기", "밀"],
    description: "부드러운 치킨 텐더 3조각"
  },
  {
    id: 23,
    category: "사이드",
    subCategory: "치킨류",
    name: "순살치킨",
    price: 5000,
    calories: "325(1개당)",
    allergens: ["닭고기", "밀"],
    description: "바삭한 순살 치킨 5조각"
  },

  // 사이드 - 빵/튀김
  {
    id: 24,
    category: "사이드",
    subCategory: "빵/튀김",
    name: "갈릭브레드",
    price: 3500,
    calories: 250,
    allergens: ["밀", "우유", "달걀"],
    description: "고소한 마늘 향의 갈릭브레드"
  },
  {
    id: 25,
    category: "사이드",
    subCategory: "빵/튀김",
    name: "어니언링",
    price: 3500,
    calories: 300,
    allergens: ["밀", "대두"],
    description: "바삭한 양파링"
  },
  {
    id: 26,
    category: "사이드",
    subCategory: "빵/튀김",
    name: "치즈스틱",
    price: 4000,
    calories: "90(1개당)",
    allergens: ["밀", "우유"],
    description: "쭉 늘어나는 모짜렐라 치즈스틱 6개"
  },

  // 사이드 - 한식 반찬류
  {
    id: 27,
    category: "사이드",
    subCategory: "한식 반찬류",
    name: "잡채",
    price: 5000,
    calories: 290,
    allergens: ["대두", "밀", "참깨", "쇠고기"],
    description: "야채와 당면의 조화로운 잡채"
  },
  {
    id: 28,
    category: "사이드",
    subCategory: "한식 반찬류",
    name: "김말이",
    price: 3000,
    calories: "100(1개당)",
    allergens: ["밀", "대두"],
    description: "김에 당면을 넣어 튀긴 김말이 5개"
  },
  {
    id: 29,
    category: "사이드",
    subCategory: "한식 반찬류",
    name: "떡볶이",
    price: 4000,
    calories: 400,
    allergens: ["밀", "대두", "어패류"],
    description: "매콤달콤한 떡볶이"
  },
  {
    id: 30,
    category: "사이드",
    subCategory: "한식 반찬류",
    name: "만두",
    price: 4500,
    calories: "80(1개당)",
    allergens: ["밀", "대두", "돼지고기", "달걀"],
    description: "고기가 가득한 군만두 6개"
  },

  // 사이드 - 가벼운 스낵
  {
    id: 31,
    category: "사이드",
    subCategory: "가벼운 스낵",
    name: "콘샐러드",
    price: 2500,
    calories: 170,
    allergens: ["달걀", "대두", "우유"],
    description: "달콤한 옥수수 샐러드"
  },
  {
    id: 32,
    category: "사이드",
    subCategory: "가벼운 스낵",
    name: "코울슬로",
    price: 2500,
    calories: 160,
    allergens: ["달걀", "대두"],
    description: "상큼한 양배추 샐러드"
  },

  // 디저트 - 케이크류
  {
    id: 33,
    category: "디저트",
    subCategory: "케이크류",
    name: "치즈케이크",
    price: 5500,
    calories: 400,
    allergens: ["우유", "달걀", "밀", "대두"],
    description: "부드럽고 진한 치즈케이크"
  },
  {
    id: 34,
    category: "디저트",
    subCategory: "케이크류",
    name: "티라미수",
    price: 6000,
    calories: 350,
    allergens: ["우유", "달걀", "밀", "대두"],
    description: "이탈리아 정통 티라미수"
  },
  {
    id: 35,
    category: "디저트",
    subCategory: "케이크류",
    name: "초코케이크",
    price: 5500,
    calories: 400,
    allergens: ["우유", "달걀", "밀", "대두"],
    description: "진한 초콜릿의 풍미"
  },

  // 디저트 - 아이스크림
  {
    id: 36,
    category: "디저트",
    subCategory: "아이스크림",
    name: "소프트 아이스크림",
    price: 3000,
    calories: 225,
    allergens: ["우유", "달걀", "밀", "대두"],
    description: "부드러운 소프트 아이스크림"
  },
  {
    id: 37,
    category: "디저트",
    subCategory: "아이스크림",
    name: "젤라또",
    price: 4500,
    calories: 180,
    allergens: ["우유", "견과류"],
    description: "이탈리안 스타일 젤라또"
  },
  {
    id: 38,
    category: "디저트",
    subCategory: "아이스크림",
    name: "파르페",
    price: 6000,
    calories: 375,
    allergens: ["우유", "달걀", "밀", "견과류"],
    description: "아이스크림과 과일의 파르페"
  },

  // 디저트 - 빙수/시원한 류
  {
    id: 39,
    category: "디저트",
    subCategory: "빙수/시원한 류",
    name: "팥빙수",
    price: 8000,
    calories: 475,
    allergens: ["우유", "견과류", "대두"],
    description: "전통 팥이 가득한 빙수"
  },
  {
    id: 40,
    category: "디저트",
    subCategory: "빙수/시원한 류",
    name: "망고빙수",
    price: 9000,
    calories: 400,
    allergens: ["우유", "견과류", "망고"],
    description: "달콤한 망고가 가득한 빙수"
  },
  {
    id: 41,
    category: "디저트",
    subCategory: "빙수/시원한 류",
    name: "요거트 빙수",
    price: 8500,
    calories: 425,
    allergens: ["우유", "견과류"],
    description: "상큼한 요거트 빙수"
  },

  // 디저트 - 한식 디저트
  {
    id: 42,
    category: "디저트",
    subCategory: "한식 디저트",
    name: "인절미",
    price: 4000,
    calories: 230,
    allergens: ["대두"],
    description: "고소한 콩가루 인절미"
  },
  {
    id: 43,
    category: "디저트",
    subCategory: "한식 디저트",
    name: "약과",
    price: 3500,
    calories: 180,
    allergens: ["밀", "대두", "참깨", "꿀"],
    description: "달콤한 전통 약과"
  },
  {
    id: 44,
    category: "디저트",
    subCategory: "한식 디저트",
    name: "수정과",
    price: 3000,
    calories: 95,
    allergens: ["계피", "생강"],
    description: "시원한 전통 음료 수정과"
  },

  // 디저트 - 쿠키/빵류
  {
    id: 45,
    category: "디저트",
    subCategory: "쿠키/빵류",
    name: "초코쿠키",
    price: 2500,
    calories: 170,
    allergens: ["밀", "우유", "달걀", "대두"],
    description: "바삭한 초콜릿 쿠키"
  },
  {
    id: 46,
    category: "디저트",
    subCategory: "쿠키/빵류",
    name: "마카롱",
    price: 3000,
    calories: 100,
    allergens: ["아몬드", "달걀", "우유"],
    description: "프랑스식 마카롱 2개"
  },
  {
    id: 47,
    category: "디저트",
    subCategory: "쿠키/빵류",
    name: "크로와상",
    price: 3500,
    calories: 285,
    allergens: ["밀", "우유", "달걀"],
    description: "버터 향 가득한 크로와상"
  },

  // 디저트 - 음료
  {
    id: 48,
    category: "디저트",
    subCategory: "음료",
    name: "아메리카노",
    price: 3000,
    calories: 7,
    allergens: ["카페인"],
    description: "깔끔한 에스프레소 아메리카노"
  },
  {
    id: 49,
    category: "디저트",
    subCategory: "음료",
    name: "카페 라떼",
    price: 3500,
    calories: 160,
    allergens: ["우유"],
    description: "부드러운 우유와 에스프레소"
  },
  {
    id: 50,
    category: "디저트",
    subCategory: "음료",
    name: "레몬 에이드",
    price: 4000,
    calories: 130,
    allergens: ["레몬"],
    description: "상큼한 레몬 에이드"
  },
];

export const categories: { name: string; value: string }[] = [
  { name: "전체", value: "All" },
  { name: "메인", value: "메인" },
  { name: "사이드", value: "사이드" },
  { name: "디저트", value: "디저트" },
];

export const subCategories: { [key: string]: string[] } = {
  "메인": ["한식", "양식", "중식", "일식", "패스트 푸드"],
  "사이드": ["감자류", "치킨류", "빵/튀김", "한식 반찬류", "가벼운 스낵"],
  "디저트": ["케이크류", "아이스크림", "빙수/시원한 류", "한식 디저트", "쿠키/빵류", "음료"],
};
