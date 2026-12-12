import { useState } from 'react';
import { ChevronDown, Eye, ShieldAlert, ShieldCheck, Wifi } from 'lucide-react';
import type { CipherMode, EncryptionMethod } from '../utils/crypto';

interface MitmPreviewCardProps {
  mode: CipherMode;
  method: EncryptionMethod;
  inputText: string;
  outputText: string;
}

const SAMPLE_PLAINTEXT =
  'Private Note: Vault recovery code is 8492-AX71. Meet at Gate 4 at 18:30.';
const SAMPLE_CIPHERTEXT =
  'rK8mP2vQ9xL4nB7wZ1cF6yT3hJ5dS0aE+uI8oP2kM4nV7bC1xZ9qW3eR5tY6uI8oP2aS4dF6gH8jK0lM2nB4vC6xZ8==';

export function MitmPreviewCard({
  mode,
  method,
  inputText,
  outputText,
}: MitmPreviewCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const livePlaintext =
    mode === 'encrypt'
      ? inputText.trim() || SAMPLE_PLAINTEXT
      : outputText.trim() || SAMPLE_PLAINTEXT;

  const liveWireOutput =
    mode === 'encrypt'
      ? outputText.trim() || SAMPLE_CIPHERTEXT
      : inputText.trim() || SAMPLE_CIPHERTEXT;

  const isWeakMethod = method !== 'aes-256-gcm';

  return (
    <section
      aria-label="Network interception security context"
      className="rounded-xl border border-slate-800/90 bg-slate-900/55 transition-colors duration-200"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="mitm-preview-panel"
        className="flex w-full min-h-[52px] items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800/90 border border-slate-700/70 text-emerald-400">
            <Wifi className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-slate-100 sm:text-[15px]">
              MitM &amp; Network Sniffing Preview
            </h2>
            <p className="text-xs text-slate-400 truncate sm:whitespace-normal">
              Compare how plaintext vs. encrypted ciphertext looks to an eavesdropper on public Wi-Fi.
            </p>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-300 whitespace-nowrap">
          <span className="hidden sm:inline">
            {isOpen ? 'Hide Comparison' : 'Inspect Packet View'}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ease-fluid ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div
        id="mitm-preview-panel"
        className="accordion-grid"
        data-open={isOpen ? 'true' : 'false'}
      >
        <div className="accordion-inner">
          <div className="border-t border-slate-800/80 px-4 pb-5 pt-4 sm:px-5 space-y-4">
            <p className="text-xs leading-relaxed text-slate-300 sm:text-[13px]">
              When passwords, private notes, or keys travel over public or compromised networks without encryption,
              Man-in-the-Middle (MitM) interception and packet sniffing expose every character verbatim.
              Encrypting locally in your browser locks the payload before transmission so intermediaries only observe unreadable bytes.
            </p>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="rounded-lg border border-rose-500/25 bg-slate-950/75 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Plaintext Packet (Exposed)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 whitespace-nowrap">
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    Readable by attacker
                  </span>
                </div>
                <pre className="cg-scroll max-h-24 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-rose-100/90">
                  {livePlaintext}
                </pre>
              </div>

              <div
                className={`rounded-lg border p-3.5 ${
                  isWeakMethod
                    ? 'border-amber-500/25 bg-slate-950/75'
                    : 'border-emerald-500/25 bg-slate-950/75'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      isWeakMethod ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {method === 'base64'
                      ? 'Base64 Payload (Reversible Encoding)'
                      : method === 'caesar'
                        ? 'Caesar Payload (Educational Shift)'
                        : 'AES-256-GCM Ciphertext (Protected)'}
                  </span>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {isWeakMethod ? 'Not secure for secrets' : 'Requires secret key'}
                  </span>
                </div>
                <pre
                  className={`cg-scroll max-h-24 overflow-y-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed ${
                    isWeakMethod ? 'text-amber-100/90' : 'text-emerald-200/90'
                  }`}
                >
                  {liveWireOutput}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
