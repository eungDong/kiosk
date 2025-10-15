"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useWebSpeechRecognition } from "@/hooks/useWebSpeechRecognition";

interface ModeSelectionProps {
  onSelectMode: (mode: "touch" | "voice") => void;
  detectedAge?: number | null;
}

export default function ModeSelection({ onSelectMode, detectedAge }: ModeSelectionProps) {
  const [voiceMessage, setVoiceMessage] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGreetedRef = useRef(false);

  // Web Speech API 훅 사용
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
      console.log("🔊 [모드 선택 TTS] 음성 합성 시작:", text);
      setVoiceMessage(text);

      // 음성 인식 일시 중지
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
        console.log("✅ [모드 선택 TTS] 음성 재생 완료");
        URL.revokeObjectURL(audioUrl);

        // TTS 종료 후 다시 음성 인식 시작
        setTimeout(() => {
          startListening();
        }, 500);
      };

      audio.onerror = () => {
        console.error("❌ [모드 선택 TTS] 음성 재생 실패");
        URL.revokeObjectURL(audioUrl);
        setTimeout(() => {
          startListening();
        }, 500);
      };

      await audio.play();
    } catch (err) {
      console.error("❌ [모드 선택 TTS] 에러:", err);
      setTimeout(() => {
        startListening();
      }, 500);
    }
  }, [stopListening, startListening]);

  // 초기 인사말
  useEffect(() => {
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true;

      setTimeout(async () => {
        let greeting = "주문 방식 선택 화면입니다. ";

        if (detectedAge !== null && detectedAge !== undefined) {
          greeting += `인식된 나이는 ${detectedAge}세입니다. `;
        }

        greeting += "터치 주문을 원하시면 '터치' 또는 '기본'이라고 말씀해주세요. 음성 주문을 원하시면 '음성' 또는 'AI'라고 말씀해주세요.";

        await speakText(greeting);
      }, 1000);
    }
  }, [speakText, detectedAge]);

  // 음성 입력 처리
  useEffect(() => {
    if (webTranscript) {
      console.log("📥 [모드 선택] 음성 입력:", webTranscript);
      resetTranscript();
      processVoiceCommand(webTranscript);
    }
  }, [webTranscript, resetTranscript]);

  // 음성 명령 처리
  const processVoiceCommand = async (command: string) => {
    const lowerCommand = command.toLowerCase().replace(/\s+/g, '');

    // 터치 주문
    if (lowerCommand.includes('터치') || lowerCommand.includes('기본') || lowerCommand.includes('일반') || lowerCommand.includes('손')) {
      console.log("🎤 [음성 명령] 터치 주문 선택");
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      await speakText("터치 주문을 시작합니다.");
      setTimeout(() => {
        onSelectMode("touch");
      }, 1500);
    }
    // 음성 주문
    else if (lowerCommand.includes('음성') || lowerCommand.includes('ai') || lowerCommand.includes('에이아이') || lowerCommand.includes('말') || lowerCommand.includes('목소리')) {
      console.log("🎤 [음성 명령] 음성 주문 선택");
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      await speakText("음성 주문을 시작합니다.");
      setTimeout(() => {
        onSelectMode("voice");
      }, 1500);
    }
    // 도움말
    else if (lowerCommand.includes('도움말') || lowerCommand.includes('도와줘') || lowerCommand.includes('뭐라고')) {
      await speakText("터치 주문을 원하시면 '터치'라고 말씀해주세요. 음성 주문을 원하시면 '음성'이라고 말씀해주세요.");
    }
    else {
      await speakText("죄송합니다. 이해하지 못했습니다. '터치' 또는 '음성'이라고 말씀해주세요.");
    }
  };

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [stopListening]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-8">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-16">
          <h1 className="text-7xl font-bold text-white mb-6 drop-shadow-2xl">
            🎤 Elder Ease
          </h1>
          <p className="text-3xl text-white/90 drop-shadow-lg">
            주문 방식을 선택해주세요
          </p>
          {detectedAge !== null && detectedAge !== undefined && (
            <div className="mt-6 inline-block bg-white/20 backdrop-blur-lg rounded-2xl px-8 py-4">
              <p className="text-2xl text-white font-semibold">
                인식된 나이: {detectedAge}세
              </p>
            </div>
          )}
        </div>

        {/* 음성 안내 메시지 */}
        {voiceMessage && (
          <div className="mb-8 bg-white rounded-3xl shadow-2xl p-8">
            <div className="flex items-center gap-4">
              <div className={`text-6xl ${isListening ? 'listening-pulse' : ''}`}>
                {isListening ? '🎤' : '🔊'}
              </div>
              <div className="flex-1">
                <p className="text-gray-700 text-xl mb-2">AI 안내:</p>
                <p className="text-3xl font-bold text-purple-900">{voiceMessage}</p>
              </div>
            </div>
          </div>
        )}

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
          <p className="text-xl text-white/80 mb-3">
            💡 시각장애인 및 노약자 분들은 음성 주문을 권장합니다
          </p>
          <p className="text-2xl text-white font-bold">
            🎤 음성 명령: "터치", "음성", "AI", "도움말"
          </p>
        </div>
      </div>
    </div>
  );
}
