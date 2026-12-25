import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, Check, Mic, MicOff, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import { SiriOrbIcon } from './icons/MacIcons';
import { parseSiriCommand, type SiriAction } from '../utils/siri';
import type { AutomationState } from '../utils/siriAutomation';
import type { HeySiriWakeEvent } from '../hooks/useHeySiri';

interface SiriOverlayProps {
  open: boolean;
  volume: number;
  heySiriEnabled: boolean;
  heySiriListening: boolean;
  heySiriNeedsPermission: boolean;
  heySiriSupported: boolean;
  incomingWake?: HeySiriWakeEvent | null;
  automationState: AutomationState;
  onCancelAutomation: () => void;
  onToggleHeySiri: () => void;
  onSpeakingChange: (speaking: boolean) => void;
  onManualMicChange: (capturing: boolean) => void;
  onClose: () => void;
  onExecuteAction: (action: SiriAction) => void;
}

const QUICK_CHIPS = [
  'Open Safari and type apple',
  'Open Calculator and calculate 25 times 4',
  'Open Terminal and run neofetch',
  'Open Notes and write Quick idea',
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function SiriOverlay({
  open,
  volume,
  heySiriEnabled,
  heySiriListening,
  heySiriNeedsPermission,
  heySiriSupported,
  incomingWake,
  automationState,
  onCancelAutomation,
  onToggleHeySiri,
  onSpeakingChange,
  onManualMicChange,
  onClose,
  onExecuteAction,
}: SiriOverlayProps) {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [reply, setReply] = useState('How can I help you today?');
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const handledWakeIdRef = useRef<number>(0);
  const speakFallbackTimerRef = useRef<number | null>(null);
  const autoDismissTimerRef = useRef<number | null>(null);

  const setListeningSafe = useCallback(
    (next: boolean) => {
      setListening(next);
      onManualMicChange(next);
    },
    [onManualMicChange]
  );

  useEffect(() => {
    if (open) {
      setMicNote(null);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListeningSafe(false);
    }
  }, [open, setListeningSafe]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (automationState.active && !automationState.finished && !automationState.cancelled) {
          onCancelAutomation();
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [automationState.active, automationState.cancelled, automationState.finished, open, onCancelAutomation, onClose]);

  // Auto-dismiss Siri card ~1.5s after a multi-step automation finishes cleanly
  useEffect(() => {
    if (autoDismissTimerRef.current !== null) {
      window.clearTimeout(autoDismissTimerRef.current);
      autoDismissTimerRef.current = null;
    }
    if (open && automationState.finished && !automationState.cancelled) {
      autoDismissTimerRef.current = window.setTimeout(() => {
        autoDismissTimerRef.current = null;
        onClose();
      }, 1500);
    }
    return () => {
      if (autoDismissTimerRef.current !== null) {
        window.clearTimeout(autoDismissTimerRef.current);
        autoDismissTimerRef.current = null;
      }
    };
  }, [automationState.cancelled, automationState.finished, automationState.runId, open, onClose]);

  useEffect(() => {
    return () => {
      if (speakFallbackTimerRef.current !== null) {
        window.clearTimeout(speakFallbackTimerRef.current);
      }
      if (autoDismissTimerRef.current !== null) {
        window.clearTimeout(autoDismissTimerRef.current);
      }
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        volume <= 0 ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        if (speakFallbackTimerRef.current !== null) {
          window.clearTimeout(speakFallbackTimerRef.current);
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.volume = Math.max(0, Math.min(1, volume / 100));
        utter.rate = 1.04;
        utter.onstart = () => onSpeakingChange(true);
        utter.onend = () => {
          if (speakFallbackTimerRef.current !== null) {
            window.clearTimeout(speakFallbackTimerRef.current);
            speakFallbackTimerRef.current = null;
          }
          onSpeakingChange(false);
        };
        utter.onerror = () => {
          if (speakFallbackTimerRef.current !== null) {
            window.clearTimeout(speakFallbackTimerRef.current);
            speakFallbackTimerRef.current = null;
          }
          onSpeakingChange(false);
        };
        onSpeakingChange(true);
        // Safety fallback in case a browser skips utter.onend
        speakFallbackTimerRef.current = window.setTimeout(() => {
          onSpeakingChange(false);
        }, Math.max(2500, text.length * 85));
        window.speechSynthesis.speak(utter);
      } catch {
        onSpeakingChange(false);
      }
    },
    [onSpeakingChange, voiceEnabled, volume]
  );

  const runCommand = useCallback(
    (raw: string) => {
      const clean = raw.trim();
      if (!clean) return;
      const action = parseSiriCommand(clean);
      setLastCommand(clean);
      setReply(action.speech);
      setInput('');
      onExecuteAction(action);
      speak(action.speech);
    },
    [onExecuteAction, speak]
  );

  const startSingleCapture = useCallback(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicNote('Voice input unavailable in this browser — type your command below.');
      return;
    }

    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          runCommand(transcript);
        }
      };
      rec.onerror = () => {
        setListeningSafe(false);
        setMicNote('Microphone access denied — using text mode.');
      };
      rec.onend = () => {
        setListeningSafe(false);
      };
      recognitionRef.current = rec;
      setMicNote(null);
      setListeningSafe(true);
      rec.start();
    } catch {
      setListeningSafe(false);
      setMicNote('Unable to start microphone — using text mode.');
    }
  }, [runCommand, setListeningSafe]);

  // Handle hands-free "Hey Siri" two-step and one-shot wake events
  useEffect(() => {
    if (!open || !incomingWake || incomingWake.id === handledWakeIdRef.current) return;
    handledWakeIdRef.current = incomingWake.id;

    if (incomingWake.mode === 'one-shot' && incomingWake.command) {
      runCommand(incomingWake.command);
    } else {
      setLastCommand(null);
      setReply("Go ahead, I'm listening...");
      // Give the background listener a beat to release the mic cleanly before starting command capture
      const t = window.setTimeout(() => {
        startSingleCapture();
      }, 160);
      return () => window.clearTimeout(t);
    }
  }, [incomingWake, open, runCommand, startSingleCapture]);

  const toggleMic = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListeningSafe(false);
      return;
    }
    startSingleCapture();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Siri Assistant"
      data-testid="siri-overlay"
      className="fixed top-9 right-3 w-[340px] rounded-2xl overflow-hidden z-[8300] animate-mac-popover select-none"
    >
      {/* Subtle iridescent border glow */}
      <div className="p-[1.5px] rounded-2xl bg-gradient-to-br from-cyan-400/80 via-fuchsia-500/80 to-amber-400/80 shadow-[0_20px_56px_rgba(120,60,255,0.38)]">
        <div className="rounded-[14.5px] bg-white/88 dark:bg-neutral-950/88 backdrop-blur-2xl p-4 text-neutral-900 dark:text-white">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-cyan-400 via-fuchsia-500 to-amber-400 opacity-60 blur-md animate-siri-orb" />
                <SiriOrbIcon className="relative w-10 h-10 drop-shadow-md" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-tight">Siri</p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                  {automationState.active && !automationState.finished && !automationState.cancelled
                    ? automationState.steps[automationState.currentStepIndex]?.label ?? 'Working…'
                    : listening
                    ? 'Listening...'
                    : heySiriListening
                    ? "Listening for 'Hey Siri'"
                    : 'Type or speak a command'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-testid="siri-hey-siri-toggle"
                onClick={onToggleHeySiri}
                aria-pressed={heySiriEnabled}
                aria-label={
                  heySiriEnabled
                    ? "Turn off Listen for 'Hey Siri'"
                    : "Turn on Listen for 'Hey Siri'"
                }
                title={
                  !heySiriSupported
                    ? "Voice wake word unavailable in this browser"
                    : heySiriListening
                    ? "Listening for 'Hey Siri' (click to turn off)"
                    : "Listen for 'Hey Siri'"
                }
                className={`p-1.5 rounded-full transition-colors ${
                  heySiriListening
                    ? 'bg-orange-500/20 text-orange-500 hover:bg-orange-500/30'
                    : heySiriEnabled
                    ? 'bg-amber-500/15 text-amber-500 hover:bg-amber-500/25'
                    : 'hover:bg-black/10 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <AudioLines className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={voiceEnabled ? 'Mute Siri voice' : 'Unmute Siri voice'}
                onClick={() => setVoiceEnabled((v) => !v)}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300 transition-colors"
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Close Siri"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* One-click Mic Re-Enable Banner if browser revoked background access on reload */}
          {heySiriNeedsPermission && (
            <div
              data-testid="siri-reenable-banner"
              className="mt-2.5 px-2.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-2 text-[11px]"
            >
              <span className="text-amber-700 dark:text-amber-300 leading-tight">
                Re-enable microphone for &ldquo;Hey Siri&rdquo;
              </span>
              <button
                type="button"
                onClick={onToggleHeySiri}
                className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold shrink-0 transition-colors"
              >
                Enable Mic
              </button>
            </div>
          )}

          {/* Live Waveform while listening */}
          {listening && (
            <div className="mt-3 h-7 flex items-center justify-center gap-1" aria-hidden="true">
              {[0, 120, 240, 80, 180, 300, 100, 220, 60].map((delay, idx) => (
                <span
                  key={idx}
                  className="w-1 h-6 rounded-full bg-gradient-to-b from-cyan-400 via-fuchsia-500 to-amber-400 animate-siri-wave"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          )}

          {/* Transcript & Reply */}
          <div className="mt-3 rounded-xl bg-black/5 dark:bg-white/8 px-3 py-2.5 text-[13px] leading-snug">
            {lastCommand && (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-1 truncate">
                “{lastCommand}”
              </p>
            )}
            <p className="font-medium" data-testid="siri-reply">
              {reply}
            </p>
            {micNote && (
              <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                {micNote}
              </p>
            )}
          </div>

          {/* Live Multi-Step Execution Progress */}
          {automationState.steps.length > 0 && (
            <div
              data-testid="siri-automation-steps"
              className="mt-2.5 rounded-xl bg-black/5 dark:bg-white/8 border border-black/8 dark:border-white/10 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-black/6 dark:border-white/8">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {automationState.cancelled
                    ? 'Cancelled'
                    : automationState.finished
                    ? 'Completed'
                    : 'Running Actions'}
                </span>
                {automationState.active && !automationState.finished && !automationState.cancelled && (
                  <button
                    type="button"
                    data-testid="siri-cancel-automation"
                    onClick={onCancelAutomation}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 text-[10px] font-semibold transition-colors"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {automationState.steps.map((step) => {
                  const isActive = step.status === 'active';
                  const isDone = step.status === 'done';
                  const isCancelled = step.status === 'cancelled';
                  return (
                    <div
                      key={step.id}
                      data-step-status={step.status}
                      className={`flex items-center gap-2 px-2 py-1 rounded-lg text-[11px] transition-colors ${
                        isActive
                          ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold ring-1 ring-blue-500/35'
                          : isDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isCancelled
                          ? 'text-rose-500/80 line-through'
                          : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-3 h-3 shrink-0" />
                      ) : isActive ? (
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0 ml-0.5 mr-0.5" />
                      ) : (
                        <span className="w-2 h-2 rounded-full border border-current opacity-50 shrink-0 ml-0.5 mr-0.5" />
                      )}
                      <span className="truncate">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Command Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => runCommand(chip)}
                className="px-2 py-1 rounded-full text-[11px] font-medium bg-black/5 dark:bg-white/10 hover:bg-blue-500 hover:text-white transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Text + Mic Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(input);
            }}
            className="mt-3 flex items-center gap-1.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Siri..."
              aria-label="Ask Siri"
              data-testid="siri-input"
              className="flex-1 h-9 px-3 rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 text-[13px] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60"
            />
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop listening' : 'Start voice input'}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                listening
                  ? 'bg-rose-500 text-white'
                  : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              aria-label="Send Siri command"
              className="w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
