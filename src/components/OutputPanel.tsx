import { ArrowLeftRight, Copy, Terminal } from 'lucide-react';
import { MetricBar } from './MetricBar';

interface OutputPanelProps {
  output: string;
  lastAction: string;
  depth: number | null;
  bytes: number;
  entropy: number;
  onCopy: () => void;
  onChain: () => void;
}

export function OutputPanel({
  output,
  lastAction,
  depth,
  bytes,
  entropy,
  onCopy,
  onChain,
}: OutputPanelProps) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-soc-border bg-soc-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <h2 className="text-sm font-semibold text-white">디코딩 분석 결과 (Safe Text Output)</h2>
          <span className="rounded border border-cyan-700/50 bg-cyan-950 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
            {lastAction}
          </span>
          {depth !== null ? (
            <span className="rounded border border-amber-700/50 bg-amber-950 px-2 py-0.5 font-mono text-[11px] text-amber-300">
              Depth: {depth}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onChain}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>입력창으로 보내기 (Chain)</span>
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>결과 복사</span>
          </button>
        </div>
      </div>

      <textarea
        readOnly
        spellCheck={false}
        value={output}
        placeholder="좌측에서 페이로드를 입력하고 디코딩 버튼을 실행하면 결과가 여기에 안전하게 렌더링됩니다..."
        className="min-h-[210px] w-full resize-y rounded-lg border border-soc-border bg-soc-bg p-3 font-mono text-xs leading-relaxed text-emerald-300 outline-none placeholder:text-slate-600 sm:text-sm lg:min-h-[240px]"
      />

      <MetricBar
        metrics={[
          { label: '출력 크기', value: `${bytes.toLocaleString()} Bytes` },
          { label: '출력 엔트로피', value: `${entropy.toFixed(2)} bits`, accent: true },
          { label: '렌더링 방식', value: 'Plain Text only' },
        ]}
      />

      <div className="flex items-center gap-2 rounded-lg border border-soc-border bg-soc-bg px-3 py-2 text-[11px] text-slate-500">
        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>DOM XSS 차단: 디코딩 결과는 HTML 파싱 없이 순수 텍스트로만 표시됩니다.</span>
      </div>
    </section>
  );
}
