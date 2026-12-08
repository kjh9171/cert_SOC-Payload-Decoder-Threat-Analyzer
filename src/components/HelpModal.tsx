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
    name: '패킷 Hex',
    description: 'Wireshark·tcpdump 오프셋과 ASCII 영역을 제거하고 A0/00/0A/0D 바이트를 정제합니다.',
  },
  {
    icon: Link2,
    name: 'URL / 한글',
    description: 'UTF-8과 EUC-KR 2바이트 한글을 지원하며 최대 10회 반복 해제합니다.',
  },
  {
    icon: Binary,
    name: 'Base64',
    description: 'URL-Safe 문자와 누락된 패딩을 보정한 뒤 UTF-8 또는 EUC-KR로 복원합니다.',
  },
  {
    icon: Braces,
    name: 'Hex / CharCode',
    description: '혼합 구분자 Hex와 String.fromCharCode·CHAR() 십진수 배열을 변환합니다.',
  },
];

const STEPS = [
  '좌측 입력창에 패킷 덤프, 인코딩된 로그, Base64 또는 CharCode 배열을 붙여넣습니다. 상단 샘플로 바로 시작할 수도 있습니다.',
  '탭에서 디코딩 엔진을 고르고 옵션을 조정한 뒤 실행 버튼을 누릅니다.',
  '결과가 한 번에 풀리지 않으면 [입력창으로 보내기]로 다음 디코딩 단계를 이어갑니다.',
  '우측 리포트에서 공격 유형·위험도·IoC를 확인하고 Defang 값으로 안전하게 복사합니다.',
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
      title="사용법 & 서비스 개요"
      subtitle="브라우저 메모리에서만 동작하는 SOC 페이로드 분석 워크스테이션"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onOpenInquiry}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            문의하기
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
          >
            확인
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6 text-sm">
        <p className="leading-relaxed text-slate-600">
          SecuDecode SOC Workstation은 보안관제 분석가를 위한 클라이언트 사이드 디코딩·위협 탐지
          도구입니다. 입력한 패킷과 웹 로그는 서버로 전송되지 않고 브라우저 메모리 안에서만
          처리됩니다.
        </p>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">사용 흐름</h3>
          </div>
          <ol className="divide-y divide-soc-border">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-3 py-2.5">
                <span className="font-mono text-[11px] text-slate-500">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-xs leading-relaxed text-slate-600">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Braces className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">디코딩 엔진</h3>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {ENGINES.map((engine) => {
              const Icon = engine.icon;
              return (
                <div key={engine.name} className="flex gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-medium text-slate-800">{engine.name}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {engine.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">분석 팁</h3>
          </div>
          <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-slate-600">
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              한국 웹 서버 로그는 EUC-KR을 선택해야 2바이트 한글이 깨지지 않습니다.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              패킷 Hex → URL 디코딩처럼 여러 단계가 필요하면 Chain으로 결과를 넘기세요.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              입력은 최대 2MB, 반복 디코딩은 최대 10단계로 제한됩니다.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              디코딩 결과는 HTML로 실행되지 않고 순수 텍스트로만 표시됩니다.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">단축키</h3>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">
                ?
              </kbd>
              사용법
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘/Ctrl + Enter
              </kbd>
              기본 디코딩
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">
                Esc
              </kbd>
              팝업 닫기
            </span>
          </div>
        </section>

        <div className="flex items-start gap-2 border-t border-soc-border pt-3 text-[11px] leading-relaxed text-slate-500">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            분석 대상 페이로드는 외부로 전송되지 않습니다. 문의 기능을 사용할 때만 작성한 문의
            내용이 관리자에게 전달됩니다.
          </span>
        </div>
      </div>
    </Modal>
  );
}
