import { useEffect, useState } from 'react';

interface CipherScrambleTextProps {
  text: string;
  revealId: number;
  monospace?: boolean;
  className?: string;
}

const SCRAMBLE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=*%#';

export function CipherScrambleText({
  text,
  revealId,
  monospace = true,
  className = '',
}: CipherScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (!text || revealId === 0) {
      setDisplayText(text);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayText(text);
      return;
    }

    const durationMs = 250;
    const startTime = performance.now();
    const previewLength = Math.min(text.length, 480);
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      if (progress >= 1) {
        setDisplayText(text);
        return;
      }

      const settledCount = Math.floor(progress * previewLength);
      let next = text.slice(0, settledCount);

      for (let i = settledCount; i < previewLength; i++) {
        const ch = text[i];
        if (ch === '\n' || ch === '\r' || ch === ' ' || ch === '\t') {
          next += ch;
        } else {
          const randIdx = Math.floor(Math.random() * SCRAMBLE_CHARS.length);
          next += SCRAMBLE_CHARS[randIdx];
        }
      }

      if (text.length > previewLength) {
        next += text.slice(previewLength);
      }

      setDisplayText(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [text, revealId]);

  return (
    <pre
      key={revealId}
      className={`animate-output-reveal whitespace-pre-wrap text-sm leading-relaxed ${
        monospace ? 'font-mono break-all' : 'font-sans break-words'
      } ${className}`}
    >
      {displayText}
    </pre>
  );
}
