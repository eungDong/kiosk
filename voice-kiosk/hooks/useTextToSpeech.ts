import { useState, useCallback, useRef } from 'react';
import { speakText } from '@/lib/openai';

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const currentSpeechRef = useRef<Promise<void> | null>(null);

  const speak = useCallback(
    async (text: string, onProgress?: (progress: number) => void, onStart?: () => void, onEnd?: () => void) => {
      // 이미 재생 중이면 중단
      if (currentSpeechRef.current) {
        return;
      }

      try {
        setError(null);
        setIsSpeaking(true);
        setProgress(0);

        if (onStart) {
          onStart();
        }

        const speechPromise = speakText(text, (p) => {
          setProgress(p);
          if (onProgress) {
            onProgress(p);
          }
        });

        currentSpeechRef.current = speechPromise;
        await speechPromise;

        if (onEnd) {
          onEnd();
        }
      } catch (err) {
        console.error('Text-to-speech error:', err);
        setError('음성 출력에 실패했습니다.');
      } finally {
        setIsSpeaking(false);
        setProgress(0);
        currentSpeechRef.current = null;
      }
    },
    []
  );

  return {
    isSpeaking,
    error,
    progress,
    speak,
  };
}
