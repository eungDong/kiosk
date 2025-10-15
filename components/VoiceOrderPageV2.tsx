"use client";

import { useEffect, useState } from "react";
import { useVoiceInteractionV2 } from "@/hooks/useVoiceInteractionV2";
import { MenuItem, PaymentMethod } from "@/types";
import MenuCard from "./MenuCard";
import CheckoutModal from "./CheckoutModal";
import CartButton from "./CartButton";
import CartModal from "./CartModal";

interface VoiceOrderPageProps {
  menus: MenuItem[];
  onAddToCart: (menu: MenuItem, quantity?: number) => void;
  onBack: () => void;
  cartItems: { menuItem: MenuItem; quantity: number }[];
  totalPrice: number;
  onUpdateQuantity: (menuId: number, quantity: number) => void;
  onRemoveItem: (menuId: number) => void;
}

export default function VoiceOrderPageV2({
  menus,
  onAddToCart,
  onBack,
  cartItems,
  totalPrice,
  onUpdateQuantity,
  onRemoveItem,
}: VoiceOrderPageProps) {
  const {
    voiceState,
    transcript,
    aiResponse,
    error,
    startAutoMode,
    reset,
    pause,
    resume,
    resumeWithGreeting,
    webTranscript,
    webError,
    processUserInput,
    resetTranscript,
  } = useVoiceInteractionV2(cartItems);

  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [processedResponseId, setProcessedResponseId] = useState<string | null>(null);

  // 컴포넌트 마운트 시 한 번만 실행
  useEffect(() => {
    console.log("🎬 [VoiceOrderPageV2] 컴포넌트 마운트 - 자동 모드 시작");
    startAutoMode();

    return () => {
      console.log("🛑 [VoiceOrderPageV2] 컴포넌트 언마운트 - 리셋");
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 빈 배열로 한 번만 실행

  // AI 응답에 따라 장바구니 추가 또는 결제 모달 열기
  useEffect(() => {
    if (aiResponse) {
      // 고유 ID 생성 (응답 텍스트 + 액션 + 메뉴 ID로 식별)
      const responseId = `${aiResponse.response_text}_${aiResponse.action}_${aiResponse.menu_ids?.join(',') || ''}`;

      // 이미 처리한 응답이면 스킵
      if (processedResponseId === responseId) {
        console.log("⏭️ [장바구니] 이미 처리한 응답입니다. 스킵.");
        return;
      }

      // 장바구니에 메뉴 추가
      if (aiResponse.action === "add_to_cart" && aiResponse.menu_ids && aiResponse.menu_ids.length > 0) {
        console.log("🛒 [장바구니] 메뉴 추가:", aiResponse.menu_ids, "수량:", aiResponse.quantities);
        aiResponse.menu_ids.forEach((menuId, index) => {
          const menu = menus.find((m) => m.id === menuId);
          if (menu) {
            // quantities 배열이 있으면 해당 수량을, 없으면 1을 사용
            const quantity = aiResponse.quantities && aiResponse.quantities[index]
              ? aiResponse.quantities[index]
              : 1;
            onAddToCart(menu, quantity);
            console.log("✅ [장바구니] 추가 완료:", menu.name, "x", quantity);
          }
        });
        setProcessedResponseId(responseId);
      }

      // 결제 모달 열기
      if (aiResponse.action === "checkout") {
        console.log("💳 [결제] 결제 모달 열기");
        // 결제 모달 열기 전에 메인 음성 인식 일시 중지
        pause();
        setIsCheckoutModalOpen(true);
        setProcessedResponseId(responseId);
      }
    }
  }, [aiResponse, pause, menus, onAddToCart, processedResponseId]);

  // Web Speech 결과가 들어오면 처리 - 안정적으로 한 번만 처리
  useEffect(() => {
    if (webTranscript && voiceState !== "processing" && voiceState !== "speaking") {
      console.log("📥 [Web Speech] 음성 입력 받음:", webTranscript);
      resetTranscript();
      processUserInput(webTranscript);
    }
  }, [webTranscript, voiceState, processUserInput, resetTranscript]);

  // Web Speech 에러를 error state로 전달
  useEffect(() => {
    if (webError) {
      console.log("❌ [Web Speech] 에러:", webError);
    }
  }, [webError]);

  const getStateIcon = () => {
    switch (voiceState) {
      case "listening":
        return "🎤";
      case "processing":
        return "⚙️";
      case "speaking":
        return "🔊";
      default:
        return "💬";
    }
  };

  const getStateText = () => {
    switch (voiceState) {
      case "listening":
        return "듣고 있어요... 말씀해주세요";
      case "processing":
        return "생각하는 중입니다...";
      case "speaking":
        return "답변 중입니다";
      default:
        return "준비 중...";
    }
  };

  const getStateDescription = () => {
    switch (voiceState) {
      case "listening":
        return "음성이 자동으로 인식됩니다. 편하게 말씀해주세요.";
      case "processing":
        return "고객님의 말씀을 이해하고 있습니다.";
      case "speaking":
        return "AI 직원이 응답하고 있습니다. 잠시만 기다려주세요.";
      default:
        return "";
    }
  };

  const filteredMenus = aiResponse
    ? menus.filter((menu) => {
        // 메인 카테고리만 표시
        if (aiResponse.category && aiResponse.action === "show_category" && !aiResponse.subCategory) {
          return menu.category === aiResponse.category;
        }
        // 세부 카테고리 표시
        if (aiResponse.category && aiResponse.subCategory && aiResponse.action === "show_subcategory") {
          return menu.category === aiResponse.category && menu.subCategory === aiResponse.subCategory;
        }
        // 특정 메뉴 ID로 필터링
        if (aiResponse.menu_ids && aiResponse.menu_ids.length > 0) {
          return aiResponse.menu_ids.includes(menu.id);
        }
        return false;
      })
    : [];

  const highlightedMenuIds = aiResponse?.menu_ids || [];


  const handleCartCheckout = () => {
    console.log("💳 [장바구니 결제] 장바구니에서 결제 버튼 클릭 - 메인 음성 일시 중지");
    // 메인 음성 인식 일시 중지
    pause();
    setIsCartModalOpen(false);
    setIsCheckoutModalOpen(true);
  };

  const handleConfirmPayment = (paymentMethod: PaymentMethod) => {
    console.log("✅ [결제] 결제 완료:", { paymentMethod, cartItems, totalPrice });

    // 주문번호 생성
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const newOrderNumber = `${year}${month}${day}-${random}`;

    setOrderNumber(newOrderNumber);
    setIsCheckoutModalOpen(false);

    // 5초 후 초기 페이지로 이동
    setTimeout(() => {
      onBack();
    }, 5000);
  };

  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // 주문 완료 화면
  if (orderNumber) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl text-center">
          <div className="text-9xl mb-6 animate-bounce">✅</div>
          <h2 className="text-5xl font-bold text-green-600 mb-6">
            주문이 완료되었습니다!
          </h2>
          <div className="bg-gray-100 rounded-2xl p-6 mb-6">
            <p className="text-xl text-gray-600 mb-2">주문번호</p>
            <p className="text-5xl font-bold text-blue-600">{orderNumber}</p>
          </div>
          <p className="text-2xl text-gray-600 mb-4">
            주문번호를 확인하시고 기다려주세요.
          </p>
          <p className="text-lg text-gray-500">
            5초 후 자동으로 초기 화면으로 이동합니다...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col">
      {/* 장바구니 버튼 */}
      <CartButton
        itemCount={totalItemCount}
        onClick={() => setIsCartModalOpen(true)}
      />

      {/* 헤더 */}
      <header className="bg-white shadow-lg border-b-4 border-purple-300 p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
            🎤 음성 주문 모드
          </h1>
          <button
            onClick={onBack}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl text-lg transition-colors"
          >
            ← 뒤로 가기
          </button>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto">
          {/* 상태 표시 영역 */}
          <div className="mb-8 text-center">
            <div className={`text-9xl mb-6 ${voiceState === "listening" ? "listening-pulse" : ""}`}>
              {getStateIcon()}
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              {getStateText()}
            </h2>

            {getStateDescription() && (
              <p className="text-2xl text-gray-600 mb-6">
                {getStateDescription()}
              </p>
            )}

            {/* 사용자 발화 표시 */}
            {transcript && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 max-w-4xl mx-auto border-4 border-blue-300">
                <p className="text-gray-600 text-xl mb-2">고객님께서 말씀하신 내용:</p>
                <p className="text-3xl font-bold text-blue-600">{transcript}</p>
              </div>
            )}

            {/* AI 응답 표시 */}
            {aiResponse && (
              <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl shadow-lg p-8 mb-6 max-w-4xl mx-auto border-4 border-purple-300">
                <p className="text-gray-700 text-xl mb-3">AI 직원:</p>
                <p className="text-3xl font-bold text-purple-900 leading-relaxed">
                  {aiResponse.response_text}
                </p>
              </div>
            )}

            {/* 에러 메시지 */}
            {error && (
              <div className="bg-red-100 rounded-2xl shadow-lg p-6 mb-6 max-w-4xl mx-auto border-4 border-red-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-6xl">⚠️</div>
                  <div className="flex-1">
                    <p className="text-2xl font-bold text-red-700 mb-2">{error}</p>
                    {error.includes('마이크 권한') && (
                      <div className="text-lg text-red-600">
                        <p className="mb-2">1. 브라우저 주소창 왼쪽의 자물쇠 🔒 아이콘 클릭</p>
                        <p className="mb-2">2. "마이크" 권한을 "허용"으로 변경</p>
                        <p>3. 페이지 새로고침</p>
                      </div>
                    )}
                    {error.includes('지원하지 않습니다') && (
                      <p className="text-lg text-red-600">
                        Chrome 브라우저를 사용해주세요. (Safari, Firefox는 지원하지 않습니다)
                      </p>
                    )}
                    {error.includes('중단되었습니다') && (
                      <div className="text-lg text-red-600">
                        <p className="mb-2 font-bold">가능한 원인:</p>
                        <p className="mb-1">• 다른 브라우저 탭에서 마이크를 사용 중</p>
                        <p className="mb-1">• 다른 앱(Zoom, Skype 등)이 마이크를 사용 중</p>
                        <p className="mb-1">• 여러 음성 인식 인스턴스가 동시에 실행 중</p>
                        <p className="mt-3 font-bold">해결 방법: 페이지를 새로고침해주세요</p>
                      </div>
                    )}
                    {!error.includes('마이크 권한') && !error.includes('지원하지 않습니다') && !error.includes('중단되었습니다') && (
                      <p className="text-lg text-red-600 mt-2">
                        문제가 지속되면 페이지를 새로고침해주세요
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl text-xl transition-colors"
                >
                  페이지 새로고침
                </button>
              </div>
            )}
          </div>

          {/* 추천 메뉴 표시 */}
          {filteredMenus.length > 0 && (
            <div className="mt-8">
              <h3 className="text-4xl font-bold text-gray-900 mb-6 text-center">
                {aiResponse?.action === "show_category" && !aiResponse.subCategory
                  ? `${aiResponse.category} 메뉴`
                  : aiResponse?.action === "show_subcategory" && aiResponse.subCategory
                  ? `${aiResponse.category} > ${aiResponse.subCategory}`
                  : "추천 메뉴"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {filteredMenus.map((menu) => (
                  <MenuCard
                    key={menu.id}
                    menu={menu}
                    onAddToCart={onAddToCart}
                    isHighlighted={highlightedMenuIds.includes(menu.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 푸터 안내 */}
      <footer className="bg-white border-t-4 border-purple-300 py-6">
        <div className="max-w-7xl mx-auto px-6">
          {/* 장바구니 정보 */}
          {cartItems.length > 0 && (
            <div className="bg-blue-50 rounded-2xl p-6 mb-4 border-2 border-blue-300">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">🛒 장바구니</h3>
              <div className="space-y-2 mb-4">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex justify-between items-center text-lg">
                    <span className="text-gray-800">
                      {item.menuItem.name} x {item.quantity}
                    </span>
                    <span className="font-bold text-blue-600">
                      {(item.menuItem.price * item.quantity).toLocaleString()}원
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t-2 border-blue-200 flex justify-between items-center">
                <span className="text-2xl font-bold text-gray-900">총 금액</span>
                <span className="text-3xl font-bold text-blue-600">
                  {totalPrice.toLocaleString()}원
                </span>
              </div>
            </div>
          )}

          {/* 안내 메시지 */}
          <div className="text-center">
            <p className="text-xl text-gray-700 mb-2">
              💡 음성이 자동으로 인식됩니다. 버튼을 누를 필요가 없습니다.
            </p>
            <p className="text-lg text-gray-600">
              예시: "다시 말해줘", "메인 메뉴 보여줘", "불고기 덮밥 주문할게", "결제할게"
            </p>
          </div>
        </div>
      </footer>

      {/* 장바구니 모달 */}
      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={onUpdateQuantity}
        onRemoveItem={onRemoveItem}
        onCheckout={handleCartCheckout}
      />

      {/* 결제 모달 */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => {
          console.log("💳 [결제 모달] 닫기 - 메인 음성 재개 + 인사말 재생");
          setIsCheckoutModalOpen(false);
          // 결제 모달 닫을 때 인사말과 함께 메인 음성 인식 재개
          setTimeout(() => {
            resumeWithGreeting();
          }, 500);
        }}
        totalPrice={totalPrice}
        cartItems={cartItems}
        onConfirmPayment={handleConfirmPayment}
      />
    </div>
  );
}
