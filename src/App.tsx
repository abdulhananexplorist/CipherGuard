import { useCallback, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  caesarTransform,
  decodeBase64,
  decryptAesGcm,
  encodeBase64,
  encryptAesGcm,
  generateStrongKey,
  type CipherMode,
  type EncryptionMethod,
} from './utils/crypto';
import { MitmPreviewCard } from './components/MitmPreviewCard';
import { CipherScrambleText } from './components/CipherScrambleText';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

const METHOD_OPTIONS: Array<{
  id: EncryptionMethod;
  label: string;
  shortLabel: string;
}> = [
  { id: 'aes-256-gcm', label: 'AES-256-GCM', shortLabel: 'AES-256' },
  { id: 'caesar', label: 'Caesar Cipher', shortLabel: 'Caesar' },
  { id: 'base64', label: 'Base64 Encoding', shortLabel: 'Base64' },
];

export default function App() {
  const [mode, setMode] = useState<CipherMode>('encrypt');
  const [method, setMethod] = useState<EncryptionMethod>('aes-256-gcm');

  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [caesarShift, setCaesarShift] = useState(3);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [revealId, setRevealId] = useState(0);

  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [swapSpinCount, setSwapSpinCount] = useState(0);

  const copyTimeoutRef = useRef<number | null>(null);
  const keyCopyTimeoutRef = useRef<number | null>(null);

  const handleModeChange = (nextMode: CipherMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setErrorMessage(null);
  };

  const handleMethodChange = (nextMethod: EncryptionMethod) => {
    if (nextMethod === method) return;
    setMethod(nextMethod);
    setErrorMessage(null);
    setOutputText('');
  };

  const handleGenerateKey = () => {
    const newKey = generateStrongKey(24);
    setPassphrase(newKey);
    setShowKey(true);
    setErrorMessage(null);
  };

  const handleCopyKey = async () => {
    if (!passphrase) return;
    try {
      await navigator.clipboard.writeText(passphrase);
      setCopiedKey(true);
      if (keyCopyTimeoutRef.current) window.clearTimeout(keyCopyTimeoutRef.current);
      keyCopyTimeoutRef.current = window.setTimeout(() => setCopiedKey(false), 1800);
    } catch {
      setErrorMessage('Clipboard access was blocked by the browser. Copy the passphrase manually.');
    }
  };

  const handleExecute = useCallback(async () => {
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      let result = '';

      if (method === 'aes-256-gcm') {
        result =
          mode === 'encrypt'
            ? await encryptAesGcm(inputText, passphrase)
            : await decryptAesGcm(inputText, passphrase);
      } else if (method === 'caesar') {
        result = caesarTransform(inputText, caesarShift, mode);
      } else {
        result =
          mode === 'encrypt'
            ? encodeBase64(inputText)
            : decodeBase64(inputText);
      }

      setOutputText(result);
      setRevealId((prev) => prev + 1);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during processing.';
      setErrorMessage(message);
    } finally {
      setIsProcessing(false);
    }
  }, [caesarShift, inputText, method, mode, passphrase]);

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setErrorMessage(null);
  };

  const handleCopyOutput = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopiedOutput(true);
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = window.setTimeout(() => setCopiedOutput(false), 2000);
    } catch {
      setErrorMessage('Unable to copy automatically. Select the output text and copy manually.');
    }
  };

  const handleDownloadTxt = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      mode === 'encrypt'
        ? `cipherguard-${method}-encrypted.txt`
        : `cipherguard-${method}-decrypted.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSwapToInput = () => {
    if (!outputText) return;
    setSwapSpinCount((c) => c + 1);
    setInputText(outputText);
    setOutputText('');
    setErrorMessage(null);
    setMode((prev) => (prev === 'encrypt' ? 'decrypt' : 'encrypt'));
  };

  const adjustShift = (delta: number) => {
    setCaesarShift((prev) => Math.min(25, Math.max(1, prev + delta)));
  };

  const isInputMonospace = mode === 'decrypt';
  const isOutputMonospace = mode === 'encrypt';

  const inputPlaceholder =
    mode === 'encrypt'
      ? 'Type or paste sensitive text (passwords, recovery phrases, private notes)...'
      : method === 'aes-256-gcm'
        ? 'Paste the Base64 AES-256-GCM ciphertext bundle here...'
        : method === 'caesar'
          ? 'Paste the Caesar-shifted ciphertext here...'
          : 'Paste the Base64 string to decode...';

  const outputEmptyHint =
    mode === 'encrypt'
      ? 'Your encrypted output will appear here once processed.'
      : 'Your recovered plaintext message will appear here.';

  const actionButtonLabel =
    method === 'base64'
      ? mode === 'encrypt'
        ? 'Encode to Base64'
        : 'Decode from Base64'
      : mode === 'encrypt'
        ? 'Encrypt Message'
        : 'Decrypt Message';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden bg-[#090d16] text-slate-100">
        {/* Soft ambient radial backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(16,185,129,0.13),rgba(15,23,42,0)_72%)]"
        />

        <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
          {/* Top Bar */}
          <header className="animate-fade-up flex items-center justify-between gap-4 border-b border-slate-800/80 py-4 sm:py-5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
                CipherGuard
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap shrink-0">
              <Lock className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>100% Client-Side</span>
              <span className="hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline">Zero Server Transmission</span>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 space-y-6 pt-7 sm:pt-9">
            {/* Hero / Context Section */}
            <section className="animate-fade-up animate-delay-1 space-y-3 max-w-3xl">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl lg:text-[34px] [text-wrap:balance]">
                Text Encryption &amp; Decryption Tool
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                Plaintext messages sent over public Wi-Fi or untrusted networks can be read instantly via
                Man-in-the-Middle interception and packet sniffing. CipherGuard encrypts and decrypts your text
                directly inside your browser so private notes, credentials, and keys stay unreadable to everyone
                without your secret key.
              </p>
            </section>

            {/* MitM & Network Sniffing Preview */}
            <div className="animate-fade-up animate-delay-2">
              <MitmPreviewCard
                mode={mode}
                method={method}
                inputText={inputText}
                outputText={outputText}
              />
            </div>

            {/* Primary Encryption Workspace */}
            <section
              aria-label="Encryption and decryption workspace"
              className="animate-fade-up animate-delay-3 rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 sm:p-6 space-y-5"
            >
              {/* Top Controls: Mode Toggle + Method Tabs */}
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* 1. Mode Segmented Switch */}
                <div
                  role="tablist"
                  aria-label="Operation mode"
                  className="inline-grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-950/80 p-1 w-full sm:w-auto sm:min-w-[260px]"
                >
                  {(['encrypt', 'decrypt'] as const).map((item) => {
                    const active = mode === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleModeChange(item)}
                        className={`relative flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                          active ? 'text-slate-950' : 'text-slate-300 hover:text-slate-100'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mode-active-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-lg bg-emerald-400 shadow-sm"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2">
                          {item === 'encrypt' ? (
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {item === 'encrypt' ? 'Encrypt' : 'Decrypt'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 2. Encryption Method Tabs */}
                <div
                  role="tablist"
                  aria-label="Encryption method"
                  className="grid grid-cols-3 rounded-xl border border-slate-800 bg-slate-950/80 p-1 w-full lg:w-auto"
                >
                  {METHOD_OPTIONS.map((opt) => {
                    const active = method === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleMethodChange(opt.id)}
                        className={`relative flex min-h-[44px] items-center justify-center rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                          active ? 'text-slate-50' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="method-active-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-lg border border-slate-700/80 bg-slate-800/95"
                          />
                        )}
                        <span className="relative z-10 sm:hidden">{opt.shortLabel}</span>
                        <span className="relative z-10 hidden sm:inline">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Method Security Note */}
              <div
                className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-xs leading-relaxed sm:text-[13px] ${
                  method === 'aes-256-gcm'
                    ? 'border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-200/90'
                    : method === 'caesar'
                      ? 'border-slate-700/80 bg-slate-950/50 text-slate-300'
                      : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-200/90'
                }`}
              >
                {method === 'aes-256-gcm' ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : method === 'caesar' ? (
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                )}
                <div>
                  {method === 'aes-256-gcm' && (
                    <p>
                      <strong className="font-semibold text-emerald-300">
                        Strong Real-World Encryption:
                      </strong>{' '}
                      Uses your browser&apos;s native Web Crypto API with PBKDF2-SHA256 key derivation,
                      a fresh random 16-byte salt, and a unique 12-byte IV on every encryption.
                    </p>
                  )}
                  {method === 'caesar' && (
                    <p>
                      <strong className="font-semibold text-slate-100">
                        Classic Learning Mode:
                      </strong>{' '}
                      Shifts alphabetical letters by 1–25 positions for educational comparison. Do not use
                      for confidential secrets—it can be broken in seconds.
                    </p>
                  )}
                  {method === 'base64' && (
                    <p>
                      <strong className="font-semibold text-amber-300">
                        Format Utility Only — Not Encryption:
                      </strong>{' '}
                      Base64 converts text into ASCII characters for transport and provides zero
                      cryptographic protection. Anyone can decode it without a key.
                    </p>
                  )}
                </div>
              </div>

              {/* Key / Parameter Strip */}
              <div className="border-t border-slate-800/80 pt-5">
                {method === 'aes-256-gcm' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="aes-passphrase"
                        className="text-xs font-medium text-slate-300 sm:text-sm"
                      >
                        Secret Passphrase
                      </label>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {passphrase.length} chars
                      </span>
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <div className="relative flex-1">
                        <input
                          id="aes-passphrase"
                          type={showKey ? 'text' : 'password'}
                          value={passphrase}
                          onChange={(e) => {
                            setPassphrase(e.target.value);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          placeholder="Enter a strong passphrase or generate one..."
                          autoComplete="off"
                          spellCheck={false}
                          className="min-h-[46px] w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-3.5 pr-24 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 transition-colors duration-200 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />

                        <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
                          {passphrase && (
                            <button
                              type="button"
                              onClick={handleCopyKey}
                              aria-label="Copy passphrase"
                              title="Copy passphrase"
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 cursor-pointer"
                            >
                              {copiedKey ? (
                                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Copy className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowKey((prev) => !prev)}
                            aria-label={showKey ? 'Hide passphrase' : 'Show passphrase'}
                            title={showKey ? 'Hide passphrase' : 'Show passphrase'}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 cursor-pointer"
                          >
                            {showKey ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleGenerateKey}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/80 px-4 py-2 text-xs sm:text-sm font-medium text-slate-100 transition-all duration-200 ease-fluid hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-slate-800 hover:text-emerald-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        <span>Generate Strong Key</span>
                      </button>
                    </div>
                  </div>
                )}

                {method === 'caesar' && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label
                        htmlFor="caesar-shift-range"
                        className="block text-xs font-medium text-slate-300 sm:text-sm"
                      >
                        Alphabet Shift Key (1–25)
                      </label>
                      <p className="text-xs text-slate-400">
                        Use the same shift number when decrypting to restore the original letters.
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        id="caesar-shift-range"
                        type="range"
                        min={1}
                        max={25}
                        value={caesarShift}
                        onChange={(e) => setCaesarShift(Number(e.target.value))}
                        aria-label="Caesar cipher shift slider"
                        className="h-2 w-28 sm:w-36 accent-emerald-400 cursor-pointer"
                      />

                      <div className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
                        <button
                          type="button"
                          onClick={() => adjustShift(-1)}
                          disabled={caesarShift <= 1}
                          aria-label="Decrease shift"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums text-emerald-300">
                          {caesarShift}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustShift(1)}
                          disabled={caesarShift >= 25}
                          aria-label="Increase shift"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {method === 'base64' && (
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>No passphrase required for deterministic UTF-8 Base64 encoding.</span>
                    <span className="hidden sm:inline font-mono text-slate-500">RFC 4648</span>
                  </div>
                )}
              </div>

              {/* Input / Output Two-Column Workspace */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
                {/* Input Panel */}
                <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <label
                        htmlFor="cipher-input"
                        className="font-display text-sm font-semibold text-slate-100 truncate"
                      >
                        {mode === 'encrypt' ? 'Plaintext Input' : 'Ciphertext Input'}
                      </label>
                      <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {inputText.length} chars
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={!inputText && !outputText && !errorMessage}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-slate-100 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>

                  <textarea
                    id="cipher-input"
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                        e.preventDefault();
                        void handleExecute();
                      }
                    }}
                    placeholder={inputPlaceholder}
                    spellCheck={mode === 'encrypt'}
                    className={`cg-scroll min-h-[210px] sm:min-h-[250px] flex-1 w-full resize-y rounded-lg border border-slate-800/80 bg-slate-900/50 p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors duration-200 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                      isInputMonospace ? 'font-mono break-all' : 'font-sans'
                    }`}
                  />
                </div>

                {/* Output Panel */}
                <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-display text-sm font-semibold text-slate-100 truncate">
                        {mode === 'encrypt' ? 'Encrypted Output' : 'Decrypted Message'}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {outputText.length} chars
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyOutput}
                        disabled={!outputText}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ease-fluid disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0 cursor-pointer ${
                          copiedOutput
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                        }`}
                      >
                        {copiedOutput ? (
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{copiedOutput ? 'Copied!' : 'Copy'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadTxt}
                        disabled={!outputText}
                        title="Download result as .txt file"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 ease-fluid hover:border-slate-700 hover:text-slate-100 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">.txt</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSwapToInput}
                        disabled={!outputText}
                        title="Send output to input and flip mode to verify round-trip"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 ease-fluid hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ArrowLeftRight
                          className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-fluid"
                          style={{ transform: `rotate(${swapSpinCount * 180}deg)` }}
                          aria-hidden="true"
                        />
                        <span>Swap</span>
                      </button>
                    </div>
                  </div>

                  <div
                    aria-live="polite"
                    className="cg-scroll min-h-[210px] sm:min-h-[250px] flex-1 overflow-y-auto rounded-lg border border-slate-800/80 bg-slate-900/50 p-3.5"
                  >
                    {outputText ? (
                      <CipherScrambleText
                        text={outputText}
                        revealId={revealId}
                        monospace={isOutputMonospace}
                        className={
                          isOutputMonospace ? 'text-emerald-300' : 'text-slate-100'
                        }
                      />
                    ) : (
                      <p className="text-sm text-slate-500 select-none">
                        {outputEmptyHint}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Error Alert Banner */}
              {errorMessage && (
                <div
                  role="alert"
                  className="animate-output-reveal flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Primary Action Footer */}
              <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-400">
                  All cryptographic operations run locally in memory. Tip: press{' '}
                  <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                    Ctrl
                  </kbd>{' '}
                  +{' '}
                  <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                    Enter
                  </kbd>{' '}
                  to run.
                </p>

                <button
                  type="button"
                  onClick={() => void handleExecute()}
                  disabled={isProcessing}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-2.5 font-display text-sm font-semibold text-slate-950 transition-all duration-200 ease-fluid hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_10px_28px_-8px_rgba(52,211,153,0.5)] active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {mode === 'encrypt' ? (
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isProcessing ? 'Processing...' : actionButtonLabel}</span>
                </button>
              </div>
            </section>

            {/* Quick Questions & How to Use (FAQ) */}
            <FaqSection />
          </main>

          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
