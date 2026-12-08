import { Copy, Crosshair, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { IoC, ThreatMatch } from '../utils/threatAnalyzer';

type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'CLEAN';

const RISK_STYLES: Record<RiskLevel, string> = {
  CRITICAL: 'border-rose-300 bg-rose-50 text-rose-700',
  HIGH: 'border-amber-300 bg-amber-50 text-amber-700',
  MEDIUM: 'border-orange-300 bg-orange-50 text-orange-700',
  CLEAN: 'border-emerald-300 bg-emerald-50 text-emerald-700',
};

const SEVERITY_STYLES: Record<ThreatMatch['severity'], string> = {
  CRITICAL: 'border-rose-300 bg-rose-50 text-rose-700',
  HIGH: 'border-amber-300 bg-amber-50 text-amber-700',
  MEDIUM: 'border-orange-300 bg-orange-50 text-orange-700',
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
          <ShieldAlert className="h-5 w-5 text-amber-500" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900">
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
          <span className="text-xs font-semibold text-slate-700">
            탐지된 공격 유형 (OWASP / CVE 시그니처)
          </span>
          <span className="font-mono text-xs text-slate-500">{threats.length}건 탐지</span>
        </div>

        <div className="flex min-h-[76px] flex-col gap-2 rounded-lg border border-soc-border bg-slate-50 p-3">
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
                className="flex flex-col justify-between gap-2 rounded-lg border border-soc-border bg-white px-3 py-2 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-bold ${SEVERITY_STYLES[threat.severity]}`}
                  >
                    {threat.severity}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">{threat.category}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {threat.matches.map((match) => (
                    <code
                      key={match}
                      title={match}
                      className="max-w-[260px] truncate rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-rose-600"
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
          <span className="text-xs font-semibold text-slate-700">
            침해지표(IoC) 자동 추출 (IPv4 · URL · 도메인 · 파일 해시)
          </span>
          <button
            type="button"
            onClick={onCopyAllIoCs}
            className="flex items-center gap-1 rounded border border-amber-500/40 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:bg-amber-100"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>전체 IoC Defang 복사 (hxxp / [.])</span>
          </button>
        </div>

        <div className="flex min-h-[54px] flex-wrap items-center gap-2 rounded-lg border border-soc-border bg-slate-50 p-3">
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
                className="group flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs transition hover:bg-slate-100"
              >
                <span className="rounded bg-cyan-50 px-1.5 text-[10px] font-bold text-cyan-700">
                  {ioc.type}
                </span>
                <span className="font-mono text-slate-700 group-hover:text-amber-600">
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
