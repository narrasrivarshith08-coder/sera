import { useState, useEffect, useRef, useCallback } from 'react';
import { ThemeConfig } from '../types';
import { playListenStartSound, playListenStopSound, playSuccessChime, playEmergencyAlarm } from '../utils/audioFeedback';

interface SpeechEngineProps {
  themeConfig: ThemeConfig;
  onTranscriptRecognized: (text: string) => void;
  onTranscriptUpdate?: (text: string) => void;
}

export function useSpeechEngine({ themeConfig, onTranscriptRecognized, onTranscriptUpdate }: SpeechEngineProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const recognitionRef = useRef<any>(null);
  const transcriptRecognizedRef = useRef(onTranscriptRecognized);
  const transcriptUpdateRef = useRef(onTranscriptUpdate);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  transcriptRecognizedRef.current = onTranscriptRecognized;
  transcriptUpdateRef.current = onTranscriptUpdate;

  // Load available SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Initialize SpeechRecognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
        if (themeConfig.soundEffectsEnabled) {
          playListenStartSound();
        }
      };

      recognition.onresult = (event: any) => {
        let liveTranscript = '';
        let finalTranscript = '';

        for (let index = event.resultIndex || 0; index < event.results.length; index += 1) {
          const result = event.results[index];
          const text = result?.[0]?.transcript || '';
          liveTranscript += text;
          if (result.isFinal) {
            finalTranscript += text;
          }
        }

        if (liveTranscript) {
          transcriptUpdateRef.current?.(liveTranscript.trim());
        }
        if (finalTranscript.trim()) {
          transcriptRecognizedRef.current(finalTranscript.trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Microphone permission was denied. Allow microphone access in your browser settings.');
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setSpeechError('Speech recognition is temporarily unavailable.');
        }
        setIsListening(false);
        stopAudioAnalysis();
        if (themeConfig.soundEffectsEnabled) {
          playListenStopSound();
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAudioAnalysis();
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('Speech recognition init error:', err);
      setSpeechSupported(false);
      setSpeechError('Speech recognition is unavailable in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
      stopAudioAnalysis();
    };
  }, [themeConfig.soundEffectsEnabled]);

  // Audio level analysis for visualizer
  const startAudioAnalysis = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        const source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateLevel = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setAudioLevel(Math.min(1, avg / 80));
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        };

        updateLevel();
      }
    } catch (e) {
      console.debug('Microphone audio analysis not available', e);
    }
  };

  const stopAudioAnalysis = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevel(0);
  };

  const startListening = useCallback(() => {
    if (isSpeaking) {
      stopSpeaking();
    }
    if (recognitionRef.current && !isListening) {
      try {
        setSpeechError(null);
        recognitionRef.current.start();
        startAudioAnalysis();
      } catch (err) {
        console.warn('Recognition start failed:', err);
        setSpeechError('Could not start the microphone. Please try again.');
      }
    }
  }, [isListening, isSpeaking]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      setIsListening(false);
      stopAudioAnalysis();
      if (themeConfig.soundEffectsEnabled) {
        playListenStopSound();
      }
    }
  }, [isListening, themeConfig.soundEffectsEnabled]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (onEnd) onEnd();
        return;
      }

      window.speechSynthesis.cancel();

      if (!text || text.trim() === '') {
        setIsSpeaking(false);
        if (onEnd) onEnd();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = themeConfig.speechRate || 0.9;
      utterance.pitch = themeConfig.speechPitch || 1.0;

      if (themeConfig.selectedVoiceURI && availableVoices.length > 0) {
        const foundVoice = availableVoices.find((v) => v.voiceURI === themeConfig.selectedVoiceURI);
        if (foundVoice) {
          utterance.voice = foundVoice;
        }
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
    },
    [themeConfig.speechRate, themeConfig.speechPitch, themeConfig.selectedVoiceURI, availableVoices]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    speechSupported,
    speechError,
    audioLevel,
    availableVoices,
    toggleListening,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
