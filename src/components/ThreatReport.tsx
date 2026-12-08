import { Copy, Crosshair, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { IoC, ThreatMatch } from '../utils/threatAnalyzer';

type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'CLEAN';

const RISK_STYLES: Record<RiskLevel, string> = {
  CRITICAL:
    'border-rose-500/60 bg-rose-950 text-rose-300',
  HIGH: 'border-amber-500/60 bg-amber-950 text-amber-300',
  MEDIUM: 'border-orange-500/60 bg-orange-950 text-orange-300',
  CLEAN: 'border-emerald-500/50 bg-emerald-950 text-emerald-300',
};

const SEVERITY_STYLES: Record<ThreatMatch['severity'], string> = {
  CRITICAL: 'border-rose-500/50 bg-rose-950 text-rose-300',
  HIGH: 'border-amber-500/50 bg-amber-950 text-amber-300',
  MEDIUM: 'border-orange-500/50 bg-orange-950 text-orange-300',
};

interface ThreatReportProps {
  threats: ThreatMatch[];
  iocs: IoC[];
  hasOutput: boolean;
  onCopyIoC: (ioc: IoC) => void;
  onCopyAllIoCs: () => void;
}

function resolveRisk(threats: ThreatMatch[], hasOutput: boolean): RiskLevel {
  if (!hasOutput || threats.length === 0) {
    return 'CLEAN';
  }
  if (threats.some((threat) => threat.severity === 'CRITICAL')) {
    return 'CRITICAL';
  }
  if (threats.some((threat) => threat.severity === 'HIGH')) {
    return 'HIGH';
  }
  return 'MEDIUM';
}

export function ThreatReport({
  threats,
  iocs,
  hasOutput,
  onCopyIoC,
  onCopyAllIoCs,
}: ThreatReportProps) {
  const risk = resolveRisk(threats, hasOutput);
  const riskLabel =
    risk !== 'CLEAN'
      ? `위협 탐지됨: ${risk}`
      : hasOutput
        ? '위협 미탐지 (CLEAN)'
        : '분석 대기 (CLEAN)';

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-soc-border bg-soc-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-soc-border pb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white">
            SOC 실시간 위협 시그니처 &amp; IoC 탐지 리포트
          </h2>
        </div>
        <span
          role="status"
          aria-live="polite"
          className={`rounded-full border px-2.5 py-1 text-xs font-bold ${RISK_STYLES[risk]}`}
        >
          {riskLabel}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            탐지된 공격 유형 (OWASP / CVE 시그니처)
          </span>
          <span className="font-mono text-xs text-slate-400">{threats.length}건 탐지</span>
        </div>

        <div className="flex min-h-[76px] flex-col gap-2 rounded-lg border border-soc-border bg-soc-bg p-3">
          {threats.length === 0 ? (
            <p className="my-auto flex items-center justify-center gap-2 text-center text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {hasOutput
                ? '알려진 주요 공격 시그니처가 탐지되지 않았습니다.'
                : 'SQLi, XSS, RCE, LFI, Log4j 패턴을 자동 스캔합니다.'}
            </p>
          ) : (
            threats.map((threat) => (
              <div
                key={threat.category}
                className="flex flex-col justify-between gap-2 rounded-lg border border-soc-border bg-soc-card px-3 py-2 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-bold ${SEVERITY_STYLES[threat.severity]}`}
                  >
                    {threat.severity}
                  </span>
                  <span className="text-xs font-semibold text-white">{threat.category}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {threat.matches.map((match) => (
                    <code
                      key={match}
                      title={match}
                      className="max-w-[260px] truncate rounded border border-slate-700 bg-soc-bg px-2 py-0.5 font-mono text-[11px] text-rose-300"
                    >
                      {match}
                    </code>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-300">
            침해지표(IoC) 자동 추출 (IPv4 · URL · 도메인 · 파일 해시)
          </span>
          <button
            type="button"
            onClick={onCopyAllIoCs}
            className="flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 transition hover:bg-amber-500/25"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>전체 IoC Defang 복사 (hxxp / [.])</span>
          </button>
        </div>

        <div className="flex min-h-[54px] flex-wrap items-center gap-2 rounded-lg border border-soc-border bg-soc-bg p-3">
          {iocs.length === 0 ? (
            <span className="flex items-center gap-2 text-xs text-slate-500">
              <Crosshair className="h-4 w-4" aria-hidden="true" />
              추출된 IP, URL, 도메인 또는 해시(MD5/SHA1/SHA256)가 여기에 표시됩니다.
            </span>
          ) : (
            iocs.map((ioc) => (
              <button
                key={`${ioc.type}-${ioc.value}`}
                type="button"
                title="클릭 시 Defang 처리된 IoC를 복사합니다"
                onClick={() => onCopyIoC(ioc)}
                className="group flex items-center gap-1.5 rounded-md border border-slate-700 bg-soc-card px-2.5 py-1 text-xs transition hover:bg-slate-800"
              >
                <span className="rounded bg-cyan-500/15 px-1.5 text-[10px] font-bold text-cyan-300">
                  {ioc.type}
                </span>
                <span className="font-mono text-slate-200 group-hover:text-amber-300">
                  {ioc.defanged}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
