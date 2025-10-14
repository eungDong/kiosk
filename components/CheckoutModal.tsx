"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { PaymentMethod, MenuItem } from "@/types";
import { useWebSpeechRecognition } from "@/hooks/useWebSpeechRecognition";
import { priceToKorean } from "@/lib/numberToKorean";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalPrice: number;
  cartItems: { menuItem: MenuItem; quantity: number }[];
  onConfirmPayment: (paymentMethod: PaymentMethod) => void;
}

// 상수
const GREETING_DELAY = 300;
const LISTENING_RESUME_DELAY = 500;
const PAYMENT_PROCESSING_TIME = 2000;
const AUTO_CLOSE_DELAY = 5000;

// 주문번호 생성 함수
const generateOrderNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${year}${month}${day}-${random}`;
};

// 결제 방법 설정
const PAYMENT_METHODS = {
  card: { key: 'card' as PaymentMethod, name: '카드 결제', icon: '💳', color: 'blue' },
  cash: { key: 'cash' as PaymentMethod, name: '현금 결제', icon: '💵', color: 'green' },
  coupon: { key: 'coupon' as PaymentMethod, name: '쿠폰 결제', icon: '🎟️', color: 'purple' },
} as const;

export default function CheckoutModal({
  isOpen,
  onClose,
  totalPrice,
  cartItems,
  onConfirmPayment,
}: CheckoutModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGreetedRef = useRef(false);

  const {
    isListening,
    transcript: webTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useWebSpeechRecognition();

  // 장바구니 요약 메모이제이션
  const cartSummary = useMemo(() =>
    cartItems.map(item => `${item.menuItem.name} ${item.quantity}개`).join(', '),
    [cartItems]
  );

  // 가격 한글 표기 메모이제이션
  const priceKorean = useMemo(() => priceToKorean(totalPrice), [totalPrice]);

  // 오디오 정리 함수
  const cleanupAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  // 음성 인식 재시작 조건 체크
  const shouldResumeListening = useCallback(() =>
    !isConfirming && !isProcessing && !isComplete,
    [isConfirming, isProcessing, isComplete]
  );

  // TTS로 음성 재생
  const speakText = useCallback(async (text: string) => {
    try {
      console.log("🔊 [결제 TTS] 음성 합성 시작:", text);
      stopListening();

      const ttsResponse = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!ttsResponse.ok) throw new Error("음성 생성 실패");

      const audioBlob = await ttsResponse.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      cleanupAudio();

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      const handleAudioEnd = () => {
        console.log("✅ [결제 TTS] 음성 재생 완료");
        URL.revokeObjectURL(audioUrl);
        if (shouldResumeListening()) {
          setTimeout(startListening, LISTENING_RESUME_DELAY);
        }
      };

      audio.onended = handleAudioEnd;
      audio.onerror = () => {
        console.error("❌ [결제 TTS] 음성 재생 실패");
        handleAudioEnd();
      };

      await audio.play();
    } catch (err) {
      console.error("❌ [결제 TTS] 에러:", err);
      if (shouldResumeListening()) {
        setTimeout(startListening, LISTENING_RESUME_DELAY);
      }
    }
  }, [stopListening, startListening, cleanupAudio, shouldResumeListening]);

  // 초기 인사말
  useEffect(() => {
    if (isOpen && !hasGreetedRef.current) {
      hasGreetedRef.current = true;
      const greeting = `주문하신 메뉴는 ${cartSummary}입니다. 총 결제 금액은 ${priceKorean}입니다. 결제 방법을 선택해주세요. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요. 취소를 원하시면 취소라고 말씀해주세요.`;
      setAiMessage(greeting);
      setTimeout(() => speakText(greeting), GREETING_DELAY);
    }
  }, [isOpen, cartSummary, priceKorean, speakText]);

  // 결제 처리
  const handlePayment = useCallback(async () => {
    if (!selectedMethod) return;

    stopListening();
    setIsProcessing(true);

    const processingMessage = "결제를 진행하고 있습니다. 잠시만 기다려주세요.";
    setAiMessage(processingMessage);
    await speakText(processingMessage);

    await new Promise(resolve => setTimeout(resolve, PAYMENT_PROCESSING_TIME));

    const newOrderNumber = generateOrderNumber();
    setOrderNumber(newOrderNumber);
    setIsProcessing(false);
    setIsComplete(true);

    const completeMessage = `결제가 완료되었습니다. 주문번호는 ${newOrderNumber.split('').join(' ')} 입니다. 주문번호를 확인하시고 기다려주세요.`;
    setAiMessage(completeMessage);
    await speakText(completeMessage);

    setTimeout(() => {
      onConfirmPayment(selectedMethod);
      setIsComplete(false);
      setSelectedMethod(null);
      setOrderNumber("");
    }, AUTO_CLOSE_DELAY);
  }, [selectedMethod, stopListening, speakText, onConfirmPayment]);

  // 음성 입력 처리
  const processVoiceInput = useCallback(async (input: string) => {
    const lowerInput = input.toLowerCase().replace(/\s+/g, '');

    if (isConfirming && selectedMethod) {
      // 확인 단계
      if (['네', '예', '확인', '결제'].some(word => lowerInput.includes(word))) {
        setIsConfirming(false);
        stopListening();
        await handlePayment();
      } else if (['아니', '취소', '다시'].some(word => lowerInput.includes(word))) {
        setIsConfirming(false);
        setSelectedMethod(null);
        const message = "다시 결제 방법을 선택해주세요. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요.";
        setAiMessage(message);
        await speakText(message);
      }
      return;
    }

    // 취소 명령 처리
    if (lowerInput.includes('취소')) {
      console.log("❌ [결제 취소] 음성으로 취소 명령 받음");
      stopListening();
      cleanupAudio();
      onClose();
      return;
    }

    // 결제 방법 선택
    const methodEntry = Object.entries(PAYMENT_METHODS).find(([key]) =>
      lowerInput.includes(key === 'card' ? '카드' : key === 'cash' ? '현금' : '쿠폰')
    );

    if (methodEntry) {
      const [, method] = methodEntry;
      setSelectedMethod(method.key);
      setIsConfirming(true);
      const confirmMessage = `${method.name}로 ${priceKorean}을 결제하시겠습니까? 네 또는 아니오로 답해주세요.`;
      setAiMessage(confirmMessage);
      await speakText(confirmMessage);
    } else {
      const message = "결제 방법을 인식하지 못했습니다. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요. 취소를 원하시면 '취소'라고 말씀해주세요.";
      setAiMessage(message);
      await speakText(message);
    }
  }, [isConfirming, selectedMethod, priceKorean, stopListening, cleanupAudio, onClose, handlePayment, speakText]);

  // 음성 입력 처리 useEffect
  useEffect(() => {
    if (webTranscript && isOpen && !isProcessing && !isComplete) {
      console.log("📥 [결제] 음성 입력:", webTranscript);
      resetTranscript();
      processVoiceInput(webTranscript);
    }
  }, [webTranscript, isOpen, isProcessing, isComplete, resetTranscript, processVoiceInput]);

  // 모달 닫힐 때 초기화
  useEffect(() => {
    if (!isOpen) {
      setSelectedMethod(null);
      setIsProcessing(false);
      setIsComplete(false);
      setOrderNumber("");
      setAiMessage("");
      setIsConfirming(false);
      hasGreetedRef.current = false;
      stopListening();
      cleanupAudio();
    }
  }, [isOpen, stopListening, cleanupAudio]);

  if (!isOpen) return null;

  // 결제 완료 화면
  if (isComplete) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl text-center">
          <div className="text-9xl mb-6 animate-bounce">✅</div>
          <h2 className="text-4xl font-bold text-green-600 mb-6">결제가 완료되었습니다!</h2>
          <div className="bg-gray-100 rounded-2xl p-6 mb-6">
            <p className="text-xl text-gray-600 mb-2">주문번호</p>
            <p className="text-5xl font-bold text-blue-600">{orderNumber}</p>
          </div>
          <p className="text-2xl text-gray-600 mb-4">주문번호를 확인하시고 기다려주세요.</p>
          <p className="text-lg text-gray-500">5초 후 자동으로 초기 화면으로 이동합니다...</p>
        </div>
      </div>
    );
  }

  // 결제 처리 중 화면
  if (isProcessing) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl text-center">
          <div className="text-9xl mb-6 animate-spin">⚙️</div>
          <h2 className="text-4xl font-bold text-blue-600 mb-4">결제 처리 중...</h2>
          <p className="text-2xl text-gray-600">잠시만 기다려주세요.</p>
        </div>
      </div>
    );
  }

  // 결제 방법 선택 화면
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
          <h2 className="text-4xl font-bold mb-2">결제하기</h2>
          <p className="text-2xl">총 결제 금액: {totalPrice.toLocaleString()}원</p>
        </div>

        <div className="p-8">
          {aiMessage && (
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl shadow-lg p-6 mb-6 border-4 border-purple-300">
              <div className="flex items-center gap-4">
                <div className={`text-5xl ${isListening ? 'listening-pulse' : ''}`}>
                  {isListening ? '🎤' : '🔊'}
                </div>
                <div className="flex-1">
                  <p className="text-gray-700 text-lg mb-2">AI 직원:</p>
                  <p className="text-2xl font-bold text-purple-900">{aiMessage}</p>
                </div>
              </div>
            </div>
          )}

          <h3 className="text-3xl font-bold mb-6 text-gray-900">
            {isConfirming ? '결제를 확인해주세요' : '결제 방법을 선택하세요'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Object.values(PAYMENT_METHODS).map(method => (
              <button
                key={method.key}
                onClick={() => {
                  console.log(`${method.icon} [버튼] ${method.name} 선택`);
                  setSelectedMethod(method.key);
                  stopListening();
                }}
                className={`
                  p-8 rounded-2xl border-4 transition-all text-center
                  ${selectedMethod === method.key
                    ? `border-${method.color}-600 bg-${method.color}-50 shadow-lg scale-105`
                    : 'border-gray-200 hover:border-' + method.color + '-300 hover:shadow-md'
                  }
                `}
              >
                <div className="text-7xl mb-4">{method.icon}</div>
                <h4 className="text-2xl font-bold text-gray-900">{method.name}</h4>
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 font-bold py-6 rounded-2xl text-2xl transition-colors"
            >
              취소
            </button>
            <button
              onClick={handlePayment}
              disabled={!selectedMethod}
              className={`
                flex-1 font-bold py-6 rounded-2xl text-2xl transition-colors
                ${selectedMethod
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {selectedMethod ? '결제하기' : '결제 방법을 선택하세요'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
