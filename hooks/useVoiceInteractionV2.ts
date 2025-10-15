"use client";

import { useState, useRef, useCallback } from "react";
import { AIResponse, VoiceState, MenuItem } from "@/types";
import { useWebSpeechRecognition } from "./useWebSpeechRecognition";

export function useVoiceInteractionV2(cartItems?: { menuItem: MenuItem; quantity: number }[]) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGreetedRef = useRef(false);
  const isPausedRef = useRef(false); // 외부에서 일시 정지 상태

  // Web Speech API 훅 사용
  const {
    isListening,
    transcript: webTranscript,
    error: webError,
    startListening,
    stopListening,
    resetTranscript,
  } = useWebSpeechRecognition();

  // 음성 입력 처리
  const processUserInput = useCallback(async (userText: string) => {
    try {
      setVoiceState("processing");
      setTranscript(userText);
      console.log("⚙️ [처리] 사용자 입력 처리 중:", userText);

      // GPT API 호출
      console.log("📤 [GPT] AI 응답 요청 중...");
      const chatResponse = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userText,
          history: conversationHistory,
          cartItems: cartItems || [],
        }),
      });

      console.log("📥 [GPT] 응답 상태:", chatResponse.status, chatResponse.statusText);

      if (!chatResponse.ok) {
        const errorData = await chatResponse.json().catch(() => ({}));
        console.error("❌ [GPT] API 에러:", errorData);
        throw new Error(`AI 응답 생성 실패: ${JSON.stringify(errorData)}`);
      }

      const aiData: AIResponse = await chatResponse.json();
      console.log("🤖 [GPT] AI 응답:", aiData);
      console.log("   - 응답 텍스트:", aiData.response_text);
      console.log("   - 액션:", aiData.action);
      console.log("   - 카테고리:", aiData.category || "없음");
      console.log("   - 메뉴 ID:", aiData.menu_ids || "없음");

      setAiResponse(aiData);

      setConversationHistory((prev) => [
        ...prev,
        { role: "user", content: userText },
        { role: "assistant", content: aiData.response_text },
      ]);

      // 결제 액션인 경우 TTS를 재생하지 않음 (결제 모달이 즉시 열림)
      if (aiData.action === "checkout") {
        console.log("💳 [결제 감지] TTS 재생 생략 - 음성 인식 중단");
        stopListening();
        setVoiceState("idle");
        return;
      }

      // TTS로 응답
      await speakResponse(aiData.response_text);
    } catch (err) {
      console.error("❌ [처리] 음성 처리 실패:", err);
      setError("음성 처리에 실패했습니다. 다시 말씀해주세요.");
      setVoiceState("idle");

      // 에러 후 자동으로 다시 듣기 시작 (일시 정지 상태가 아닐 때만)
      if (!isPausedRef.current) {
        setTimeout(() => {
          startListening();
        }, 2000);
      }
    }
  }, [conversationHistory, startListening, cartItems]);

  // TTS로 응답 재생
  const speakResponse = useCallback(async (text: string) => {
    try {
      console.log("🔊 [TTS] 음성 합성 시작...");
      setVoiceState("speaking");

      // TTS 시작 전 음성 인식 중지
      console.log("🔊 [TTS] 시작 - 음성 인식 일시 중지");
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
        console.log("✅ [TTS] 음성 재생 완료");
        setVoiceState("idle");
        URL.revokeObjectURL(audioUrl);

        // TTS 종료 후 음성 인식 재시작 (일시 정지 상태가 아닐 때만)
        if (!isPausedRef.current) {
          console.log("✅ [TTS] 종료 - 음성 인식 재시작");
          setTimeout(() => {
            startListening();
          }, 500);
        } else {
          console.log("⏸️ [TTS] 종료 - 일시 정지 상태이므로 음성 인식 시작 안 함");
        }
      };

      audio.onerror = () => {
        setError("음성 재생에 실패했습니다.");
        setVoiceState("idle");
        URL.revokeObjectURL(audioUrl);

        // 에러 시에도 음성 인식 재시작 (일시 정지 상태가 아닐 때만)
        if (!isPausedRef.current) {
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      await audio.play();
    } catch (err) {
      console.error("❌ [TTS] TTS error:", err);
      setError("음성 생성에 실패했습니다.");
      setVoiceState("idle");

      // 에러 시에도 음성 인식 재시작 (일시 정지 상태가 아닐 때만)
      if (!isPausedRef.current) {
        setTimeout(() => {
          startListening();
        }, 500);
      }
    }
  }, [startListening, stopListening]);

  // 초기 인사말
  const playGreeting = useCallback(async () => {
    if (hasGreetedRef.current) {
      console.log("⚠️ [인사말] 이미 인사말을 재생했습니다. 중복 방지.");
      return;
    }

    hasGreetedRef.current = true;
    const greetingText = "안녕하세요! 주문하실 메뉴를 말씀해주세요.";

    console.log("👋 [인사말] TTS 생성 시작");

    setAiResponse({
      response_text: greetingText,
      action: "conversation"
    });

    await speakResponse(greetingText);
  }, [speakResponse]);

  const reset = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    stopListening();
    setVoiceState("idle");
    setTranscript("");
    setAiResponse(null);
    setError(null);
    setConversationHistory([]);
    hasGreetedRef.current = false;
    isPausedRef.current = false;
  }, [stopListening]);

  // 일시 정지 - 음성 인식과 TTS 자동 재시작을 막음
  const pause = useCallback(() => {
    console.log("⏸️ [일시 정지] 메뉴 AI 음성 인식 중단");
    isPausedRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    stopListening();
    setVoiceState("idle");
  }, [stopListening]);

  // 재개 - 음성 인식 다시 시작
  const resume = useCallback(() => {
    console.log("▶️ [재개] 메뉴 AI 음성 인식 재개");
    isPausedRef.current = false;
    startListening();
  }, [startListening]);

  // 인사말과 함께 재개 - 결제 취소 시 사용
  const resumeWithGreeting = useCallback(async () => {
    console.log("▶️ [인사말 재개] 메뉴 AI 음성 인식 재개 + 인사말 재생");
    isPausedRef.current = false;

    const greetingText = "다시 돌아오셨군요! 주문하실 메뉴를 말씀해주세요.";

    setAiResponse({
      response_text: greetingText,
      action: "conversation"
    });

    await speakResponse(greetingText);
  }, [speakResponse]);

  const startAutoMode = useCallback(() => {
    console.log("🚀 [자동 모드] 시작");
    playGreeting();
  }, [playGreeting]);

  return {
    voiceState: isListening ? "listening" : voiceState,
    transcript,
    aiResponse,
    error: error || webError,
    conversationHistory,
    startAutoMode,
    reset,
    pause,
    resume,
    resumeWithGreeting,
    webTranscript,
    webError,
    processUserInput,
    resetTranscript,
  };
}
