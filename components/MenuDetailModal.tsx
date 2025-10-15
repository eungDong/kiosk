"use client";

import { MenuItem } from "@/types";

interface MenuDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  menu: MenuItem | null;
  onAddToCart: (menu: MenuItem) => void;
}

export default function MenuDetailModal({
  isOpen,
  onClose,
  menu,
  onAddToCart,
}: MenuDetailModalProps) {
  if (!isOpen || !menu) return null;

  const handleAddToCart = () => {
    onAddToCart(menu);
    onClose();
  };

  // 메뉴 아이콘 가져오기
  const getMenuIcon = () => {
    if (menu.category === "메인" && menu.subCategory === "한식") return "🍚";
    if (menu.category === "메인" && menu.subCategory === "양식") return "🍝";
    if (menu.category === "메인" && menu.subCategory === "중식") return "🥡";
    if (menu.category === "메인" && menu.subCategory === "일식") return "🍜";
    if (menu.category === "메인" && menu.subCategory === "패스트 푸드") return "🍔";
    if (menu.category === "사이드" && menu.subCategory === "감자류") return "🍟";
    if (menu.category === "사이드" && menu.subCategory === "치킨류") return "🍗";
    if (menu.category === "사이드" && menu.subCategory === "빵/튀김") return "🥖";
    if (menu.category === "사이드" && menu.subCategory === "한식 반찬류") return "🥘";
    if (menu.category === "사이드" && menu.subCategory === "가벼운 스낵") return "🥗";
    if (menu.category === "디저트" && menu.subCategory === "케이크류") return "🍰";
    if (menu.category === "디저트" && menu.subCategory === "아이스크림") return "🍦";
    if (menu.category === "디저트" && menu.subCategory === "빙수/시원한 류") return "🧊";
    if (menu.category === "디저트" && menu.subCategory === "한식 디저트") return "🍵";
    if (menu.category === "디저트" && menu.subCategory === "쿠키/빵류") return "🍪";
    if (menu.category === "디저트" && menu.subCategory === "음료") return "☕";
    return "🍽️";
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-4xl hover:bg-white hover:bg-opacity-20 w-12 h-12 flex items-center justify-center rounded-full transition-colors"
          >
            ×
          </button>
          <div className="flex items-center gap-4">
            <div className="text-8xl">{getMenuIcon()}</div>
            <div>
              <h2 className="text-4xl font-bold mb-2">{menu.name}</h2>
              <p className="text-xl opacity-90">{menu.category} / {menu.subCategory}</p>
            </div>
          </div>
        </div>

        {/* 본문 */}
        <div className="p-8">
          {/* 가격 */}
          <div className="bg-blue-50 rounded-2xl p-6 mb-6">
            <p className="text-gray-600 text-xl mb-2">가격</p>
            <p className="text-5xl font-bold text-blue-600">
              {menu.price.toLocaleString()}원
            </p>
          </div>

          {/* 설명 */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">메뉴 설명</h3>
            <p className="text-xl text-gray-700 leading-relaxed">
              {menu.description}
            </p>
          </div>

          {/* 칼로리 */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">영양 정보</h3>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xl text-gray-700">
                <span className="font-semibold">칼로리:</span>{" "}
                {typeof menu.calories === 'number'
                  ? `${menu.calories}kcal`
                  : menu.calories}
              </p>
            </div>
          </div>

          {/* 알레르기 정보 */}
          {menu.allergens.length > 0 && (
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                알레르기 정보
              </h3>
              <div className="flex flex-wrap gap-2">
                {menu.allergens.map((allergen) => (
                  <span
                    key={allergen}
                    className="px-4 py-2 bg-red-100 text-red-700 text-lg rounded-full font-semibold"
                  >
                    {allergen}
                  </span>
                ))}
              </div>
              <p className="text-gray-600 text-base mt-3">
                ⚠️ 알레르기가 있으신 분은 주의해주세요
              </p>
            </div>
          )}

          {/* 장바구니 담기 버튼 */}
          <button
            onClick={handleAddToCart}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-6 rounded-2xl text-2xl transition-all shadow-lg hover:shadow-xl"
          >
            장바구니에 담기
          </button>
        </div>
      </div>
    </div>
  );
}
