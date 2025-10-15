"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useWebSpeechRecognition } from "@/hooks/useWebSpeechRecognition";

interface FaceRecognitionProps {
  onAgeDetected: (age: number) => void;
  onSkip: () => void;
}

export default function FaceRecognition({ onAgeDetected, onSkip }: FaceRecognitionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>("카메라를 준비하는 중...");
  const [error, setError] = useState<string | null>(null);
  const [capturedFrames, setCapturedFrames] = useState<string[]>([]);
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
      console.log("🔊 [얼굴인식 TTS] 음성 합성 시작:", text);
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
        console.log("✅ [얼굴인식 TTS] 음성 재생 완료");
        URL.revokeObjectURL(audioUrl);

        // TTS 종료 후 다시 음성 인식 시작
        if (!isCapturing) {
          setTimeout(() => {
            startListening();
          }, 500);
        }
      };

      audio.onerror = () => {
        console.error("❌ [얼굴인식 TTS] 음성 재생 실패");
        URL.revokeObjectURL(audioUrl);
        setTimeout(() => {
          startListening();
        }, 500);
      };

      await audio.play();
    } catch (err) {
      console.error("❌ [얼굴인식 TTS] 에러:", err);
      setTimeout(() => {
        startListening();
      }, 500);
    }
  }, [stopListening, startListening, isCapturing]);

  // 초기 인사말
  useEffect(() => {
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true;

      setTimeout(async () => {
        const greeting = "안녕하세요. 얼굴 인식 화면입니다. 얼굴 인식을 시작하려면 '얼굴 인식' 또는 '시작'이라고 말씀해주세요. 건너뛰려면 '건너뛰기' 또는 '스킵'이라고 말씀해주세요.";
        await speakText(greeting);
      }, 1000);
    }
  }, [speakText]);

  // 음성 입력 처리
  useEffect(() => {
    if (webTranscript && !isCapturing) {
      console.log("📥 [얼굴인식] 음성 입력:", webTranscript);
      resetTranscript();
      processVoiceCommand(webTranscript);
    }
  }, [webTranscript, isCapturing, resetTranscript]);

  // 음성 명령 처리
  const processVoiceCommand = async (command: string) => {
    const lowerCommand = command.toLowerCase().replace(/\s+/g, '');

    // 얼굴 인식 시작
    if (lowerCommand.includes('얼굴인식') || lowerCommand.includes('시작') || lowerCommand.includes('인식')) {
      console.log("🎤 [음성 명령] 얼굴 인식 시작");
      await speakText("얼굴 인식을 시작합니다.");
      setTimeout(() => {
        handleStartDetection();
      }, 500);
    }
    // 건너뛰기
    else if (lowerCommand.includes('건너뛰기') || lowerCommand.includes('스킵') || lowerCommand.includes('넘어가') || lowerCommand.includes('패스')) {
      console.log("🎤 [음성 명령] 건너뛰기");
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      await speakText("얼굴 인식을 건너뜁니다.");
      setTimeout(() => {
        onSkip();
      }, 1500);
    }
    // 도움말
    else if (lowerCommand.includes('도움말') || lowerCommand.includes('도와줘') || lowerCommand.includes('뭐라고')) {
      await speakText("얼굴 인식을 시작하려면 '시작'이라고 말씀해주세요. 건너뛰려면 '건너뛰기'라고 말씀해주세요.");
    }
    else {
      await speakText("죄송합니다. 이해하지 못했습니다. '시작' 또는 '건너뛰기'라고 말씀해주세요.");
    }
  };

  // 카메라 시작
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      stopListening();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [stopListening]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user"
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      setStream(mediaStream);
      setStatus("카메라 준비 완료");
      setError(null);
    } catch (err) {
      console.error("카메라 접근 오류:", err);
      setError("카메라에 접근할 수 없습니다. 카메라 권한을 확인해주세요.");
      setStatus("카메라 오류");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const captureFrame = (): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return null;

    const context = canvas.getContext("2d");
    if (!context) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.85);
  };

  const captureMultipleFrames = async () => {
    const frames: string[] = [];
    const frameCount = 5;
    const captureDuration = 3000; // 3초
    const interval = captureDuration / frameCount;

    setIsCapturing(true);
    setStatus("사진 촬영 중...");

    for (let i = 0; i < frameCount; i++) {
      const frame = captureFrame();
      if (frame) {
        frames.push(frame);
        setCapturedFrames(prev => [...prev, frame]);
        setProgress(((i + 1) / frameCount) * 50); // 0-50%
        setStatus(`사진 촬영 중... ${i + 1}/${frameCount}장`);

        if (i < frameCount - 1) {
          await new Promise(resolve => setTimeout(resolve, interval));
        }
      }
    }

    setStatus("사진 촬영 완료!");
    return frames;
  };

  const detectAgeFromFrames = async (frames: string[]) => {
    const ages: number[] = [];

    setStatus("AI가 나이를 분석하는 중...");

    for (let i = 0; i < frames.length; i++) {
      try {
        const response = await fetch("/api/face-detection", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ imageBase64: frames[i] }),
        });

        const data = await response.json();

        if (response.ok && data.success && data.age !== undefined) {
          ages.push(data.age);
          setProgress(50 + ((i + 1) / frames.length) * 50); // 50-100%
          setStatus(`나이 분석 중... ${i + 1}/${frames.length}장 (${data.age}세 감지)`);
        } else {
          console.warn(`프레임 ${i + 1} 분석 실패:`, data.error);
        }
      } catch (error) {
        console.error(`프레임 ${i + 1} 처리 오류:`, error);
      }
    }

    if (ages.length > 0) {
      const averageAge = Math.round(ages.reduce((a, b) => a + b, 0) / ages.length);
      setProgress(100);
      setStatus(`나이 인식 완료: ${averageAge}세`);
      return averageAge;
    }

    return null;
  };

  const handleStartDetection = async () => {
    try {
      setError(null);
      setCapturedFrames([]);
      setProgress(0);

      // 1. 여러 장의 사진 촬영
      const frames = await captureMultipleFrames();

      if (frames.length === 0) {
        setError("사진 촬영에 실패했습니다.");
        setIsCapturing(false);
        return;
      }

      // 2. 나이 감지
      const detectedAge = await detectAgeFromFrames(frames);

      if (detectedAge !== null) {
        setStatus(`나이 인식 완료: ${detectedAge}세`);
        setTimeout(() => {
          stopCamera();
          onAgeDetected(detectedAge);
        }, 1500);
      } else {
        setError("얼굴이 감지되지 않았습니다. 다시 시도해주세요.");
        setIsCapturing(false);
        setProgress(0);
        setCapturedFrames([]);
      }
    } catch (error) {
      console.error("얼굴 인식 오류:", error);
      setError("얼굴 인식 중 오류가 발생했습니다.");
      setIsCapturing(false);
      setProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            🎤 얼굴 인식
          </h1>
          <p className="text-2xl text-gray-600">
            나이를 자동으로 인식하여 최적의 주문 방식을 추천합니다
          </p>
        </div>

        {/* 음성 안내 메시지 */}
        {voiceMessage && (
          <div className="mb-6 bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl shadow-lg p-6 border-4 border-purple-300">
            <div className="flex items-center gap-4">
              <div className={`text-5xl ${isListening ? 'listening-pulse' : ''}`}>
                {isListening ? '🎤' : '🔊'}
              </div>
              <div className="flex-1">
                <p className="text-gray-700 text-lg mb-2">AI 안내:</p>
                <p className="text-2xl font-bold text-purple-900">{voiceMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* 카메라 미리보기 */}
        <div className="relative mb-6">
          <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden relative">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* 얼굴 가이드 오버레이 */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border-4 border-white/50 rounded-full w-64 h-80"></div>
            </div>
          </div>
        </div>

        {/* 상태 표시 */}
        <div className="mb-6">
          <div className="bg-gray-100 rounded-xl p-4 mb-4">
            <p className="text-xl text-gray-700 text-center font-medium">
              {status}
            </p>
          </div>

          {/* 진행률 바 */}
          {isCapturing && (
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mt-4">
              <p className="text-lg">{error}</p>
            </div>
          )}
        </div>

        {/* 촬영된 사진 미리보기 */}
        {capturedFrames.length > 0 && (
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">촬영된 사진:</p>
            <div className="flex gap-2 overflow-x-auto">
              {capturedFrames.map((frame, index) => (
                <img
                  key={index}
                  src={frame}
                  alt={`Frame ${index + 1}`}
                  className="h-20 w-auto rounded-lg border-2 border-gray-300"
                />
              ))}
            </div>
          </div>
        )}

        {/* 버튼 */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleStartDetection}
            disabled={isCapturing || !stream}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-2xl font-bold py-6 rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200"
          >
            {isCapturing ? "인식 중..." : "얼굴 인식 시작"}
          </button>

          <button
            onClick={onSkip}
            disabled={isCapturing}
            className="bg-gray-300 text-gray-700 text-2xl font-bold py-6 rounded-2xl hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200"
          >
            건너뛰기
          </button>
        </div>

        <div className="text-center mt-6">
          <p className="text-gray-500 mb-2">
            💡 얼굴을 타원형 가이드 안에 맞춰주세요
          </p>
          <p className="text-gray-500 text-lg font-semibold">
            🎤 음성 명령: "시작", "건너뛰기", "도움말"
          </p>
        </div>
      </div>
    </div>
  );
}
