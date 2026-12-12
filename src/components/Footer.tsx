import { Github, Globe, Instagram, ShieldCheck } from 'lucide-react';

const CREATOR_LINKS = [
  {
    label: 'Portfolio',
    href: 'https://abdulhananexplorist.vercel.app/',
    icon: Globe,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/abdulhananexplorist',
    icon: Github,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/abdulhananexplorist/',
    icon: Instagram,
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-800/80 pt-7 pb-8">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>CipherGuard</span>
          <span aria-hidden="true">·</span>
          <span>Built by Abdul Hanan</span>
        </div>

        <nav
          aria-label="Creator links"
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {CREATOR_LINKS.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-all duration-200 ease-fluid hover:-translate-y-0.5 hover:bg-slate-800/70 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 whitespace-nowrap shrink-0"
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
