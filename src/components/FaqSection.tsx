import { useState, type ReactNode } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'three-steps',
    question: 'How do I use this tool in 3 simple steps?',
    answer: (
      <p>
        Pick Encrypt or Decrypt, type or paste your text (and enter a secret word or key if using
        AES-256-GCM), then click the main button. You can copy the result or save it as a .txt file.
      </p>
    ),
  },
  {
    id: 'encrypt-vs-decrypt',
    question: 'What is the difference between Encrypt and Decrypt?',
    answer: (
      <p>
        Encrypt locks your readable message into scrambled text so others cannot read it. Decrypt
        unlocks that scrambled text back into your original message using the same secret key.
      </p>
    ),
  },
  {
    id: 'privacy-safety',
    question: 'Is my data safe? Does this website save my text or password?',
    answer: (
      <p>
        Everything runs right inside your own browser. Nothing is sent to a server or saved in a
        database—your text and key stay on your device. (Still, pick a strong secret key and save it
        safely because if you forget it, encrypted text cannot be unlocked.)
      </p>
    ),
  },
  {
    id: 'choose-option',
    question: 'Which option should I pick: AES-256-GCM, Caesar Cipher, or Base64?',
    answer: (
      <ul className="space-y-2 pl-4 list-disc marker:text-emerald-400/80">
        <li>
          <strong className="font-semibold text-slate-100">AES-256-GCM:</strong> Best choice for
          real privacy—uses a secret key to strongly lock messages.
        </li>
        <li>
          <strong className="font-semibold text-slate-100">Caesar Cipher:</strong> A simple
          letter-shifting trick—good for learning, not for real secrets.
        </li>
        <li>
          <strong className="font-semibold text-slate-100">Base64:</strong> Only changes how text
          is formatted—anyone can read it back without a key, so do not use it to hide passwords or
          private info.
        </li>
      </ul>
    ),
  },
  {
    id: 'why-encryption-matters',
    question: 'Why does encryption matter when sending messages or using public Wi-Fi?',
    answer: (
      <p>
        On open or shared networks, someone watching the connection can read plain text easily.
        Encryption scrambles the message so anyone watching only sees unreadable characters.
      </p>
    ),
  },
  {
    id: 'decrypt-error',
    question: 'Why did I get an error when trying to decrypt or decode?',
    answer: (
      <p>
        Usually the text was cut off, typed by hand instead of copied completely, or the wrong
        secret key or method was selected. Copy the full text again and make sure the same method
        and key match.
      </p>
    ),
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="animate-fade-up animate-delay-4 pt-4 space-y-4"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-emerald-400">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2
            id="faq-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-100 sm:text-xl"
          >
            Quick Questions &amp; How to Use
          </h2>
          <p className="text-xs text-slate-400 sm:text-[13px]">
            Simple answers in plain English—no technical background needed.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/55 divide-y divide-slate-800/80 overflow-hidden">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const triggerId = `faq-trigger-${item.id}`;

          return (
            <div key={item.id}>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="flex w-full min-h-[54px] items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-200 ease-fluid hover:bg-slate-800/35 sm:px-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/60 cursor-pointer"
              >
                <span
                  className={`font-display text-sm font-medium leading-snug sm:text-[15px] transition-colors duration-200 ${
                    isOpen ? 'text-emerald-300' : 'text-slate-100'
                  }`}
                >
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-all duration-300 ease-fluid ${
                    isOpen ? 'rotate-180 text-emerald-400' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="accordion-grid"
                data-open={isOpen ? 'true' : 'false'}
              >
                <div className="accordion-inner">
                  <div className="px-4 pb-4 pt-0.5 text-xs leading-relaxed text-slate-300 sm:px-6 sm:pb-5 sm:text-sm max-w-3xl">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
