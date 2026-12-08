import { BookOpen, Send, ShieldCheck, WifiOff } from 'lucide-react';

interface HeaderProps {
  onOpenHelp: () => void;
  onOpenInquiry: () => void;
}

export function Header({ onOpenHelp, onOpenInquiry }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-soc-border bg-soc-panel/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                SecuDecode SOC Workstation
              </h1>
              <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-cyan-400">
                v1.0 Safe-DOM
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              패킷 덤프 · 웹로그 다중 디코딩 · 위협 시그니처 및 IoC Defang 분석
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenHelp}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            사용법
          </button>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            문의
          </button>
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-3 py-1.5 text-xs font-medium text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">100% Local Memory Processing (Offline-Safe)</span>
            <span className="md:hidden">Offline-Safe</span>
          </div>
        </div>
      </div>
    </header>
  );
}
