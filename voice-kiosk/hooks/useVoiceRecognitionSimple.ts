import { useState, useRef, useCallback, useEffect } from 'react';

// 브라우저 내장 Web Speech API를 사용한 간단한 음성 인식
export function useVoiceRecognitionSimple() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isRestartingRef = useRef(false);
  const shouldListenRef = useRef(false);

  const startListening = useCallback(() => {
    // 이미 리스닝 중이면 중복 시작 방지
    if (recognitionRef.current || isRestartingRef.current) {
      console.log('⚠️ 이미 리스닝 중이거나 재시작 중입니다.');
      return;
    }

    try {
      console.log('🎧 Web Speech API로 리스닝 시작...');
      shouldListenRef.current = true;

      // Web Speech API 지원 확인
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setError('이 브라우저는 음성 인식을 지원하지 않습니다. Chrome을 사용해주세요.');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'ko-KR';
      recognition.continuous = true; // 연속 인식
      recognition.interimResults = false; // 최종 결과만
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        console.log('✅ 음성 인식 시작됨');
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript;
        console.log('📝 인식된 텍스트:', text);
        setTranscript(text);
      };

      recognition.onerror = (event: any) => {
        console.error('❌ 음성 인식 오류:', event.error);

        // aborted 에러는 재시작하지 않음 (중복 시작 방지)
        if (event.error === 'aborted') {
          console.log('⚠️ aborted 오류 - 재시작 안함');
          recognitionRef.current = null;
          isRestartingRef.current = false;
          return;
        }

        // no-speech 에러는 무시 (말을 안 해서 발생)
        if (event.error !== 'no-speech') {
          setError(`음성 인식 오류: ${event.error}`);
        }
      };

      recognition.onend = () => {
        console.log('⏹️ 음성 인식 종료됨');
        recognitionRef.current = null;

        // 연속 인식을 위해 자동 재시작 (shouldListenRef가 true일 때만)
        if (shouldListenRef.current && !isRestartingRef.current) {
          isRestartingRef.current = true;
          setTimeout(() => {
            try {
              console.log('🔄 자동 재시작...');

              const newRecognition = new SpeechRecognition();
              newRecognition.lang = 'ko-KR';
              newRecognition.continuous = true;
              newRecognition.interimResults = false;
              newRecognition.maxAlternatives = 1;

              // 이벤트 핸들러 재설정
              newRecognition.onstart = recognition.onstart;
              newRecognition.onresult = recognition.onresult;
              newRecognition.onerror = recognition.onerror;
              newRecognition.onend = recognition.onend;

              recognitionRef.current = newRecognition;
              newRecognition.start();
              isRestartingRef.current = false;
            } catch (e) {
              console.log('⚠️ 재시작 중 오류:', e);
              isRestartingRef.current = false;
            }
          }, 500);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('❌ 리스닝 시작 오류:', err);
      setError('음성 인식을 시작할 수 없습니다.');
      setIsListening(false);
      shouldListenRef.current = false;
    }
  }, []);

  const stopListening = useCallback(() => {
    console.log('🛑 리스닝 중지 요청');
    shouldListenRef.current = false;
    isRestartingRef.current = false;

    if (recognitionRef.current) {
      try {
        setIsListening(false);
        recognitionRef.current.stop();
        recognitionRef.current = null;
      } catch (e) {
        console.log('⚠️ 중지 중 오류 (무시):', e);
      }
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  // 클린업
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
