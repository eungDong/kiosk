"use client";

import { useEffect } from "react";
import { useVoiceInteraction } from "@/hooks/useVoiceInteraction";
import { MenuItem, Category } from "@/types";
import MenuCard from "./MenuCard";

interface VoiceOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  menus: MenuItem[];
  onAddToCart: (menu: MenuItem) => void;
}

export default function VoiceOrderModal({
  isOpen,
  onClose,
  menus,
  onAddToCart,
}: VoiceOrderModalProps) {
  const {
    voiceState,
    transcript,
    aiResponse,
    error,
    startListening,
    stopListening,
    reset,
  } = useVoiceInteraction();

  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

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
        return "듣고 있어요...";
      case "processing":
        return "생각하는 중...";
      case "speaking":
        return "말하는 중...";
      default:
        return "음성 주문을 시작하려면 버튼을 눌러주세요";
    }
  };

  const filteredMenus = aiResponse
    ? menus.filter((menu) => {
        if (aiResponse.category && aiResponse.action === "show_category") {
          return menu.category === aiResponse.category;
        }
        if (aiResponse.menu_ids && aiResponse.menu_ids.length > 0) {
          return aiResponse.menu_ids.includes(menu.id);
        }
        return false;
      })
    : [];

  const highlightedMenuIds = aiResponse?.menu_ids || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        <div className="bg-white border-b-4 border-blue-200 p-6 flex justify-between items-center">
          <h2 className="text-4xl font-bold text-gray-900">AI 음성 주문</h2>
          <button
            onClick={onClose}
            className="text-4xl text-gray-600 hover:text-gray-900 w-14 h-14 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="mb-8 text-center">
            <div className={`text-9xl mb-6 ${voiceState === "listening" ? "listening-pulse" : ""}`}>
              {getStateIcon()}
            </div>

            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              {getStateText()}
            </h3>

            {transcript && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 max-w-4xl mx-auto">
                <p className="text-gray-600 text-lg mb-2">내가 말한 내용:</p>
                <p className="text-2xl font-bold text-blue-600">{transcript}</p>
              </div>
            )}

            {aiResponse && (
              <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl shadow-lg p-8 mb-6 max-w-4xl mx-auto border-4 border-purple-300">
                <p className="text-gray-700 text-lg mb-3">AI 응답:</p>
                <p className="text-3xl font-bold text-purple-900 leading-relaxed">
                  {aiResponse.response_text}
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-100 rounded-2xl shadow-lg p-6 mb-6 max-w-4xl mx-auto border-4 border-red-300">
                <p className="text-2xl font-bold text-red-700">{error}</p>
              </div>
            )}
          </div>

          {filteredMenus.length > 0 && (
            <div className="mt-8">
              <h3 className="text-3xl font-bold text-gray-900 mb-6 text-center">
                {aiResponse?.action === "show_category"
                  ? `${aiResponse.category} 메뉴`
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

        <div className="bg-white border-t-4 border-blue-200 p-8">
          <div className="flex gap-4 justify-center max-w-4xl mx-auto">
            {voiceState === "idle" ? (
              <button
                onClick={startListening}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-6 px-12 rounded-2xl text-2xl transition-all shadow-lg hover:shadow-xl"
              >
                🎤 음성 주문 시작
              </button>
            ) : voiceState === "listening" ? (
              <button
                onClick={stopListening}
                className="flex-1 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-6 px-12 rounded-2xl text-2xl transition-all shadow-lg hover:shadow-xl animate-pulse"
              >
                ⏹️ 녹음 중지
              </button>
            ) : (
              <button
                disabled
                className="flex-1 bg-gray-400 text-white font-bold py-6 px-12 rounded-2xl text-2xl cursor-not-allowed"
              >
                {voiceState === "processing" ? "⚙️ 처리 중..." : "🔊 말하는 중..."}
              </button>
            )}

            {voiceState === "idle" && (transcript || aiResponse) && (
              <button
                onClick={reset}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-6 px-12 rounded-2xl text-2xl transition-all shadow-lg hover:shadow-xl"
              >
                🔄 초기화
              </button>
            )}
          </div>

          <div className="mt-6 text-center text-gray-600 text-lg">
            <p>예시: "달콤한 디저트 보여줘", "가장 비싼 메뉴는?", "견과류 알레르기가 있어요"</p>
          </div>
        </div>
      </div>
    </div>
  );
}
