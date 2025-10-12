"use client";

import { useEffect } from "react";
import { useVoiceInteraction } from "@/hooks/useVoiceInteraction";
import { MenuItem } from "@/types";
import MenuCard from "./MenuCard";

interface VoiceOrderPageProps {
  menus: MenuItem[];
  onAddToCart: (menu: MenuItem) => void;
  onBack: () => void;
}

export default function VoiceOrderPage({
  menus,
  onAddToCart,
  onBack,
}: VoiceOrderPageProps) {
  const {
    voiceState,
    transcript,
    aiResponse,
    error,
    reset,
    startAutoMode,
  } = useVoiceInteraction();

  useEffect(() => {
    // 컴포넌트가 마운트되면 자동으로 인사말 시작
    console.log("🎬 [VoiceOrderPage] 컴포넌트 마운트 - 자동 모드 시작");
    startAutoMode();

    return () => {
      console.log("🛑 [VoiceOrderPage] 컴포넌트 언마운트 - 리셋");
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 빈 배열로 한 번만 실행되도록 설정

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col">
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
                <p className="text-2xl font-bold text-red-700">{error}</p>
                <p className="text-lg text-red-600 mt-2">
                  다시 말씀해주시면 알아듣겠습니다
                </p>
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
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xl text-gray-700 mb-2">
            💡 음성이 자동으로 인식됩니다. 버튼을 누를 필요가 없습니다.
          </p>
          <p className="text-lg text-gray-600">
            예시: "다시 말해줘", "메인 메뉴 보여줘", "견과류 알레르기가 있어요", "가장 비싼 메뉴는?"
          </p>
        </div>
      </footer>
    </div>
  );
}
