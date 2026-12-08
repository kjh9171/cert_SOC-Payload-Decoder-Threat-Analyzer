import { BookOpen, Send, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onOpenHelp: () => void;
  onOpenInquiry: () => void;
}

export function Header({ onOpenHelp, onOpenInquiry }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-soc-border bg-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-white">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-[15px] font-semibold tracking-tight text-slate-900">
                SecuDecode
              </h1>
              <span className="font-mono text-[10px] text-slate-400">SOC WORKSTATION</span>
            </div>
            <p className="hidden text-[11px] text-slate-500 sm:block">
              페이로드 디코딩 · 위협 시그니처 · IoC 분석
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="mr-1 hidden items-center gap-1.5 text-[11px] text-slate-500 sm:flex"
            title="모든 분석은 브라우저 메모리에서만 수행됩니다"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Local-only · Offline-Safe
          </div>
          <button
            type="button"
            onClick={onOpenHelp}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            사용법
          </button>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            문의
          </button>
        </div>
      </div>
    </header>
  );
}
