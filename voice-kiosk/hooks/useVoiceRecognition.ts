import { useState, useRef, useCallback, useEffect } from 'react';
import { speechToText } from '@/lib/openai';

export function useVoiceRecognition() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const vadIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 자동 음성 인식 시작 (연속 리스닝 모드)
  const startListening = useCallback(async () => {
    try {
      console.log('🎧 리스닝 모드 시작...');
      setError(null);
      setIsListening(true);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      console.log('✅ 마이크 스트림 획득 완료');

      // AudioContext 설정 (음성 레벨 감지용)
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      console.log('✅ AudioContext 및 Analyser 설정 완료');

      // VAD (Voice Activity Detection) 시작
      startVAD();
      console.log('✅ VAD 시작됨 - 음성 감지 대기 중...');
    } catch (err) {
      console.error('❌ Error starting listening:', err);
      setError('마이크 접근 권한이 필요합니다.');
      setIsListening(false);
    }
  }, []);

  // VAD - 음성 감지하여 자동으로 녹음 시작
  const startVAD = useCallback(() => {
    console.log('🔄 startVAD 함수 호출됨');

    const checkVoiceActivity = () => {
      if (!analyserRef.current) {
        console.log('⚠️ analyser가 없음');
        return;
      }

      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      // 음성 레벨 계산
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;

      // 임계값을 낮춰서 더 민감하게 감지 (조정 가능)
      const threshold = 15;

      // 디버깅용 로그 - 항상 출력
      console.log('🔊 음성 레벨:', average.toFixed(2), '| 녹음 중:', isRecording, '| 임계값:', threshold);

      if (average > threshold && !isRecording) {
        // 음성 감지 - 녹음 시작
        console.log('✅ 음성 감지! 녹음 시작 - 레벨:', average.toFixed(2));
        startRecordingInternal();
      } else if (average > threshold && isRecording) {
        // 계속 말하고 있음 - 침묵 타이머 리셋
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
      } else if (average <= threshold && isRecording) {
        // 침묵 감지 - 1.5초 후 녹음 중지 (조금 더 빠르게)
        if (!silenceTimeoutRef.current) {
          console.log('🔇 침묵 감지, 1.5초 후 녹음 중지');
          silenceTimeoutRef.current = setTimeout(() => {
            console.log('⏹️ 녹음 중지');
            stopRecordingInternal();
          }, 1500); // 1.5초 침묵
        }
      }
    };

    console.log('⏱️ setInterval 시작 (100ms 간격)');
    vadIntervalRef.current = setInterval(checkVoiceActivity, 100);
  }, []);

  // 내부 녹음 시작
  const startRecordingInternal = useCallback(async () => {
    if (!streamRef.current || isRecording) return;

    try {
      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType: 'audio/webm',
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        console.log('📼 녹음 완료, 오디오 크기:', audioBlob.size, 'bytes');

        // 최소 길이 체크 (너무 짧은 소리는 무시)
        if (audioBlob.size > 1000) {
          try {
            console.log('🎯 STT 처리 시작...');
            const text = await speechToText(audioBlob);
            console.log('📝 STT 결과:', text);
            if (text && text.trim().length > 0) {
              setTranscript(text);
            } else {
              console.log('⚠️ STT 결과가 비어있음');
            }
          } catch (err) {
            console.error('❌ Speech-to-text error:', err);
            setError('음성 인식에 실패했습니다.');
          }
        } else {
          console.log('⚠️ 오디오가 너무 짧아서 무시함');
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      console.log('🎙️ MediaRecorder 시작됨');
    } catch (err) {
      console.error('❌ Error starting recording:', err);
    }
  }, [isRecording]);

  // 내부 녹음 중지
  const stopRecordingInternal = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setIsRecording(false);
    }

    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
  }, [isRecording]);

  // 리스닝 중지
  const stopListening = useCallback(() => {
    setIsListening(false);

    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }

    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }

    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setIsRecording(false);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  // 클린업
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  return {
    isRecording,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
