'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { menuData, getAllCategories, getSubCategories, getMenuBySubCategory } from '@/lib/menuData';
import { useCart } from '@/hooks/useCart';
import { MenuItem, OrderType, PaymentMethod } from '@/types';

export default function ManualOrderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderTypeParam = searchParams.get('type') as OrderType;

  const { items, orderType, setOrderType, addItem, removeItem, updateQuantity, getTotalAmount, getTotalItems, setPaymentMethod, clearCart } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'menu' | 'cart' | 'payment' | 'complete'>('menu');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    if (orderTypeParam) {
      setOrderType(orderTypeParam);
    }
  }, [orderTypeParam, setOrderType]);

  const categories = getAllCategories();

  const handleAddToCart = (menuItem: MenuItem, quantity: number = 1) => {
    addItem(menuItem, quantity);
    setSelectedMenuItem(null); // 모달 닫기
  };

  const handleMenuItemClick = (menuItem: MenuItem) => {
    setSelectedMenuItem(menuItem);
  };

  const handlePayment = (method: PaymentMethod) => {
    setPaymentMethod(method);
    // 주문 번호 생성
    const orderNum = Math.floor(Math.random() * 9000 + 1000).toString();
    setOrderNumber(orderNum);
    setCurrentView('complete');

    // 5초 후 랜딩 페이지로 이동
    setTimeout(() => {
      clearCart();
      router.push('/');
    }, 5000);
  };

  // 메뉴판 렌더링
  const renderMenuBoard = () => {
    if (!selectedCategory) {
      // 카테고리 선택
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className="bg-white hover:bg-blue-50 rounded-2xl shadow-lg p-8 transition-all duration-300 hover:scale-105"
            >
              <h3 className="text-3xl font-bold text-gray-800">{category}</h3>
            </button>
          ))}
        </div>
      );
    }

    if (!selectedSubCategory) {
      // 서브카테고리 선택
      const subCategories = getSubCategories(selectedCategory);
      return (
        <div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="mb-6 px-6 py-3 bg-gray-900 hover:bg-gray-950 rounded-xl text-lg font-semibold"
          >
            ← 뒤로가기
          </button>
          <h2 className="text-gray-600 text-3xl font-bold mb-6">{selectedCategory}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {subCategories.map((subCategory) => (
              <button
                key={subCategory}
                onClick={() => setSelectedSubCategory(subCategory)}
                className="bg-white hover:bg-green-50 rounded-xl shadow-md p-6 transition-all duration-300 hover:scale-105"
              >
                <h4 className="text-xl font-bold text-gray-800">{subCategory}</h4>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 메뉴 아이템 표시
    const menuItems = getMenuBySubCategory(selectedCategory, selectedSubCategory);
    return (
      <div>
        <button
          onClick={() => setSelectedSubCategory(null)}
          className="mb-6 px-6 py-3 bg-gray-900 hover:bg-gray-950 rounded-xl text-lg font-semibold"
        >
          ← 뒤로가기
        </button>
        <h2 className=" text-gray-600 text-3xl font-bold mb-2">{selectedCategory} - {selectedSubCategory}</h2>
        <div className=" text-gray-600 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleMenuItemClick(item)}
              className="bg-white hover:bg-yellow-50 rounded-xl shadow-md p-4 transition-all duration-300 hover:scale-105 text-left"
            >
              <div className="aspect-square bg-gray-200 rounded-lg mb-3 flex items-center justify-center text-4xl">
                🍽️
              </div>
              <h4 className="font-bold text-gray-600 text-lg mb-1">{item.name}</h4>
              <p className="text-sm text-gray-600 mb-1">{item.calories} kcal</p>
              <p className="text-lg font-bold text-blue-600">{item.price?.toLocaleString()}원</p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // 장바구니 렌더링
  const renderCart = () => {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl text-gray-600 font-bold mb-6">장바구니</h2>
        {items.length === 0 ? (
          <p className="text-gray-500 text-center py-8">장바구니가 비어있습니다.</p>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {items.map((item) => (
                <div key={item.menuItem.name} className="flex justify-between items-center border-b pb-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-600 text-lg">{item.menuItem.name}</h4>
                    <p className="text-sm text-gray-900">{item.menuItem.price?.toLocaleString()}원</p>
                  </div>
                  <div className="flex text-gray-600 items-center gap-4">
                    <button
                      onClick={() => updateQuantity(item.menuItem.name, item.quantity - 1)}
                      className=" text-gray-50 w-10 h-10 bg-gray-900 hover:bg-gray-600 rounded-lg font-bold text-xl"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-bold text-xl">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.menuItem.name, item.quantity + 1)}
                      className=" text-gray-50 w-10 h-10 bg-gray-900 hover:bg-gray-600 rounded-lg font-bold text-xl"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.menuItem.name)}
                      className="ml-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t pt-6">
              <div className="flex justify-between text-2xl text-gray-600 font-bold mb-6">
                <span>총 금액:</span>
                <span className="text-blue-600">{getTotalAmount().toLocaleString()}원</span>
              </div>
              <button
                onClick={() => setCurrentView('payment')}
                className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xl font-bold transition-colors"
              >
                결제하기
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  // 결제 화면 렌더링
  const renderPayment = () => {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
        <h2 className="text-3xl text-gray-600 font-bold mb-8">결제 방식 선택</h2>
        <div className="space-y-4">
          <button
            onClick={() => handlePayment('card')}
            className="w-full py-6 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-2xl font-bold transition-colors"
          >
            💳 카드 결제
          </button>
          <button
            onClick={() => handlePayment('cash')}
            className="w-full py-6 bg-green-500 hover:bg-green-600 text-white rounded-xl text-2xl font-bold transition-colors"
          >
            💵 현금 결제
          </button>
          <button
            onClick={() => handlePayment('coupon')}
            className="w-full py-6 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-2xl font-bold transition-colors"
          >
            🎟️ 쿠폰 결제
          </button>
        </div>
        <button
          onClick={() => setCurrentView('cart')}
          className="w-full mt-6 py-4 bg-gray-900 hover:bg-gray-600 rounded-xl text-xl font-semibold"
        >
          ← 뒤로가기
        </button>
      </div>
    );
  };

  // 주문 완료 화면 렌더링
  const renderComplete = () => {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-12 max-w-2xl mx-auto text-center">
        <div className="text-8xl mb-8">✅</div>
        <h2 className="text-4xl font-bold mb-6">주문이 완료되었습니다!</h2>
        <div className="text-6xl font-bold text-blue-600 mb-8">주문번호: {orderNumber}</div>
        <p className="text-xl text-gray-600">5초 후 자동으로 처음 화면으로 돌아갑니다.</p>
      </div>
    );
  };

  // 메뉴 상세보기 모달 컴포넌트
  const MenuDetailModal = () => {
    const [quantity, setQuantity] = useState(1);

    if (!selectedMenuItem) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedMenuItem(null)}>
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="p-8">
            {/* 헤더 */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedMenuItem.name}</h2>
                <p className="text-2xl font-bold text-blue-600">{selectedMenuItem.price?.toLocaleString()}원</p>
              </div>
              <button
                onClick={() => setSelectedMenuItem(null)}
                className="text-gray-500 hover:text-gray-700 text-3xl font-bold"
              >
                ×
              </button>
            </div>

            {/* 이미지 */}
            <div className="aspect-video bg-gray-200 rounded-xl mb-6 flex items-center justify-center text-8xl">
              🍽️
            </div>

            {/* 상세 정보 */}
            <div className="space-y-4 mb-6">
              {selectedMenuItem.description && (
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">메뉴 설명</h3>
                  <p className="text-gray-700 leading-relaxed">{selectedMenuItem.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">칼로리</h3>
                  <p className="text-gray-700">{selectedMenuItem.calories} kcal</p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">알레르기 정보</h3>
                  <p className="text-gray-700">{selectedMenuItem.allergies.join(', ')}</p>
                </div>
              </div>

              {selectedMenuItem.ingredients && selectedMenuItem.ingredients.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">주요 재료</h3>
                  <p className="text-gray-700">{selectedMenuItem.ingredients.join(', ')}</p>
                </div>
              )}

              {selectedMenuItem.recommendedFor && selectedMenuItem.recommendedFor.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">✅ 추천 대상</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {selectedMenuItem.recommendedFor.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedMenuItem.notRecommendedFor && selectedMenuItem.notRecommendedFor.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">⚠️ 비추천 대상</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {selectedMenuItem.notRecommendedFor.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 수량 선택 */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3">수량 선택</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 bg-gray-900 hover:bg-gray-700 text-white rounded-lg font-bold text-2xl"
                >
                  -
                </button>
                <span className="w-16 text-center font-bold text-2xl">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 bg-gray-900 hover:bg-gray-700 text-white rounded-lg font-bold text-2xl"
                >
                  +
                </button>
              </div>
            </div>

            {/* 장바구니 추가 버튼 */}
            <button
              onClick={() => handleAddToCart(selectedMenuItem, quantity)}
              className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xl font-bold transition-colors"
            >
              장바구니에 담기 ({(selectedMenuItem.price! * quantity).toLocaleString()}원)
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (currentView === 'complete') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        {renderComplete()}
      </div>
    );
  }

  if (currentView === 'payment') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        {renderPayment()}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              {orderType === 'dine-in' ? '먹고가기' : '포장하기'}
            </h1>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-2 bg-gray-900 hover:bg-gray-600 rounded-xl font-semibold"
            >
              ← 처음으로
            </button>
          </div>
          <button
            onClick={() => setCurrentView('cart')}
            className="relative px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-xl transition-colors"
          >
            🛒 장바구니 ({getTotalItems()})
          </button>
        </div>

        {/* 메인 컨텐츠 */}
        {currentView === 'menu' && renderMenuBoard()}
        {currentView === 'cart' && renderCart()}
      </div>

      {/* 메뉴 상세보기 모달 */}
      <MenuDetailModal />
    </div>
  );
}
