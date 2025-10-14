"use client";

import { useState, useRef, useCallback, useEffect } from 'react';

// 브라우저 내장 Web Speech API를 사용한 음성 인식
export function useWebSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isRestartingRef = useRef(false);
  const shouldListenRef = useRef(false);
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  const startListening = useCallback(() => {
    // 이미 리스닝 중이면 중복 시작 방지
    if (recognitionRef.current || isRestartingRef.current) {
      console.log('⚠️ [Web Speech] 이미 리스닝 중이거나 재시작 중입니다. 스킵.');
      return;
    }

    // shouldListenRef가 false면 시작하지 않음
    if (!shouldListenRef.current && recognitionRef.current === null) {
      console.log('⚠️ [Web Speech] shouldListenRef가 false입니다. 수동 시작.');
    }

    try {
      console.log('🎧 [Web Speech] 리스닝 시작...');
      shouldListenRef.current = true;
      retryCountRef.current = 0; // 새로 시작할 때 재시도 카운터 리셋

      // Web Speech API 지원 확인
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setError('이 브라우저는 음성 인식을 지원하지 않습니다. Chrome을 사용해주세요.');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'ko-KR';
      recognition.continuous = true; // 연속 인식
      recognition.interimResults = true; // 중간 결과도 받기 (더 빠른 반응)
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        console.log('✅ [Web Speech] 음성 인식 시작됨');
        setIsListening(true);
        setError(null);
        retryCountRef.current = 0; // 성공적으로 시작하면 재시도 카운트 리셋
      };

      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const result = event.results[last];

        // 최종 결과만 처리 (isFinal이 true일 때만)
        if (result.isFinal) {
          const text = result[0].transcript;
          console.log('📝 [Web Speech] 인식된 텍스트 (최종):', text);
          setTranscript(text);
        } else {
          // 중간 결과는 로그만 출력
          const text = result[0].transcript;
          console.log('📝 [Web Speech] 인식 중... (중간):', text);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('❌ [Web Speech] 음성 인식 오류:', event.error);

        // aborted 에러는 재시작하지 않음 (중복 시작 방지)
        if (event.error === 'aborted') {
          console.log('⚠️ [Web Speech] aborted 오류 - 완전히 중지');
          shouldListenRef.current = false; // 자동 재시작 차단
          isRestartingRef.current = false;
          recognitionRef.current = null;
          setIsListening(false);

          // 타임아웃도 취소
          if (restartTimeoutRef.current) {
            clearTimeout(restartTimeoutRef.current);
            restartTimeoutRef.current = null;
          }

          // 사용자에게 오류 메시지 표시
          setError('음성 인식이 중단되었습니다. 다른 탭이나 앱에서 마이크를 사용 중일 수 있습니다. 페이지를 새로고침해주세요.');
          return;
        }

        // not-allowed 에러 (마이크 권한 거부)
        if (event.error === 'not-allowed') {
          setError('마이크 권한이 필요합니다. 브라우저 설정에서 마이크 권한을 허용해주세요.');
          shouldListenRef.current = false;
          setIsListening(false);
          return;
        }

        // network 에러
        if (event.error === 'network') {
          console.log('⚠️ [Web Speech] 네트워크 오류 - 재시도');
          // 네트워크 오류는 자동 재시작됨
          return;
        }

        // no-speech 에러는 무시 (말을 안 해서 발생)
        if (event.error === 'no-speech') {
          console.log('⚠️ [Web Speech] no-speech - 계속 대기');
          return;
        }

        // audio-capture 에러 (마이크 접근 불가)
        if (event.error === 'audio-capture') {
          setError('마이크를 사용할 수 없습니다. 다른 앱이 마이크를 사용 중이거나 마이크가 연결되지 않았습니다.');
          shouldListenRef.current = false;
          setIsListening(false);
          return;
        }

        // 기타 오류
        setError(`음성 인식 오류: ${event.error}`);
      };

      recognition.onend = () => {
        console.log('⏹️ [Web Speech] 음성 인식 종료됨. shouldListen:', shouldListenRef.current, ', isRestarting:', isRestartingRef.current);
        recognitionRef.current = null;

        // shouldListenRef가 false면 재시작하지 않음
        if (!shouldListenRef.current) {
          console.log('🛑 [Web Speech] shouldListenRef가 false. 재시작 안함.');
          setIsListening(false);
          isRestartingRef.current = false;
          return;
        }

        // 연속 인식을 위해 자동 재시작 (shouldListenRef가 true일 때만)
        if (shouldListenRef.current && !isRestartingRef.current) {
          isRestartingRef.current = true;
          console.log('🔄 [Web Speech] 자동 재시작 준비...');

          // 기존 타임아웃 취소
          if (restartTimeoutRef.current) {
            clearTimeout(restartTimeoutRef.current);
          }

          restartTimeoutRef.current = setTimeout(() => {
            // 재시작 직전에 다시 한번 shouldListenRef 확인
            if (!shouldListenRef.current) {
              console.log('🛑 [Web Speech] 재시작 취소 - shouldListenRef가 false');
              isRestartingRef.current = false;
              setIsListening(false);
              return;
            }

            try {
              console.log('🔄 [Web Speech] 자동 재시작... (재시도:', retryCountRef.current + 1, '/', maxRetries, ')');

              const newRecognition = new SpeechRecognition();
              newRecognition.lang = 'ko-KR';
              newRecognition.continuous = true;
              newRecognition.interimResults = true;
              newRecognition.maxAlternatives = 1;

              // 이벤트 핸들러 재설정
              newRecognition.onstart = recognition.onstart;
              newRecognition.onresult = recognition.onresult;
              newRecognition.onerror = recognition.onerror;
              newRecognition.onend = recognition.onend;

              recognitionRef.current = newRecognition;
              newRecognition.start();
              isRestartingRef.current = false;
              retryCountRef.current++;

              // 최대 재시도 횟수 초과 시
              if (retryCountRef.current >= maxRetries) {
                console.log('⚠️ [Web Speech] 최대 재시도 횟수 초과. 재시도 카운트 리셋.');
                retryCountRef.current = 0;
              }
            } catch (e) {
              console.log('⚠️ [Web Speech] 재시작 중 오류:', e);
              isRestartingRef.current = false;
              retryCountRef.current++;

              // 재시도 횟수가 남아있으면 다시 시도
              if (retryCountRef.current < maxRetries && shouldListenRef.current) {
                console.log('🔄 [Web Speech] 1초 후 다시 시도...');
                setTimeout(() => {
                  if (shouldListenRef.current) {
                    startListening();
                  }
                }, 1000);
              } else {
                setError('음성 인식을 시작할 수 없습니다. 페이지를 새로고침해주세요.');
                setIsListening(false);
                shouldListenRef.current = false;
              }
            }
          }, 500);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('❌ [Web Speech] 리스닝 시작 오류:', err);
      setError('음성 인식을 시작할 수 없습니다.');
      setIsListening(false);
      shouldListenRef.current = false;
    }
  }, []);

  const stopListening = useCallback(() => {
    console.log('🛑 [Web Speech] 리스닝 중지 요청');
    shouldListenRef.current = false;
    isRestartingRef.current = false;
    retryCountRef.current = 0;

    // 타임아웃 취소
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        setIsListening(false);
        recognitionRef.current.stop();
        recognitionRef.current = null;
      } catch (e) {
        console.log('⚠️ [Web Speech] 중지 중 오류 (무시):', e);
      }
    } else {
      setIsListening(false);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  // 클린업
  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      isRestartingRef.current = false;

      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.log('⚠️ [Web Speech] 클린업 중 오류 (무시):', e);
        }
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
