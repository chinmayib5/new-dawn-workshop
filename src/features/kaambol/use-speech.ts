import { useCallback, useEffect, useRef, useState } from 'react';
import { appendTranscript } from './transcript';

type Alt = { transcript: string };
type Result = { isFinal: boolean; length: number; [i: number]: Alt | undefined };
type ResultEvent = { resultIndex: number; results: { length: number; [i: number]: Result | undefined } };
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onstart: (() => void) | null; onresult: ((e: ResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const messages: Record<string, string> = {
  'not-allowed': 'Microphone permission was blocked. Click the lock icon in the address bar, allow the microphone, then press Retry.',
  'service-not-allowed': 'This browser does not allow speech recognition here. Try Chrome or Edge, or type your work below.',
  'audio-capture': 'No microphone was found. Check that it is connected and not used by another app, then press Retry.',
  network: 'Speech recognition needs an internet connection. Check your connection and press Retry.',
  'language-not-supported': 'Indian English is not available for voice input in this browser. Please type your work below.',
};

/** Continuous Web Speech API dictation that survives pauses and auto-restarts until the user stops. */
export function useSpeech(lang = 'en-IN') {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const wantRef = useRef(false);
  const baseRef = useRef('');
  const recRef = useRef<Recognition | null>(null);
  const restartsRef = useRef<number[]>([]);

  useEffect(() => {
    const w = window as SpeechWindow;
    setSupported(Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    if (!listening) return;
    const started = Date.now() - seconds * 1000;
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  const finish = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    setInterim('');
    recRef.current = null;
  }, []);

  const startSession = useCallback(() => {
    const w = window as SpeechWindow;
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    let sessionFinal = '';
    r.onstart = () => setListening(true);
    r.onresult = (e) => {
      let finals = ''; let live = '';
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]; const words = res?.[0]?.transcript ?? '';
        if (res?.isFinal) finals = appendTranscript(finals, words); else live = appendTranscript(live, words);
      }
      sessionFinal = finals;
      setTranscript(appendTranscript(baseRef.current, finals));
      setInterim(live);
      setError('');
    };
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // onend restarts if still wanted
      setError(messages[e.error] ?? 'Voice input stopped unexpectedly. Press Retry or type your work below.');
      wantRef.current = false;
    };
    r.onend = () => {
      baseRef.current = appendTranscript(baseRef.current, sessionFinal);
      setTranscript(baseRef.current);
      setInterim('');
      if (!wantRef.current || recRef.current !== r) { if (recRef.current === r) finish(); return; }
      const now = Date.now();
      restartsRef.current = [...restartsRef.current.filter((t) => now - t < 5000), now];
      if (restartsRef.current.length > 6) {
        setError('The microphone keeps stopping. Press Retry, or type your work below.');
        finish(); return;
      }
      try { startSession(); } catch { setError('Microphone could not restart. Press Retry.'); finish(); }
    };
    recRef.current = r;
    r.start();
  }, [lang, finish]);

  const start = useCallback((existing: string) => {
    if (!supported) return;
    recRef.current?.abort();
    baseRef.current = existing.trim();
    setTranscript(baseRef.current);
    setError(''); setInterim(''); setSeconds(0);
    restartsRef.current = [];
    wantRef.current = true;
    try { startSession(); } catch { setError('Microphone could not start. Press Retry or type below.'); finish(); }
  }, [supported, startSession, finish]);

  const stop = useCallback(() => {
    wantRef.current = false;
    const r = recRef.current;
    if (r) r.stop(); else finish();
  }, [finish]);

  const abort = useCallback(() => {
    wantRef.current = false;
    const r = recRef.current; recRef.current = null;
    r?.abort(); setListening(false); setInterim('');
  }, []);

  useEffect(() => () => { wantRef.current = false; recRef.current?.abort(); }, []);

  return { supported, listening, transcript, interim, error, seconds, start, stop, abort, setTranscript };
}
