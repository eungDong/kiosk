'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <h1 className="text-5xl font-bold text-gray-800 mb-16">음성주문 키오스크</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        {/* 먹고가기 버튼 */}
        <button
          onClick={() => router.push('/manual-order?type=dine-in')}
          className="bg-white hover:bg-blue-50 rounded-3xl shadow-2xl p-12 transition-all duration-300 hover:scale-105 active:scale-95 border-4 border-blue-200"
        >
          <div className="text-6xl mb-6">🍽️</div>
          <h2 className="text-3xl font-bold text-gray-800">먹고가기</h2>
        </button>

        {/* 포장하기 버튼 */}
        <button
          onClick={() => router.push('/manual-order?type=takeout')}
          className="bg-white hover:bg-green-50 rounded-3xl shadow-2xl p-12 transition-all duration-300 hover:scale-105 active:scale-95 border-4 border-green-200"
        >
          <div className="text-6xl mb-6">📦</div>
          <h2 className="text-3xl font-bold text-gray-800">포장하기</h2>
        </button>

        {/* AI 주문 버튼 */}
        <button
          onClick={() => router.push('/ai-order')}
          className="bg-gradient-to-br from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 rounded-3xl shadow-2xl p-12 transition-all duration-300 hover:scale-105 active:scale-95 border-4 border-purple-300"
        >
          <div className="text-6xl mb-6">🎤</div>
          <h2 className="text-3xl font-bold text-white">AI 주문</h2>
        </button>
      </div>

      <p className="mt-16 text-gray-600 text-lg">원하시는 주문 방식을 선택해주세요</p>
    </div>
  );
}
