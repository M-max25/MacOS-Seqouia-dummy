import { useCallback, useEffect, useRef, useState } from 'react';
import {
  detectWakeWord,
  loadHeySiriPreference,
  saveHeySiriPreference,
} from '../utils/siri';

export interface HeySiriWakeEvent {
  id: number;
  mode: 'two-step' | 'one-shot';
  command: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  0: { transcript: string };
}

interface ContinuousSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechRecognitionResultItem> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionCtor = new () => ContinuousSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface UseHeySiriOptions {
  /** Only listen while desktop is unlocked */
  active: boolean;
  /** Pause while Siri is speaking via speechSynthesis (prevents echo/self-triggering) */
  pausedBySpeech: boolean;
  /** Pause while foreground Siri overlay manual mic capture is running */
  pausedByOverlayMic: boolean;
  onWake: (event: HeySiriWakeEvent) => void;
  onNotice?: (title: string, body: string) => void;
}

export function useHeySiri({
  active,
  pausedBySpeech,
  pausedByOverlayMic,
  onWake,
  onNotice,
}: UseHeySiriOptions) {
  const supported = getSpeechRecognitionCtor() !== null;
  const [enabled, setEnabled] = useState<boolean>(() =>
    supported ? loadHeySiriPreference() : false
  );
  const [listening, setListening] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const recRef = useRef<ContinuousSpeechRecognition | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const lastTriggerAtRef = useRef<number>(0);
  const fatalErrorRef = useRef<boolean>(false);
  const runningRef = useRef<boolean>(false);
  const wakeCounterRef = useRef<number>(0);

  const onWakeRef = useRef(onWake);
  onWakeRef.current = onWake;
  const onNoticeRef = useRef(onNotice);
  onNoticeRef.current = onNotice;

  const shouldListen = active && enabled && !needsPermission && !pausedBySpeech && !pausedByOverlayMic;
  const shouldListenRef = useRef(shouldListen);
  shouldListenRef.current = shouldListen;

  const clearTimers = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const stopRecognizer = useCallback(() => {
    clearTimers();
    const rec = recRef.current;
    recRef.current = null;
    runningRef.current = false;
    setListening(false);
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onstart = null;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort?.();
        } catch {
          // ignore cleanup errors
        }
      }
    }
  }, [clearTimers]);

  const fireWake = useCallback((command: string) => {
    const now = Date.now();
    if (now - lastTriggerAtRef.current < 2200) return;
    lastTriggerAtRef.current = now;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    wakeCounterRef.current += 1;
    onWakeRef.current({
      id: wakeCounterRef.current,
      mode: command ? 'one-shot' : 'two-step',
      command,
    });
  }, []);

  const startRecognizer = useCallback(() => {
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec || fatalErrorRef.current || !shouldListenRef.current || runningRef.current) {
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        runningRef.current = true;
        setListening(true);
        setStatusMessage("Listening for 'Hey Siri'");
      };

      rec.onresult = (event) => {
        const now = Date.now();
        if (now - lastTriggerAtRef.current < 2200) return;

        let combinedInterim = '';
        let latestFinal = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const item = event.results[i];
          const text = item?.[0]?.transcript ?? '';
          if (item?.isFinal) {
            latestFinal += ` ${text}`;
          } else {
            combinedInterim += ` ${text}`;
          }
        }

        if (latestFinal.trim()) {
          const match = detectWakeWord(latestFinal);
          if (match.matched) {
            fireWake(match.command);
            return;
          }
        }

        if (combinedInterim.trim()) {
          const match = detectWakeWord(combinedInterim);
          if (match.matched) {
            if (settleTimerRef.current !== null) {
              window.clearTimeout(settleTimerRef.current);
            }
            const delayMs = match.command ? 420 : 720;
            const pendingCommand = match.command;
            settleTimerRef.current = window.setTimeout(() => {
              settleTimerRef.current = null;
              fireWake(pendingCommand);
            }, delayMs);
          }
        }
      };

      rec.onerror = (event) => {
        const err = event?.error ?? '';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          fatalErrorRef.current = true;
          stopRecognizer();
          setEnabled(false);
          setNeedsPermission(false);
          saveHeySiriPreference(false);
          const msg =
            'Microphone access was denied. Enable mic permissions in your browser to use "Hey Siri".';
          setStatusMessage(msg);
          onNoticeRef.current?.('Hey Siri Unavailable', msg);
        }
      };

      rec.onend = () => {
        runningRef.current = false;
        recRef.current = null;
        setListening(false);
        if (shouldListenRef.current && !fatalErrorRef.current) {
          if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (shouldListenRef.current && !fatalErrorRef.current) {
              startRecognizer();
            }
          }, 300);
        }
      };

      recRef.current = rec;
      rec.start();
    } catch {
      runningRef.current = false;
      setListening(false);
      setNeedsPermission(true);
      setStatusMessage('Click to re-enable microphone access for "Hey Siri".');
    }
  }, [fireWake, stopRecognizer]);

  // Check microphone permission quietly on reload when user previously enabled Hey Siri
  useEffect(() => {
    if (!supported || !enabled) return;
    let cancelled = false;
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((res) => {
          if (cancelled) return;
          if (res.state === 'granted') {
            setNeedsPermission(false);
          } else if (res.state === 'prompt') {
            setNeedsPermission(true);
            setStatusMessage('Click Enable Mic to resume listening for "Hey Siri".');
          } else {
            setEnabled(false);
            setNeedsPermission(false);
            saveHeySiriPreference(false);
            setStatusMessage('Microphone permission denied. Toggle on after allowing mic access.');
          }
        })
        .catch(() => {
          // Permissions API unavailable — try starting normally
        });
    }
    return () => {
      cancelled = true;
    };
    // Only check on initial mount when preference was loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Manage listener lifecycle smoothly across unlock, TTS playback, and overlay manual mic
  useEffect(() => {
    if (shouldListen && !fatalErrorRef.current) {
      const timer = window.setTimeout(() => {
        if (shouldListenRef.current && !fatalErrorRef.current) {
          startRecognizer();
        }
      }, pausedBySpeech || pausedByOverlayMic ? 0 : 220);
      return () => window.clearTimeout(timer);
    }
    stopRecognizer();
  }, [pausedByOverlayMic, pausedBySpeech, shouldListen, startRecognizer, stopRecognizer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecognizer();
    };
  }, [stopRecognizer]);

  const requestAndEnable = useCallback(async () => {
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) {
      const msg =
        'Your browser does not support Web Speech API voice detection. Use the Siri button or Option + Space instead.';
      setEnabled(false);
      saveHeySiriPreference(false);
      setStatusMessage(msg);
      onNoticeRef.current?.('Hey Siri Not Supported', msg);
      return false;
    }

    fatalErrorRef.current = false;

    // Trigger explicit browser mic permission prompt on user gesture
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        setEnabled(false);
        setNeedsPermission(false);
        saveHeySiriPreference(false);
        const msg =
          'Microphone permission was denied. Manual Siri (Menu Bar, Dock, Option + Space) still works.';
        setStatusMessage(msg);
        onNoticeRef.current?.('Microphone Denied', msg);
        return false;
      }
    }

    setNeedsPermission(false);
    setEnabled(true);
    saveHeySiriPreference(true);
    setStatusMessage("Listening for 'Hey Siri'");
    onNoticeRef.current?.('Hey Siri Active', 'Say "Hey Siri" anytime for hands-free control.');
    return true;
  }, []);

  const disable = useCallback(() => {
    fatalErrorRef.current = false;
    stopRecognizer();
    setEnabled(false);
    setNeedsPermission(false);
    saveHeySiriPreference(false);
    setStatusMessage(null);
  }, [stopRecognizer]);

  const toggle = useCallback(() => {
    if (enabled && !needsPermission) {
      disable();
    } else {
      void requestAndEnable();
    }
  }, [disable, enabled, needsPermission, requestAndEnable]);

  return {
    supported,
    enabled,
    listening,
    needsPermission,
    statusMessage,
    enable: requestAndEnable,
    disable,
    toggle,
  };
}
