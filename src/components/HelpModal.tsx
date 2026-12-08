import {
  ArrowRight,
  Binary,
  Braces,
  Keyboard,
  Lightbulb,
  Link2,
  Network,
  Send,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Modal } from './Modal';

interface EngineInfo {
  icon: LucideIcon;
  name: string;
  description: string;
}

const ENGINES: EngineInfo[] = [
  {
    icon: Network,
    name: '패킷 Hex 정제',
    description:
      'Wireshark·tcpdump 덤프에서 오프셋과 우측 ASCII 영역을 제거하고 A0/00/0A/0D 바이트를 정제합니다.',
  },
  {
    icon: Link2,
    name: 'URL / 한글 인코딩',
    description:
      'UTF-8과 레거시 EUC-KR 2바이트 한글을 디코딩하고, 최대 10회 반복 해제로 다중 인코딩을 풉니다.',
  },
  {
    icon: Binary,
    name: 'Base64',
    description:
      'URL-Safe 문자와 누락된 패딩을 자동 보정한 뒤 UTF-8 또는 EUC-KR로 안전하게 복원합니다.',
  },
  {
    icon: Braces,
    name: 'Hex / CharCode',
    description:
      '혼합 구분자 Hex와 String.fromCharCode·CHAR() 형태의 십진수 배열을 정적 파서로 변환합니다.',
  },
];

const STEPS = [
  '좌측 입력창에 패킷 덤프, 인코딩된 로그, Base64 또는 CharCode 배열을 붙여넣습니다. 상단 샘플 프리셋으로 바로 시작할 수도 있습니다.',
  '상단 탭에서 디코딩 엔진을 고르고 세부 옵션을 조정한 뒤 실행 버튼을 누릅니다.',
  '결과가 한 번에 풀리지 않으면 [입력창으로 보내기 (Chain)]을 눌러 다음 단계 디코딩을 이어갑니다.',
  '우측 위협 리포트에서 공격 유형·위험도·IoC를 확인하고 Defang 값으로 안전하게 복사합니다.',
];

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  onOpenInquiry: () => void;
}

export function HelpModal({ open, onClose, onOpenInquiry }: HelpModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="SecuDecode 사용법 & 서비스 개요"
      subtitle="외부 전송 없이 브라우저 메모리에서 페이로드를 분석하는 SOC 워크스테이션"
      maxWidthClass="max-w-3xl"
      footer={
        <>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            문의하기
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500"
          >
            확인
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6 text-sm">
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">서비스 개요</h3>
          </div>
          <p className="leading-relaxed text-slate-300">
            SecuDecode SOC Workstation은 보안관제 분석가를 위한 클라이언트 사이드 전용
            디코딩·위협 탐지 도구입니다. 입력한 패킷과 웹 로그는 서버로 전송되지 않으며, 브라우저
            메모리 안에서만 처리됩니다.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <Workflow className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">4단계 사용 흐름</h3>
          </div>
          <ol className="flex flex-col gap-2">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-lg border border-soc-border bg-soc-bg p-3"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-mono text-[11px] font-bold text-cyan-300">
                  {index + 1}
                </span>
                <span className="text-xs leading-relaxed text-slate-300">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <Braces className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">4개 디코딩 엔진</h3>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ENGINES.map((engine) => {
              const Icon = engine.icon;
              return (
                <div
                  key={engine.name}
                  className="rounded-lg border border-soc-border bg-soc-card p-3"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Icon className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    {engine.name}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                    {engine.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-amber-300">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">분석 팁</h3>
          </div>
          <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-slate-300">
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              한국 웹 서버 로그는 EUC-KR을 선택해야 2바이트 한글이 깨지지 않습니다.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              패킷 Hex → URL 디코딩처럼 여러 단계가 필요하면 Chain으로 결과를 이어서 넘기세요.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              한 번의 입력은 최대 2MB, 반복 디코딩은 최대 10단계로 제한됩니다.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              디코딩 결과는 HTML로 실행되지 않고 순수 텍스트로만 표시됩니다.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <Keyboard className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">키보드 단축키</h3>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300">
            <span className="flex items-center gap-2 rounded-lg border border-soc-border bg-soc-bg px-3 py-2">
              <kbd className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                ?
              </kbd>
              사용법 열기
            </span>
            <span className="flex items-center gap-2 rounded-lg border border-soc-border bg-soc-bg px-3 py-2">
              <kbd className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘/Ctrl + Enter
              </kbd>
              현재 탭 기본 디코딩
            </span>
            <span className="flex items-center gap-2 rounded-lg border border-soc-border bg-soc-bg px-3 py-2">
              <kbd className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                Esc
              </kbd>
              팝업 닫기
            </span>
          </div>
        </section>
      </div>
    </Modal>
  );
}
