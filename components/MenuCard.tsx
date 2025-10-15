"use client";

import { MenuItem } from "@/types";

interface MenuCardProps {
  menu: MenuItem;
  onAddToCart?: (menu: MenuItem) => void;
  onClick?: (menu: MenuItem) => void;
  isHighlighted?: boolean;
}

export default function MenuCard({ menu, onAddToCart, onClick, isHighlighted = false }: MenuCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(menu);
    } else if (onAddToCart) {
      onAddToCart(menu);
    }
  };

  return (
    <div
      className={`
        bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl cursor-pointer
        ${isHighlighted ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}
      `}
      onClick={handleClick}
    >
      <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        <div className="text-6xl">
          {menu.category === "메인" && menu.subCategory === "한식" && "🍚"}
          {menu.category === "메인" && menu.subCategory === "양식" && "🍝"}
          {menu.category === "메인" && menu.subCategory === "중식" && "🥡"}
          {menu.category === "메인" && menu.subCategory === "일식" && "🍜"}
          {menu.category === "메인" && menu.subCategory === "패스트 푸드" && "🍔"}
          {menu.category === "사이드" && menu.subCategory === "감자류" && "🍟"}
          {menu.category === "사이드" && menu.subCategory === "치킨류" && "🍗"}
          {menu.category === "사이드" && menu.subCategory === "빵/튀김" && "🥖"}
          {menu.category === "사이드" && menu.subCategory === "한식 반찬류" && "🥘"}
          {menu.category === "사이드" && menu.subCategory === "가벼운 스낵" && "🥗"}
          {menu.category === "디저트" && menu.subCategory === "케이크류" && "🍰"}
          {menu.category === "디저트" && menu.subCategory === "아이스크림" && "🍦"}
          {menu.category === "디저트" && menu.subCategory === "빙수/시원한 류" && "🧊"}
          {menu.category === "디저트" && menu.subCategory === "한식 디저트" && "🍵"}
          {menu.category === "디저트" && menu.subCategory === "쿠키/빵류" && "🍪"}
          {menu.category === "디저트" && menu.subCategory === "음료" && "☕"}
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-2xl font-bold text-gray-900">{menu.name}</h3>
          <span className="text-xl font-bold text-blue-600">
            {menu.price.toLocaleString()}원
          </span>
        </div>

        <p className="text-gray-600 text-lg mb-3 line-clamp-2">
          {menu.description}
        </p>

        <div className="mb-2">
          <span className="text-sm text-gray-500">
            {typeof menu.calories === 'number' ? `${menu.calories}kcal` : menu.calories}
          </span>
        </div>

        {menu.allergens.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {menu.allergens.slice(0, 5).map((allergen) => (
              <span
                key={allergen}
                className="px-2 py-1 bg-red-100 text-red-700 text-sm rounded-full"
              >
                {allergen}
              </span>
            ))}
            {menu.allergens.length > 5 && (
              <span className="px-2 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                +{menu.allergens.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="text-sm text-gray-600 mb-2">
          {menu.subCategory}
        </div>
      </div>

      {onAddToCart && !onClick && (
        <div className="px-6 pb-6">
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-colors text-lg"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(menu);
            }}
          >
            장바구니 담기
          </button>
        </div>
      )}
    </div>
  );
}
