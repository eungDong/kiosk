"use client";

import { useState, useMemo } from "react";
import { MenuItem, CartItem, PaymentMethod } from "@/types";
import MenuGrid from "./MenuGrid";
import CartButton from "./CartButton";
import CartModal from "./CartModal";
import MenuDetailModal from "./MenuDetailModal";
import CheckoutModal from "./CheckoutModal";
import { categories } from "@/data/menu";

interface TouchOrderPageProps {
  menus: MenuItem[];
  onBack: () => void;
}

export default function TouchOrderPage({ menus, onBack }: TouchOrderPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("All");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isMenuDetailModalOpen, setIsMenuDetailModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // 선택된 메인 카테고리의 서브 카테고리 목록
  const availableSubCategories = useMemo(() => {
    if (selectedCategory === "All") return [];

    const uniqueSubCategories = new Set<string>();
    menus
      .filter((menu) => menu.category === selectedCategory)
      .forEach((menu) => uniqueSubCategories.add(menu.subCategory));

    return Array.from(uniqueSubCategories);
  }, [menus, selectedCategory]);

  const filteredMenus = useMemo(() => {
    if (selectedCategory === "All") {
      return menus;
    }

    let filtered = menus.filter((menu) => menu.category === selectedCategory);

    if (selectedSubCategory !== "All") {
      filtered = filtered.filter((menu) => menu.subCategory === selectedSubCategory);
    }

    return filtered;
  }, [menus, selectedCategory, selectedSubCategory]);

  // 메인 카테고리 변경 시 서브 카테고리 초기화
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSelectedSubCategory("All");
  };

  const totalPrice = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + item.menuItem.price * item.quantity,
      0
    );
  }, [cartItems]);

  const handleAddToCart = (menu: MenuItem) => {
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.menuItem.id === menu.id);
      if (existingItem) {
        return prev.map((item) =>
          item.menuItem.id === menu.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { menuItem: menu, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (menuId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(menuId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.menuItem.id === menuId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (menuId: number) => {
    setCartItems((prev) => prev.filter((item) => item.menuItem.id !== menuId));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsCartModalOpen(false);
    setIsCheckoutModalOpen(true);
  };

  const totalItemCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  const handleMenuClick = (menu: MenuItem) => {
    setSelectedMenu(menu);
    setIsMenuDetailModalOpen(true);
  };

  const handleConfirmPayment = (paymentMethod: PaymentMethod) => {
    console.log("Payment confirmed:", { paymentMethod, cartItems, totalPrice });
    setCartItems([]);
    setIsCheckoutModalOpen(false);
    setSelectedCategory("All");
    // 초기 페이지로 이동
    onBack();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* 장바구니 버튼 */}
      <CartButton
        itemCount={totalItemCount}
        onClick={() => setIsCartModalOpen(true)}
      />

      <header className="bg-white shadow-lg border-b-4 border-blue-300 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Elder Ease
            </h1>
            <button
              onClick={onBack}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl text-lg transition-colors"
            >
              ← 뒤로 가기
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => handleCategoryChange(category.value)}
                className={`
                  px-6 py-3 rounded-xl font-bold text-lg whitespace-nowrap transition-all
                  ${
                    selectedCategory === category.value
                      ? "bg-blue-600 text-white shadow-lg scale-105"
                      : "bg-white text-gray-700 hover:bg-gray-100 shadow"
                  }
                `}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* 세부 카테고리 필터 */}
          {availableSubCategories.length > 0 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedSubCategory("All")}
                className={`
                  px-4 py-2 rounded-lg font-semibold text-base whitespace-nowrap transition-all
                  ${
                    selectedSubCategory === "All"
                      ? "bg-purple-500 text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm"
                  }
                `}
              >
                전체
              </button>
              {availableSubCategories.map((subCategory) => (
                <button
                  key={subCategory}
                  onClick={() => setSelectedSubCategory(subCategory)}
                  className={`
                    px-4 py-2 rounded-lg font-semibold text-base whitespace-nowrap transition-all
                    ${
                      selectedSubCategory === subCategory
                        ? "bg-purple-500 text-white shadow-md scale-105"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm"
                    }
                  `}
                >
                  {subCategory}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {filteredMenus.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-9xl mb-6">🔍</div>
            <p className="text-3xl font-bold text-gray-600">
              메뉴가 없습니다
            </p>
          </div>
        ) : (
          <MenuGrid menus={filteredMenus} onClick={handleMenuClick} />
        )}
      </div>

      {/* 메뉴 상세 모달 */}
      <MenuDetailModal
        isOpen={isMenuDetailModalOpen}
        onClose={() => setIsMenuDetailModalOpen(false)}
        menu={selectedMenu}
        onAddToCart={handleAddToCart}
      />

      {/* 장바구니 모달 */}
      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      {/* 결제 모달 */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        totalPrice={totalPrice}
        onConfirmPayment={handleConfirmPayment}
      />

      <footer className="mt-12 bg-white border-t-4 border-blue-300 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-600 text-lg">
            원하시는 메뉴를 터치하여 주문해주세요
          </p>
        </div>
      </footer>
    </div>
  );
}
