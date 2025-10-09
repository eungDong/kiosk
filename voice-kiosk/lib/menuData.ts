import { MenuItem } from '@/types';

// CSV 데이터를 기반으로 메뉴 데이터 생성
export const menuData: MenuItem[] = [
  // 메인 - 한식
  { category: '메인', subCategory: '한식', name: '불고기 덮밥', calories: 750, allergies: ['대두', '밀', '참깨'], price: 8500, description: '양념에 재운 소고기를 볶아 밥 위에 올린 메뉴입니다. 달콤하고 짭짤한 맛이 특징이며, 채소와 함께 제공됩니다.', ingredients: ['소고기', '양파', '당근', '파', '간장', '설탕', '참기름'], recommendedFor: ['고기를 좋아하는 분', '한식을 선호하는 분'], notRecommendedFor: ['채식주의자', '대두 알레르기가 있는 분'] },
  { category: '메인', subCategory: '한식', name: '비빔밥', calories: 680, allergies: ['대두', '계란', '참깨'], price: 8000, description: '다양한 나물과 고추장을 넣어 비벼먹는 한국의 대표 음식입니다. 영양가가 풍부하고 건강한 한 끼 식사입니다.', ingredients: ['쌀밥', '시금치', '콩나물', '당근', '고사리', '계란', '고추장'], recommendedFor: ['건강식을 선호하는 분', '야채를 좋아하는 분'], notRecommendedFor: ['계란 알레르기가 있는 분', '매운 음식을 싫어하는 분'] },
  { category: '메인', subCategory: '한식', name: '김치찌개', calories: 500, allergies: ['대두', '밀', '조개류(젓갈)'], price: 7000, description: '김치와 돼지고기를 넣고 끓인 얼큰한 찌개입니다. 한국인의 소울푸드로 속이 든든해집니다.', ingredients: ['김치', '돼지고기', '두부', '파', '고춧가루'], recommendedFor: ['매운 음식을 좋아하는 분', '든든한 식사를 원하는 분'], notRecommendedFor: ['매운 음식을 싫어하는 분', '조개류 알레르기가 있는 분'] },
  { category: '메인', subCategory: '한식', name: '제육볶음', calories: 720, allergies: ['대두', '밀', '돼지고기'], price: 8500, description: '매콤하게 양념한 돼지고기를 볶은 메뉴입니다. 밥과 함께 먹으면 환상적인 조합입니다.', ingredients: ['돼지고기', '양파', '대파', '고추장', '고춧가루', '마늘'], recommendedFor: ['매운 음식을 좋아하는 분', '고기를 좋아하는 분'], notRecommendedFor: ['매운 음식을 싫어하는 분', '돼지고기 알레르기가 있는 분'] },

  // 메인 - 양식
  { category: '메인', subCategory: '양식', name: '토마토 파스타', calories: 650, allergies: ['밀', '우유'], price: 9000, description: '신선한 토마토 소스에 파스타 면을 버무린 이탈리안 요리입니다. 상큼하고 깔끔한 맛이 특징입니다.', ingredients: ['파스타 면', '토마토', '올리브유', '마늘', '바질', '파마산 치즈'], recommendedFor: ['양식을 좋아하는 분', '토마토 맛을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '유제품 알레르기가 있는 분'] },
  { category: '메인', subCategory: '양식', name: '소고기 스테이크', calories: 700, allergies: ['소고기'], price: 15000, description: '부드러운 소고기를 구워낸 프리미엄 메뉴입니다. 육즙이 풍부하고 고급스러운 맛이 일품입니다.', ingredients: ['소고기', '버터', '마늘', '로즈마리', '소금', '후추'], recommendedFor: ['고기를 좋아하는 분', '프리미엄 메뉴를 원하는 분'], notRecommendedFor: ['채식주의자', '소고기 알레르기가 있는 분'] },
  { category: '메인', subCategory: '양식', name: '페퍼로니 피자', calories: 850, allergies: ['밀', '우유', '돼지고기'], price: 12000, description: '매콤한 페퍼로니와 치즈가 듬뿍 올라간 클래식 피자입니다. 바삭한 도우와 풍부한 치즈가 조화롭습니다.', ingredients: ['피자 도우', '토마토 소스', '모짜렐라 치즈', '페퍼로니', '올리브'], recommendedFor: ['피자를 좋아하는 분', '매콤한 맛을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '돼지고기를 먹지 않는 분'] },

  // 메인 - 중식
  { category: '메인', subCategory: '중식', name: '짜장면', calories: 700, allergies: ['밀', '대두', '땅콩'], price: 6000, description: '춘장을 넣어 볶은 달콤한 중국식 면요리입니다. 부드러운 면발과 고소한 소스가 잘 어우러집니다.', ingredients: ['면', '춘장', '돼지고기', '양파', '당근', '감자', '식용유'], recommendedFor: ['중식을 좋아하는 분', '달콤한 맛을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '땅콩 알레르기가 있는 분'] },
  { category: '메인', subCategory: '중식', name: '짬뽕', calories: 750, allergies: ['밀', '갑각류', '조개류'], price: 7000, description: '해물과 채소를 넣고 끓인 얼큰한 중국식 국물 요리입니다. 시원하고 칼칼한 맛이 일품입니다.', ingredients: ['면', '오징어', '새우', '홍합', '양배추', '고춧가루', '육수'], recommendedFor: ['매운 음식을 좋아하는 분', '해물을 좋아하는 분'], notRecommendedFor: ['갑각류 알레르기가 있는 분', '매운 음식을 싫어하는 분'] },
  { category: '메인', subCategory: '중식', name: '탕수육', calories: 800, allergies: ['밀', '계란', '돼지고기'], price: 15000, description: '바삭하게 튀긴 돼지고기에 새콤달콤한 소스를 곁들인 요리입니다. 겉은 바삭하고 속은 부드럽습니다.', ingredients: ['돼지고기', '전분', '계란', '식초', '설탕', '케첩', '파인애플'], recommendedFor: ['튀김을 좋아하는 분', '새콤달콤한 맛을 선호하는 분'], notRecommendedFor: ['돼지고기를 먹지 않는 분', '계란 알레르기가 있는 분'] },

  // 메인 - 일식
  { category: '메인', subCategory: '일식', name: '카레라이스', calories: 600, allergies: ['밀', '대두', '땅콩'], price: 7500, description: '일본식 카레와 밥을 함께 제공하는 요리입니다. 부드럽고 고소한 카레 소스가 밥과 잘 어울립니다.', ingredients: ['쌀밥', '카레루', '감자', '당근', '양파', '고기'], recommendedFor: ['일식을 좋아하는 분', '카레를 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '땅콩 알레르기가 있는 분'] },
  { category: '메인', subCategory: '일식', name: '라멘', calories: 600, allergies: ['밀', '돼지고기', '계란', '쇠고기', '조개류'], price: 8500, description: '진한 육수와 쫄깃한 면발이 특징인 일본식 라면입니다. 다양한 토핑과 함께 즐길 수 있습니다.', ingredients: ['라면 면', '돼지뼈 육수', '차슈', '계란', '파', '김', '죽순'], recommendedFor: ['일식을 좋아하는 분', '국물 요리를 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '돼지고기를 먹지 않는 분'] },
  { category: '메인', subCategory: '일식', name: '연어 초밥', calories: 45, allergies: ['연어'], price: 2000, description: '신선한 연어를 초밥 위에 올린 일본 전통 요리입니다. 부드러운 식감과 고소한 맛이 일품입니다.', ingredients: ['연어', '초밥용 쌀', '와사비', '간장'], recommendedFor: ['초밥을 좋아하는 분', '해산물을 선호하는 분'], notRecommendedFor: ['생선 알레르기가 있는 분', '날것을 싫어하는 분'] },

  // 메인 - 패스트푸드
  { category: '메인', subCategory: '패스트푸드', name: '불고기 버거', calories: 450, allergies: ['밀', '대두', '쇠고기'], price: 5500, description: '한국식 불고기 패티와 신선한 야채를 넣은 버거입니다. 달콤하고 짭짤한 불고기 맛이 특징입니다.', ingredients: ['번', '불고기 패티', '양상추', '토마토', '양파', '소스'], recommendedFor: ['버거를 좋아하는 분', '한식 풍미를 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '소고기를 먹지 않는 분'] },
  { category: '메인', subCategory: '패스트푸드', name: '핫도그', calories: 300, allergies: ['밀', '돼지고기', '대두', '우유'], price: 3500, description: '소시지를 빵에 넣고 다양한 토핑을 얹은 간편식입니다. 간단하지만 맛있는 한 끼 식사입니다.', ingredients: ['핫도그 번', '소시지', '케첩', '머스타드', '양파'], recommendedFor: ['간편식을 좋아하는 분', '소시지를 선호하는 분'], notRecommendedFor: ['돼지고기를 먹지 않는 분', '밀 알레르기가 있는 분'] },
  { category: '메인', subCategory: '패스트푸드', name: '치킨 샌드위치', calories: 470, allergies: ['밀', '닭고기', '대두', '계란'], price: 5000, description: '바삭한 치킨 패티와 신선한 야채를 넣은 샌드위치입니다. 고소하고 바삭한 식감이 좋습니다.', ingredients: ['번', '치킨 패티', '양상추', '토마토', '마요네즈'], recommendedFor: ['치킨을 좋아하는 분', '샌드위치를 선호하는 분'], notRecommendedFor: ['닭고기 알레르기가 있는 분', '밀 알레르기가 있는 분'] },
  { category: '메인', subCategory: '패스트푸드', name: '샐러드 볼', calories: 200, allergies: ['견과류', '대두'], price: 6500, description: '신선한 채소와 견과류를 넣은 건강한 샐러드입니다. 상큼하고 가벼운 한 끼 식사로 좋습니다.', ingredients: ['양상추', '토마토', '오이', '아보카도', '견과류', '드레싱'], recommendedFor: ['채식을 선호하는 분', '다이어트 중인 분'], notRecommendedFor: ['견과류 알레르기가 있는 분', '샐러드를 싫어하는 분'] },
  { category: '메인', subCategory: '패스트푸드', name: '곡물 그레인 볼', calories: 375, allergies: ['밀', '대두', '견과류'], price: 7000, description: '다양한 곡물과 채소를 넣은 영양가 높은 볼 요리입니다. 건강하고 든든한 한 끼 식사입니다.', ingredients: ['퀴노아', '현미', '채소', '견과류', '드레싱'], recommendedFor: ['건강식을 선호하는 분', '곡물을 좋아하는 분'], notRecommendedFor: ['견과류 알레르기가 있는 분', '밀 알레르기가 있는 분'] },
  { category: '메인', subCategory: '패스트푸드', name: '채식 버거', calories: 400, allergies: ['밀', '대두', '계란', '견과류'], price: 6000, description: '식물성 패티로 만든 건강한 버거입니다. 채식주의자도 즐길 수 있는 맛있는 버거입니다.', ingredients: ['번', '식물성 패티', '양상추', '토마토', '양파', '소스'], recommendedFor: ['채식주의자', '건강식을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '대두 알레르기가 있는 분'] },

  // 사이드 - 감자류
  { category: '사이드', subCategory: '감자류', name: '감자튀김', calories: 350, allergies: ['밀', '대두'], price: 2500, description: '바삭하게 튀긴 감자 스틱입니다. 겉은 바삭하고 속은 부드러워 인기가 많습니다.', ingredients: ['감자', '식용유', '소금'], recommendedFor: ['튀김을 좋아하는 분', '간식을 원하는 분'], notRecommendedFor: ['기름진 음식을 싫어하는 분', '다이어트 중인 분'] },
  { category: '사이드', subCategory: '감자류', name: '웨지감자', calories: 300, allergies: ['밀', '대두'], price: 3000, description: '두툼하게 썰어 구운 감자입니다. 바삭한 겉과 부드러운 속이 조화롭습니다.', ingredients: ['감자', '식용유', '허브', '소금'], recommendedFor: ['감자를 좋아하는 분', '바삭한 식감을 선호하는 분'], notRecommendedFor: ['기름진 음식을 싫어하는 분', '다이어트 중인 분'] },

  // 사이드 - 치킨류
  { category: '사이드', subCategory: '치킨류', name: '치킨텐더', calories: 275, allergies: ['닭고기', '밀'], price: 4000, description: '부드러운 닭가슴살을 튀긴 메뉴입니다. 촉촉하고 부드러운 식감이 좋습니다.', ingredients: ['닭가슴살', '튀김가루', '식용유'], recommendedFor: ['치킨을 좋아하는 분', '부드러운 식감을 선호하는 분'], notRecommendedFor: ['닭고기 알레르기가 있는 분', '튀김을 싫어하는 분'] },
  { category: '사이드', subCategory: '치킨류', name: '순살치킨', calories: 325, allergies: ['닭고기', '밀'], price: 4500, description: '뼈 없이 순살만 튀긴 치킨입니다. 먹기 편하고 바삭한 맛이 일품입니다.', ingredients: ['닭고기', '튀김가루', '양념', '식용유'], recommendedFor: ['치킨을 좋아하는 분', '간편식을 선호하는 분'], notRecommendedFor: ['닭고기 알레르기가 있는 분', '튀김을 싫어하는 분'] },

  // 사이드 - 빵/튀김
  { category: '사이드', subCategory: '빵/튀김', name: '갈릭브레드', calories: 250, allergies: ['밀', '우유', '계란'], price: 3000, description: '마늘 향이 가득한 버터 바른 빵입니다. 고소하고 바삭한 식감이 좋습니다.', ingredients: ['빵', '마늘', '버터', '파슬리'], recommendedFor: ['빵을 좋아하는 분', '마늘 향을 선호하는 분'], notRecommendedFor: ['마늘을 싫어하는 분', '밀 알레르기가 있는 분'] },
  { category: '사이드', subCategory: '빵/튀김', name: '어니언링', calories: 300, allergies: ['밀', '대두'], price: 3500, description: '양파를 튀김옷에 묻혀 바삭하게 튀긴 메뉴입니다. 달콤하고 바삭한 맛이 특징입니다.', ingredients: ['양파', '튀김가루', '식용유'], recommendedFor: ['튀김을 좋아하는 분', '양파를 선호하는 분'], notRecommendedFor: ['양파를 싫어하는 분', '기름진 음식을 피하는 분'] },
  { category: '사이드', subCategory: '빵/튀김', name: '치즈스틱', calories: 90, allergies: ['밀', '우유'], price: 3000, description: '치즈를 튀긴 간식입니다. 고소한 치즈와 바삭한 겉이 환상적입니다.', ingredients: ['모짜렐라 치즈', '튀김가루', '식용유'], recommendedFor: ['치즈를 좋아하는 분', '간식을 원하는 분'], notRecommendedFor: ['유제품 알레르기가 있는 분', '기름진 음식을 싫어하는 분'] },

  // 사이드 - 한식 반찬류
  { category: '사이드', subCategory: '한식 반찬류', name: '잡채', calories: 290, allergies: ['대두', '밀', '참깨', '쇠고기'], price: 4000, description: '당면과 각종 채소, 고기를 볶은 한국 전통 요리입니다. 달콤하고 고소한 맛이 일품입니다.', ingredients: ['당면', '시금치', '당근', '버섯', '소고기', '간장', '참기름'], recommendedFor: ['한식을 좋아하는 분', '반찬을 선호하는 분'], notRecommendedFor: ['대두 알레르기가 있는 분', '소고기를 먹지 않는 분'] },
  { category: '사이드', subCategory: '한식 반찬류', name: '김말이', calories: 100, allergies: ['밀', '대두'], price: 2500, description: '김에 각종 재료를 넣고 말아 튀긴 요리입니다. 바삭하고 고소한 맛이 특징입니다.', ingredients: ['김', '당면', '야채', '튀김가루', '식용유'], recommendedFor: ['김을 좋아하는 분', '튀김을 선호하는 분'], notRecommendedFor: ['기름진 음식을 싫어하는 분', '밀 알레르기가 있는 분'] },
  { category: '사이드', subCategory: '한식 반찬류', name: '떡볶이', calories: 400, allergies: ['밀', '대두', '어패류'], price: 3500, description: '매콤달콤한 고추장 소스에 떡과 어묵을 넣어 볶은 한국의 대표 간식입니다.', ingredients: ['떡', '어묵', '고추장', '양파', '대파', '설탕'], recommendedFor: ['매운 음식을 좋아하는 분', '한식을 선호하는 분'], notRecommendedFor: ['매운 음식을 싫어하는 분', '어패류 알레르기가 있는 분'] },
  { category: '사이드', subCategory: '한식 반찬류', name: '만두', calories: 80, allergies: ['밀', '대두', '돼지고기', '달걀'], price: 3000, description: '고기와 야채를 넣어 빚은 한국식 만두입니다. 쪄서 제공되며 부드럽고 고소합니다.', ingredients: ['만두피', '돼지고기', '두부', '부추', '양파'], recommendedFor: ['만두를 좋아하는 분', '한식을 선호하는 분'], notRecommendedFor: ['돼지고기를 먹지 않는 분', '밀 알레르기가 있는 분'] },

  // 사이드 - 가벼운 스낵
  { category: '사이드', subCategory: '가벼운 스낵', name: '콘샐러드', calories: 170, allergies: ['달걀', '대두', '우유'], price: 2500, description: '옥수수와 야채를 마요네즈로 버무린 샐러드입니다. 달콤하고 부드러운 맛이 특징입니다.', ingredients: ['옥수수', '마요네즈', '당근', '오이'], recommendedFor: ['샐러드를 좋아하는 분', '가벼운 간식을 원하는 분'], notRecommendedFor: ['달걀 알레르기가 있는 분', '마요네즈를 싫어하는 분'] },
  { category: '사이드', subCategory: '가벼운 스낵', name: '코울슬로', calories: 160, allergies: ['달걀', '대두'], price: 2500, description: '양배추를 곱게 채썰어 드레싱과 버무린 샐러드입니다. 상큼하고 아삭한 식감이 좋습니다.', ingredients: ['양배추', '당근', '마요네즈', '식초', '설탕'], recommendedFor: ['샐러드를 좋아하는 분', '상큼한 맛을 선호하는 분'], notRecommendedFor: ['달걀 알레르기가 있는 분', '마요네즈를 싫어하는 분'] },

  // 디저트 - 케이크류
  { category: '디저트', subCategory: '케이크류', name: '치즈케이크', calories: 400, allergies: ['우유', '달걀', '밀', '대두'], price: 5000, description: '부드러운 크림치즈로 만든 케이크입니다. 고소하고 부드러운 맛이 일품입니다.', ingredients: ['크림치즈', '설탕', '달걀', '비스킷', '버터'], recommendedFor: ['케이크를 좋아하는 분', '치즈를 선호하는 분'], notRecommendedFor: ['유제품 알레르기가 있는 분', '달걀 알레르기가 있는 분'] },
  { category: '디저트', subCategory: '케이크류', name: '티라미수', calories: 350, allergies: ['우유', '달걀', '밀', '대두'], price: 5500, description: '이탈리아 전통 디저트입니다. 커피와 마스카포네 치즈의 조화가 환상적입니다.', ingredients: ['마스카포네 치즈', '커피', '달걀', '레이디 핑거', '코코아 가루'], recommendedFor: ['커피를 좋아하는 분', '이탈리안 디저트를 선호하는 분'], notRecommendedFor: ['카페인을 피하는 분', '유제품 알레르기가 있는 분'] },
  { category: '디저트', subCategory: '케이크류', name: '초코케이크', calories: 400, allergies: ['우유', '달걀', '밀', '대두'], price: 5000, description: '진한 초콜릿으로 만든 케이크입니다. 달콤하고 부드러운 맛이 특징입니다.', ingredients: ['초콜릿', '달걀', '밀가루', '버터', '설탕'], recommendedFor: ['초콜릿을 좋아하는 분', '달콤한 디저트를 선호하는 분'], notRecommendedFor: ['초콜릿을 싫어하는 분', '유제품 알레르기가 있는 분'] },

  // 디저트 - 아이스크림
  { category: '디저트', subCategory: '아이스크림', name: '소프트 아이스크림', calories: 225, allergies: ['우유', '달걀', '밀', '대두'], price: 3000, description: '부드럽고 크리미한 아이스크림입니다. 시원하고 달콤한 맛이 일품입니다.', ingredients: ['우유', '설탕', '달걀', '바닐라'], recommendedFor: ['아이스크림을 좋아하는 분', '시원한 디저트를 원하는 분'], notRecommendedFor: ['유제품 알레르기가 있는 분', '찬 음식을 피하는 분'] },
  { category: '디저트', subCategory: '아이스크림', name: '젤라또', calories: 180, allergies: ['우유', '견과류'], price: 4000, description: '이탈리아식 아이스크림입니다. 진한 맛과 부드러운 식감이 특징입니다.', ingredients: ['우유', '설탕', '견과류', '과일'], recommendedFor: ['고급 디저트를 선호하는 분', '이탈리안 아이스크림을 좋아하는 분'], notRecommendedFor: ['견과류 알레르기가 있는 분', '유제품 알레르기가 있는 분'] },
  { category: '디저트', subCategory: '아이스크림', name: '파르페', calories: 375, allergies: ['우유', '달걀', '밀', '견과류'], price: 5500, description: '아이스크림과 과일, 그래놀라를 층층이 쌓은 디저트입니다. 다양한 식감을 즐길 수 있습니다.', ingredients: ['아이스크림', '과일', '그래놀라', '생크림', '초콜릿'], recommendedFor: ['다양한 맛을 좋아하는 분', '화려한 디저트를 선호하는 분'], notRecommendedFor: ['견과류 알레르기가 있는 분', '유제품 알레르기가 있는 분'] },

  // 디저트 - 빙수/시원한 류
  { category: '디저트', subCategory: '빙수/시원한 류', name: '팥빙수', calories: 475, allergies: ['우유', '견과류', '대두'], price: 7000, description: '곱게 간 얼음에 달콤한 팥과 떡을 올린 한국 전통 디저트입니다. 시원하고 달콤합니다.', ingredients: ['얼음', '팥', '떡', '연유', '아이스크림'], recommendedFor: ['한식 디저트를 좋아하는 분', '시원한 디저트를 원하는 분'], notRecommendedFor: ['찬 음식을 피하는 분', '팥을 싫어하는 분'] },
  { category: '디저트', subCategory: '빙수/시원한 류', name: '망고빙수', calories: 400, allergies: ['우유', '견과류', '망고'], price: 8000, description: '신선한 망고와 얼음을 갈아 만든 빙수입니다. 달콤하고 상큼한 맛이 특징입니다.', ingredients: ['얼음', '망고', '연유', '아이스크림'], recommendedFor: ['망고를 좋아하는 분', '상큼한 디저트를 선호하는 분'], notRecommendedFor: ['망고 알레르기가 있는 분', '찬 음식을 피하는 분'] },
  { category: '디저트', subCategory: '빙수/시원한 류', name: '요거트 빙수', calories: 425, allergies: ['우유', '견과류'], price: 7500, description: '상큼한 요거트와 얼음을 갈아 만든 건강한 빙수입니다. 새콤달콤한 맛이 좋습니다.', ingredients: ['얼음', '요거트', '과일', '그래놀라'], recommendedFor: ['요거트를 좋아하는 분', '건강한 디저트를 선호하는 분'], notRecommendedFor: ['유제품 알레르기가 있는 분', '견과류 알레르기가 있는 분'] },

  // 디저트 - 한식 디저트
  { category: '디저트', subCategory: '한식 디저트', name: '인절미', calories: 230, allergies: ['대두(콩가루)'], price: 3000, description: '찹쌀로 만든 떡에 고소한 콩가루를 묻힌 한국 전통 간식입니다. 쫄깃하고 고소합니다.', ingredients: ['찹쌀', '콩가루', '설탕', '소금'], recommendedFor: ['한식 디저트를 좋아하는 분', '떡을 선호하는 분'], notRecommendedFor: ['대두 알레르기가 있는 분', '떡을 싫어하는 분'] },
  { category: '디저트', subCategory: '한식 디저트', name: '약과', calories: 180, allergies: ['밀', '대두', '참깨', '꿀'], price: 2500, description: '꿀에 튀긴 한국 전통 과자입니다. 달콤하고 바삭한 맛이 일품입니다.', ingredients: ['밀가루', '참기름', '꿀', '생강', '계피'], recommendedFor: ['한식 디저트를 좋아하는 분', '달콤한 간식을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '꿀 알레르기가 있는 분'] },
  { category: '디저트', subCategory: '한식 디저트', name: '수정과', calories: 95, allergies: ['계피', '생강'], price: 2000, description: '계피와 생강으로 달인 한국 전통 음료입니다. 시원하고 향긋한 맛이 특징입니다.', ingredients: ['계피', '생강', '설탕', '물', '곶감'], recommendedFor: ['한식 음료를 좋아하는 분', '향신료를 선호하는 분'], notRecommendedFor: ['계피를 싫어하는 분', '생강을 피하는 분'] },

  // 디저트 - 쿠키/빵류
  { category: '디저트', subCategory: '쿠키/빵류', name: '초코쿠키', calories: 170, allergies: ['밀', '우유', '달걀', '대두'], price: 2000, description: '초콜릿 칩이 들어간 바삭한 쿠키입니다. 달콤하고 고소한 맛이 좋습니다.', ingredients: ['밀가루', '버터', '설탕', '초콜릿 칩', '달걀'], recommendedFor: ['쿠키를 좋아하는 분', '초콜릿을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '초콜릿을 싫어하는 분'] },
  { category: '디저트', subCategory: '쿠키/빵류', name: '마카롱', calories: 100, allergies: ['아몬드', '달걀', '우유'], price: 2500, description: '프랑스 전통 과자입니다. 부드럽고 달콤한 맛과 예쁜 색상이 특징입니다.', ingredients: ['아몬드 가루', '달걀 흰자', '설탕', '버터크림'], recommendedFor: ['고급 디저트를 좋아하는 분', '달콤한 간식을 선호하는 분'], notRecommendedFor: ['아몬드 알레르기가 있는 분', '달걀 알레르기가 있는 분'] },
  { category: '디저트', subCategory: '쿠키/빵류', name: '크로와상', calories: 285, allergies: ['밀', '우유', '달걀'], price: 3000, description: '프랑스 전통 빵입니다. 바삭하고 버터 향이 풍부한 것이 특징입니다.', ingredients: ['밀가루', '버터', '우유', '달걀', '효모'], recommendedFor: ['빵을 좋아하는 분', '버터 향을 선호하는 분'], notRecommendedFor: ['밀 알레르기가 있는 분', '유제품 알레르기가 있는 분'] },

  // 디저트 - 음료
  { category: '디저트', subCategory: '음료', name: '아메리카노', calories: 7, allergies: ['카페인'], price: 3000, description: '에스프레소에 물을 넣은 커피입니다. 깔끔하고 진한 커피 맛을 즐길 수 있습니다.', ingredients: ['에스프레소', '물'], recommendedFor: ['커피를 좋아하는 분', '깔끔한 맛을 선호하는 분'], notRecommendedFor: ['카페인을 피하는 분', '커피를 싫어하는 분'] },
  { category: '디저트', subCategory: '음료', name: '카페 라떼', calories: 160, allergies: ['우유'], price: 3500, description: '에스프레소에 우유를 넣은 부드러운 커피입니다. 고소하고 부드러운 맛이 특징입니다.', ingredients: ['에스프레소', '우유', '우유 거품'], recommendedFor: ['라떼를 좋아하는 분', '부드러운 커피를 선호하는 분'], notRecommendedFor: ['유제품 알레르기가 있는 분', '카페인을 피하는 분'] },
  { category: '디저트', subCategory: '음료', name: '레몬 에이드', calories: 130, allergies: ['레몬'], price: 3500, description: '신선한 레몬으로 만든 음료입니다. 상큼하고 시원한 맛이 일품입니다.', ingredients: ['레몬', '설탕', '탄산수', '얼음'], recommendedFor: ['상큼한 음료를 좋아하는 분', '시원한 음료를 선호하는 분'], notRecommendedFor: ['산미를 싫어하는 분', '레몬 알레르기가 있는 분'] },
];

// 카테고리별로 그룹화
export const getMenuByCategory = (category: string): MenuItem[] => {
  return menuData.filter((item) => item.category === category);
};

// 서브카테고리별로 그룹화
export const getMenuBySubCategory = (category: string, subCategory: string): MenuItem[] => {
  return menuData.filter((item) => item.category === category && item.subCategory === subCategory);
};

// 메뉴 이름으로 검색
export const findMenuByName = (name: string): MenuItem | undefined => {
  // 공백을 제거하고 비교하여 "불고기덮밥"과 "불고기 덮밥" 모두 매칭되도록 함
  const normalizedName = name.toLowerCase().replace(/\s+/g, '');

  return menuData.find((item) => {
    const normalizedItemName = item.name.toLowerCase().replace(/\s+/g, '');
    return normalizedItemName.includes(normalizedName) || normalizedName.includes(normalizedItemName);
  });
};

// 모든 카테고리 가져오기
export const getAllCategories = (): string[] => {
  return Array.from(new Set(menuData.map((item) => item.category)));
};

// 특정 카테고리의 모든 서브카테고리 가져오기
export const getSubCategories = (category: string): string[] => {
  return Array.from(new Set(menuData.filter((item) => item.category === category).map((item) => item.subCategory)));
};
