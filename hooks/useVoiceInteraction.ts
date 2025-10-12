"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AIResponse, VoiceState } from "@/types";

export function useVoiceInteraction() {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [isAutoMode, setIsAutoMode] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 초기 인사말 자동 재생
  const playGreeting = useCallback(async () => {
    const greetingText = "안녕하세요! 스마트 키오스크입니다. 메뉴를 주문하시려면 원하시는 메뉴를 말씀해주세요. 메인 메뉴, 사이드 메뉴, 디저트 중에서 선택하실 수 있으며, 알레르기가 있으시면 말씀해주시면 맞는 메뉴를 추천해드리겠습니다. 무엇을 도와드릴까요?";

    try {
      console.log("👋 [인사말] TTS 생성 시작");
      setVoiceState("speaking");

      const ttsResponse = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: greetingText }),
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
        setVoiceState("idle");
        URL.revokeObjectURL(audioUrl);
        // 인사말이 끝나면 자동으로 듣기 시작
        if (isAutoMode) {
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      audio.onerror = () => {
        setError("음성 재생에 실패했습니다.");
        setVoiceState("idle");
        URL.revokeObjectURL(audioUrl);
      };

      setAiResponse({
        response_text: greetingText,
        action: "conversation"
      });

      await audio.play();
    } catch (err) {
      console.error("Greeting TTS error:", err);
      setError("음성 생성에 실패했습니다.");
      setVoiceState("idle");
    }
  }, [isAutoMode]);

  // 자동 음성 감지 (VAD - Voice Activity Detection)
  const detectVoiceActivity = useCallback(() => {
    if (!analyserRef.current) {
      console.warn("⚠️ [VAD] Analyser가 없습니다");
      return;
    }

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let isRunning = true;

    const checkAudio = () => {
      if (!isRunning || !analyserRef.current) return;

      analyser.getByteFrequencyData(dataArray);

      // 평균 볼륨 계산
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;

      // 볼륨이 일정 수준 이상이면 음성 활동으로 간주
      const VOICE_THRESHOLD = 30; // 임계값 (조정 가능)
      const SILENCE_DURATION = 2000; // 2초간 침묵이면 종료

      if (average > VOICE_THRESHOLD) {
        // 음성 감지됨 - 침묵 타이머 리셋
        if (silenceTimerRef.current) {
          console.log("🔊 [VAD] 음성 감지 - 타이머 리셋");
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      } else {
        // 침묵 감지
        if (!silenceTimerRef.current && mediaRecorderRef.current?.state === "recording") {
          console.log("🤫 [VAD] 침묵 감지 - 2초 후 종료 타이머 설정");
          silenceTimerRef.current = setTimeout(() => {
            console.log("⏱️ [VAD] 침묵 타임아웃 - 녹음 중지");
            stopListening();
          }, SILENCE_DURATION);
        }
      }

      if (mediaRecorderRef.current?.state === "recording") {
        requestAnimationFrame(checkAudio);
      }
    };

    checkAudio();

    return () => {
      isRunning = false;
    };
  }, []);

  const startListening = useCallback(async () => {
    try {
      setError(null);
      setVoiceState("listening");
      console.log("🎤 [음성 인식] 듣기 시작...");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      console.log("✅ [음성 인식] 마이크 접근 성공");

      // AudioContext 설정 (음성 감지용)
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      analyser.fftSize = 2048;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        stream.getTracks().forEach((track) => track.stop());

        if (audioContextRef.current) {
          audioContextRef.current.close();
          audioContextRef.current = null;
        }

        await processAudio(audioBlob);
      };

      mediaRecorder.start();
      console.log("🔴 [음성 인식] 녹음 시작");
      console.log("📊 [음성 인식] MediaRecorder 상태:", mediaRecorder.state);

      // 자동 음성 감지 시작
      if (isAutoMode) {
        console.log("🔊 [VAD] 음성 활동 감지 시작");
        detectVoiceActivity();
      } else {
        console.log("⚠️ [VAD] 자동 모드가 아니므로 VAD 비활성화");
      }
    } catch (err) {
      console.error("❌ [음성 인식] 마이크 접근 실패:", err);
      setError("마이크 접근에 실패했습니다.");
      setVoiceState("idle");
    }
  }, [isAutoMode, detectVoiceActivity]);

  const stopListening = useCallback(() => {
    console.log("⏹️ [음성 인식] 녹음 중지");

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const processAudio = async (audioBlob: Blob) => {
    try {
      setVoiceState("processing");
      console.log("⚙️ [처리] 음성 처리 중...", `오디오 크기: ${audioBlob.size} bytes`);

      const formData = new FormData();
      formData.append("audio", audioBlob);

      console.log("📤 [STT] OpenAI Whisper API 호출 중...");
      const sttResponse = await fetch("/api/voice", {
        method: "POST",
        body: formData,
      });

      console.log("📥 [STT] 응답 상태:", sttResponse.status, sttResponse.statusText);

      if (!sttResponse.ok) {
        const errorData = await sttResponse.json().catch(() => ({}));
        console.error("❌ [STT] API 에러:", errorData);
        throw new Error(`음성 인식 실패: ${JSON.stringify(errorData)}`);
      }

      const sttData = await sttResponse.json();
      console.log("📝 [STT] 응답 데이터:", sttData);
      const { text } = sttData;
      console.log("📝 [STT] 인식된 텍스트:", text);

      // 빈 텍스트면 다시 듣기
      if (!text || text.trim().length === 0) {
        console.warn("⚠️ [STT] 빈 텍스트 감지 - 재시도");
        setError("음성을 인식하지 못했습니다. 다시 말씀해주세요.");
        setVoiceState("idle");

        if (isAutoMode) {
          setTimeout(() => {
            startListening();
          }, 2000);
        }
        return;
      }

      setTranscript(text);
      console.log("✅ [STT] 음성 인식 성공:", text);

      console.log("📤 [GPT] AI 응답 요청 중...");
      const chatResponse = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          history: conversationHistory,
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
        { role: "user", content: text },
        { role: "assistant", content: aiData.response_text },
      ]);

      console.log("🔊 [TTS] 음성 합성 시작...");
      await speakResponse(aiData.response_text);
    } catch (err) {
      console.error("❌ [처리] 음성 처리 실패:", err);
      setError("음성 처리에 실패했습니다. 다시 말씀해주세요.");
      setVoiceState("idle");

      if (isAutoMode) {
        console.log("🔄 [자동] 2초 후 재시도...");
        setTimeout(() => {
          startListening();
        }, 2000);
      }
    }
  };

  const speakResponse = async (text: string) => {
    try {
      setVoiceState("speaking");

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

        // 응답이 끝나면 자동으로 다시 듣기 시작
        if (isAutoMode) {
          console.log("🔄 [자동] 0.5초 후 다시 듣기 시작...");
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      audio.onerror = () => {
        setError("음성 재생에 실패했습니다.");
        setVoiceState("idle");
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (err) {
      console.error("TTS error:", err);
      setError("음성 생성에 실패했습니다.");
      setVoiceState("idle");
    }
  };

  const reset = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setVoiceState("idle");
    setTranscript("");
    setAiResponse(null);
    setError(null);
    setConversationHistory([]);
    setIsAutoMode(false);
  }, []);

  const startAutoMode = useCallback(() => {
    console.log("🚀 [자동 모드] 시작");
    setIsAutoMode(true);
    playGreeting();
  }, [playGreeting]);

  return {
    voiceState,
    transcript,
    aiResponse,
    error,
    conversationHistory,
    startListening,
    stopListening,
    reset,
    startAutoMode,
    isAutoMode,
  };
}
