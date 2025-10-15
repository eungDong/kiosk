"use client";

import { useState, useEffect, useRef, useCallback } from "react";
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

// 주문번호 생성 함수
function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${year}${month}${day}-${random}`;
}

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
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [voiceState, setVoiceState] = useState<"idle" | "listening" | "processing">("idle");
  const [aiMessage, setAiMessage] = useState<string>("");
  const [isConfirming, setIsConfirming] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGreetedRef = useRef(false);

  const {
    isListening,
    transcript: webTranscript,
    error: webError,
    startListening,
    stopListening,
    resetTranscript,
  } = useWebSpeechRecognition();

  // TTS로 음성 재생
  const speakText = useCallback(async (text: string) => {
    try {
      console.log("🔊 [결제 TTS] 음성 합성 시작:", text);
      stopListening();

      const ttsResponse = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });

      if (!ttsResponse.ok) {
        throw new Error("음성 생성 실패");
      }

      const audioBlob = await ttsResponse.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        console.log("✅ [결제 TTS] 음성 재생 완료");
        URL.revokeObjectURL(audioUrl);

        // 음성 재생 후 다시 듣기 시작
        if (!isConfirming && !isProcessing && !isComplete) {
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      audio.onerror = () => {
        console.error("❌ [결제 TTS] 음성 재생 실패");
        URL.revokeObjectURL(audioUrl);
        if (!isConfirming && !isProcessing && !isComplete) {
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      await audio.play();
    } catch (err) {
      console.error("❌ [결제 TTS] 에러:", err);
      if (!isConfirming && !isProcessing && !isComplete) {
        setTimeout(() => {
          startListening();
        }, 500);
      }
    }
  }, [startListening, stopListening, isConfirming, isProcessing, isComplete]);

  // 초기 인사말 (700ms 지연 후 시작)
  useEffect(() => {
    if (isOpen && !hasGreetedRef.current) {
      hasGreetedRef.current = true;

      // 장바구니 내역 생성
      const cartSummary = cartItems.map(item =>
        `${item.menuItem.name} ${item.quantity}개`
      ).join(', ');

      const priceKorean = priceToKorean(totalPrice);
      const greeting = `주문하신 메뉴는 ${cartSummary}입니다. 총 결제 금액은 ${priceKorean}입니다. 결제 방법을 선택해주세요. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요. 취소를 원하시면 취소라고 말씀해주세요.`;
      setAiMessage(greeting);

      // 메뉴 AI의 응답이 끝날 시간을 주기 위해 300ms 지연
      setTimeout(() => {
        speakText(greeting);
      }, 300);
    }
  }, [isOpen, totalPrice, cartItems, speakText]);

  // 음성 입력 처리
  useEffect(() => {
    if (webTranscript && isOpen && !isProcessing && !isComplete) {
      console.log("📥 [결제] 음성 입력:", webTranscript);
      resetTranscript();
      processVoiceInput(webTranscript);
    }
  }, [webTranscript, isOpen, isProcessing, isComplete]);

  // 음성 입력 처리 함수
  const processVoiceInput = async (input: string) => {
    const lowerInput = input.toLowerCase().replace(/\s+/g, '');

    if (isConfirming && selectedMethod) {
      // 확인 단계
      if (lowerInput.includes('네') || lowerInput.includes('예') || lowerInput.includes('확인') || lowerInput.includes('결제')) {
        setIsConfirming(false);
        stopListening();
        await handlePayment();
      } else if (lowerInput.includes('아니') || lowerInput.includes('취소') || lowerInput.includes('다시')) {
        setIsConfirming(false);
        setSelectedMethod(null);
        const message = "다시 결제 방법을 선택해주세요. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요.";
        setAiMessage(message);
        await speakText(message);
      }
    } else {
      // 결제 방법 선택 단계

      // 취소 명령 처리
      if (lowerInput.includes('취소')) {
        console.log("❌ [결제 취소] 음성으로 취소 명령 받음");
        stopListening();
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        onClose();
        return;
      }

      let method: PaymentMethod | null = null;
      let methodName = "";

      if (lowerInput.includes('카드')) {
        method = 'card';
        methodName = '카드 결제';
      } else if (lowerInput.includes('현금')) {
        method = 'cash';
        methodName = '현금 결제';
      } else if (lowerInput.includes('쿠폰')) {
        method = 'coupon';
        methodName = '쿠폰 결제';
      }

      if (method) {
        setSelectedMethod(method);
        setIsConfirming(true);
        const priceKorean = priceToKorean(totalPrice);
        const confirmMessage = `${methodName}로 ${priceKorean}을 결제하시겠습니까? 네 또는 아니오로 답해주세요.`;
        setAiMessage(confirmMessage);
        await speakText(confirmMessage);
      } else {
        const message = "결제 방법을 인식하지 못했습니다. 카드 결제, 현금 결제, 쿠폰 결제 중 하나를 말씀해주세요. 취소를 원하시면 '취소'라고 말씀해주세요.";
        setAiMessage(message);
        await speakText(message);
      }
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setSelectedMethod(null);
      setIsProcessing(false);
      setIsComplete(false);
      setOrderNumber("");
      setVoiceState("idle");
      setAiMessage("");
      setIsConfirming(false);
      hasGreetedRef.current = false;
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    }
  }, [isOpen, stopListening]);

  if (!isOpen) return null;

  const handlePayment = async () => {
    if (!selectedMethod) return;

    stopListening();
    setIsProcessing(true);

    const processingMessage = "결제를 진행하고 있습니다. 잠시만 기다려주세요.";
    setAiMessage(processingMessage);
    await speakText(processingMessage);

    // 결제 처리 시뮬레이션
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 주문번호 생성
    const newOrderNumber = generateOrderNumber();
    setOrderNumber(newOrderNumber);

    setIsProcessing(false);
    setIsComplete(true);

    const completeMessage = `결제가 완료되었습니다. 주문번호는 ${newOrderNumber.split('').join(' ')} 입니다. 주문번호를 확인하시고 기다려주세요.`;
    setAiMessage(completeMessage);
    await speakText(completeMessage);

    // 5초 후 자동으로 초기 페이지로 이동
    setTimeout(() => {
      onConfirmPayment(selectedMethod);
      setIsComplete(false);
      setSelectedMethod(null);
      setOrderNumber("");
    }, 5000);
  };

  if (isComplete) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl text-center">
          <div className="text-9xl mb-6 animate-bounce">✅</div>
          <h2 className="text-4xl font-bold text-green-600 mb-6">
            결제가 완료되었습니다!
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
          <h2 className="text-4xl font-bold mb-2">결제하기</h2>
          <p className="text-2xl">총 결제 금액: {totalPrice.toLocaleString()}원</p>
        </div>

        <div className="p-8">
          {/* AI 안내 메시지 */}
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
            <button
              onClick={() => {
                console.log("💳 [버튼] 카드 결제 선택");
                setSelectedMethod("card");
                // 버튼 클릭 시 음성 인식 일시 중지
                stopListening();
              }}
              className={`
                p-8 rounded-2xl border-4 transition-all text-center
                ${
                  selectedMethod === "card"
                    ? "border-blue-600 bg-blue-50 shadow-lg scale-105"
                    : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                }
              `}
            >
              <div className="text-7xl mb-4">💳</div>
              <h4 className="text-2xl font-bold text-gray-900">카드 결제</h4>
            </button>

            <button
              onClick={() => {
                console.log("💵 [버튼] 현금 결제 선택");
                setSelectedMethod("cash");
                // 버튼 클릭 시 음성 인식 일시 중지
                stopListening();
              }}
              className={`
                p-8 rounded-2xl border-4 transition-all text-center
                ${
                  selectedMethod === "cash"
                    ? "border-green-600 bg-green-50 shadow-lg scale-105"
                    : "border-gray-200 hover:border-green-300 hover:shadow-md"
                }
              `}
            >
              <div className="text-7xl mb-4">💵</div>
              <h4 className="text-2xl font-bold text-gray-900">현금 결제</h4>
            </button>

            <button
              onClick={() => {
                console.log("🎟️ [버튼] 쿠폰 결제 선택");
                setSelectedMethod("coupon");
                // 버튼 클릭 시 음성 인식 일시 중지
                stopListening();
              }}
              className={`
                p-8 rounded-2xl border-4 transition-all text-center
                ${
                  selectedMethod === "coupon"
                    ? "border-purple-600 bg-purple-50 shadow-lg scale-105"
                    : "border-gray-200 hover:border-purple-300 hover:shadow-md"
                }
              `}
            >
              <div className="text-7xl mb-4">🎟️</div>
              <h4 className="text-2xl font-bold text-gray-900">쿠폰 결제</h4>
            </button>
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
                ${
                  selectedMethod
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }
              `}
            >
              {selectedMethod ? "결제하기" : "결제 방법을 선택하세요"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
