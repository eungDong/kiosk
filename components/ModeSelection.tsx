"use client";

interface ModeSelectionProps {
  onSelectMode: (mode: "touch" | "voice") => void;
}

export default function ModeSelection({ onSelectMode }: ModeSelectionProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-8">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-16">
          <h1 className="text-7xl font-bold text-white mb-6 drop-shadow-2xl">
            Elder Ease 
          </h1>
          <p className="text-3xl text-white/90 drop-shadow-lg">
            주문 방식을 선택해주세요
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 터치 주문 모드 */}
          <button
            onClick={() => onSelectMode("touch")}
            className="group bg-white rounded-3xl p-12 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
          >
            <div className="text-9xl mb-8 group-hover:scale-110 transition-transform">
              👆
            </div>
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              터치 주문
            </h2>
            <p className="text-2xl text-gray-600 mb-6">
              화면을 직접 터치하여<br />메뉴를 선택하고 주문합니다
            </p>
            <div className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl text-xl font-bold group-hover:bg-blue-700 transition-colors">
              터치 주문 시작하기
            </div>
          </button>

          {/* 음성 주문 모드 */}
          <button
            onClick={() => onSelectMode("voice")}
            className="group bg-white rounded-3xl p-12 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
          >
            <div className="text-9xl mb-8 group-hover:scale-110 transition-transform">
              🎤
            </div>
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              음성 주문
            </h2>
            <p className="text-2xl text-gray-600 mb-6">
              AI 직원과 대화하며<br />음성으로 주문합니다
            </p>
            <div className="inline-block bg-purple-600 text-white px-8 py-4 rounded-xl text-xl font-bold group-hover:bg-purple-700 transition-colors">
              음성 주문 시작하기
            </div>
          </button>
        </div>

        <div className="text-center mt-12">
          <p className="text-xl text-white/80">
            💡 시각장애인 및 노약자 분들은 음성 주문을 권장합니다
          </p>
        </div>
      </div>
    </div>
  );
}
