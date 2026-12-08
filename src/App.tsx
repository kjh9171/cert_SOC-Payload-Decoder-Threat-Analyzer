import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, ClipboardPaste, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { InquiryModal } from './components/InquiryModal';
import { MetricBar } from './components/MetricBar';
import { OptionsPanel } from './components/OptionsPanel';
import type { DecodeAction } from './components/OptionsPanel';
import { OutputPanel } from './components/OutputPanel';
import { TabBar } from './components/TabBar';
import { ThreatReport } from './components/ThreatReport';
import { ToastStack } from './components/ToastStack';
import { PRESETS } from './data/presets';
import type { Charset, PacketOptions, Preset, TabId, ToastMessage, ToastTone } from './types';
import {
  decodeBase64Payload,
  decodeCharCodePayload,
  decodeHexPayload,
  decodeUrlPayload,
  encodeBase64Payload,
  encodeCharCodePayload,
  encodeHexPayload,
  encodeUrlPayload,
  parsePacketDump,
} from './utils/decoders';
import type { DecodeOutcome } from './utils/decoders';
import { byteLength, copyText, shannonEntropy } from './utils/metrics';
import { analyzeThreats, extractIoCs } from './utils/threatAnalyzer';
import type { IoC } from './utils/threatAnalyzer';

const MAX_INPUT_BYTES = 2_097_152;
const INITIAL_PIPELINE = ['Raw Input'];
const HELP_SEEN_KEY = 'secudecode.help.seen';

const PRIMARY_ACTIONS: Record<TabId, DecodeAction> = {
  packet: 'packet-text',
  url: 'url-decode',
  base64: 'base64-decode',
  codec: 'hex-decode',
};

interface ActionOutcome {
  outcome: DecodeOutcome;
  label: string;
}

function computeAction(
  action: DecodeAction,
  input: string,
  packetOptions: PacketOptions,
  urlCharset: Charset,
  plusAsSpace: boolean,
  base64Charset: Charset,
): ActionOutcome {
  switch (action) {
    case 'packet-text': {
      const parsed = parsePacketDump(input, packetOptions);
      return { outcome: { output: parsed.text }, label: 'Packet Hex → Text' };
    }
    case 'packet-percent': {
      const parsed = parsePacketDump(input, packetOptions);
      return { outcome: { output: parsed.percent }, label: 'Packet Hex → %XX' };
    }
    case 'packet-hex': {
      const parsed = parsePacketDump(input, packetOptions);
      return { outcome: { output: parsed.hex }, label: 'Packet Hex → Raw Hex' };
    }
    case 'url-decode':
      return {
        outcome: decodeUrlPayload(input, {
          charset: urlCharset,
          plusAsSpace,
          recursive: false,
        }),
        label: `URL Decode (${urlCharset.toUpperCase()})`,
      };
    case 'url-recursive':
      return {
        outcome: decodeUrlPayload(input, {
          charset: urlCharset,
          plusAsSpace,
          recursive: true,
          maxDepth: 10,
        }),
        label: `Recursive URL Decode (${urlCharset.toUpperCase()})`,
      };
    case 'url-encode':
      return { outcome: encodeUrlPayload(input), label: 'URL Encode (UTF-8)' };
    case 'base64-decode':
      return {
        outcome: decodeBase64Payload(input, base64Charset),
        label: `Base64 Decode (${base64Charset.toUpperCase()})`,
      };
    case 'base64-encode':
      return { outcome: encodeBase64Payload(input), label: 'Base64 Encode (UTF-8)' };
    case 'hex-decode':
      return { outcome: decodeHexPayload(input, 'utf-8'), label: 'Hex → Text (UTF-8)' };
    case 'hex-encode':
      return { outcome: encodeHexPayload(input), label: 'Text → Hex' };
    case 'charcode-decode':
      return { outcome: decodeCharCodePayload(input), label: 'CharCode → Text' };
    case 'charcode-encode':
      return { outcome: encodeCharCodePayload(input), label: 'Text → CharCode' };
    default: {
      const exhaustive: never = action;
      throw new Error(`지원하지 않는 작업입니다: ${String(exhaustive)}`);
    }
  }
}

function App() {
  const [tab, setTab] = useState<TabId>('packet');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [lastAction, setLastAction] = useState('대기 중');
  const [depth, setDepth] = useState<number | null>(null);
  const [pipeline, setPipeline] = useState<string[]>(INITIAL_PIPELINE);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const [packetOptions, setPacketOptions] = useState<PacketOptions>({
    replaceA0: true,
    nullByte: 'space',
    normalizeLineBreaks: true,
    collapseSpaces: true,
  });
  const [urlCharset, setUrlCharset] = useState<Charset>('utf-8');
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const [base64Charset, setBase64Charset] = useState<Charset>('utf-8');

  const toastSequence = useRef(0);

  const pushToast = useCallback((text: string, tone: ToastTone = 'info') => {
    toastSequence.current += 1;
    const id = toastSequence.current;
    setToasts((current) => [...current, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const resetAnalysis = useCallback(() => {
    setOutput('');
    setLastAction('대기 중');
    setDepth(null);
    setPipeline(INITIAL_PIPELINE);
  }, []);

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    try {
      window.localStorage.setItem(HELP_SEEN_KEY, '1');
    } catch {
      // 저장소가 차단된 환경에서는 다음 방문에 다시 안내한다.
    }
  }, []);

  const openInquiryFromHelp = useCallback(() => {
    closeHelp();
    setInquiryOpen(true);
  }, [closeHelp]);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(HELP_SEEN_KEY)) {
        setHelpOpen(true);
      }
    } catch {
      // 저장소가 차단된 환경에서는 자동 팝업을 생략한다.
    }
  }, []);

  const handleInputChange = useCallback(
    (value: string): boolean => {
      if (value.length > MAX_INPUT_BYTES || byteLength(value) > MAX_INPUT_BYTES) {
        pushToast('입력은 최대 2MB(2,097,152 bytes)까지 처리할 수 있습니다.', 'warning');
        return false;
      }
      setInput(value);
      if (!value.trim()) {
        resetAnalysis();
      }
      return true;
    },
    [pushToast, resetAnalysis],
  );

  const handlePaste = useCallback(async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const clipboardText = await navigator.clipboard.readText();
        handleInputChange(clipboardText);
        return;
      }
      pushToast('브라우저 보안 정책상 Ctrl+V로 직접 붙여넣어 주세요.', 'info');
    } catch {
      pushToast('Ctrl+V (또는 Cmd+V) 단축키로 붙여넣어 주세요.', 'info');
    }
  }, [handleInputChange, pushToast]);

  const runAction = useCallback(
    (action: DecodeAction) => {
      if (!input.trim()) {
        resetAnalysis();
        return;
      }

      try {
        const { outcome, label } = computeAction(
          action,
          input,
          packetOptions,
          urlCharset,
          plusAsSpace,
          base64Charset,
        );
        setOutput(outcome.output);
        setDepth(outcome.depth ?? null);
        setLastAction(label);
        setPipeline((current) =>
          current.length <= 1 ? [...current, label] : [...current.slice(0, -1), label],
        );
        if (outcome.warning) {
          pushToast(outcome.warning, 'warning');
        }
      } catch (error) {
        pushToast(
          error instanceof Error ? error.message : '변환 중 알 수 없는 오류가 발생했습니다.',
          'error',
        );
      }
    },
    [base64Charset, input, packetOptions, plusAsSpace, pushToast, resetAnalysis, urlCharset],
  );

  const handlePreset = useCallback(
    (preset: Preset) => {
      if (byteLength(preset.value) > MAX_INPUT_BYTES) {
        pushToast('샘플 데이터가 2MB 제한을 초과합니다.', 'warning');
        return;
      }
      setInput(preset.value);
      if (preset.charset) {
        if (tab === 'url') {
          setUrlCharset(preset.charset);
        } else if (tab === 'base64') {
          setBase64Charset(preset.charset);
        }
      }
      resetAnalysis();
      pushToast(`샘플 로드: ${preset.label}`, 'info');
    },
    [pushToast, resetAnalysis, tab],
  );

  const handleChain = useCallback(() => {
    if (!output) {
      pushToast('입력으로 보낼 디코딩 결과가 없습니다.', 'warning');
      return;
    }
    if (byteLength(output) > MAX_INPUT_BYTES) {
      pushToast('결과가 2MB 제한을 초과하여 입력으로 보낼 수 없습니다.', 'warning');
      return;
    }
    setInput(output);
    setPipeline((current) => [...current, 'Next Step']);
    pushToast('결과를 입력창으로 보냈습니다. 다음 디코딩 단계를 선택하세요.', 'info');
  }, [output, pushToast]);

  const threats = useMemo(() => analyzeThreats(output), [output]);
  const iocs = useMemo(() => extractIoCs(output), [output]);
  const inputBytes = useMemo(() => byteLength(input), [input]);
  const inputEntropy = useMemo(() => shannonEntropy(input), [input]);
  const outputBytes = useMemo(() => byteLength(output), [output]);
  const outputEntropy = useMemo(() => shannonEntropy(output), [output]);

  const handleCopyOutput = useCallback(async () => {
    const copied = await copyText(output);
    pushToast(
      copied ? '디코딩 결과가 클립보드에 복사되었습니다.' : '복사할 결과가 없거나 클립보드 접근이 차단되었습니다.',
      copied ? 'success' : 'warning',
    );
  }, [output, pushToast]);

  const handleCopyIoC = useCallback(
    async (ioc: IoC) => {
      const copied = await copyText(ioc.defanged);
      pushToast(
        copied ? `IoC 복사됨: ${ioc.defanged}` : '클립보드 복사에 실패했습니다.',
        copied ? 'success' : 'error',
      );
    },
    [pushToast],
  );

  const handleCopyAllIoCs = useCallback(async () => {
    if (iocs.length === 0) {
      pushToast('복사할 침해지표(IoC)가 없습니다.', 'warning');
      return;
    }
    const lines = iocs.map((ioc) => `[${ioc.type}] ${ioc.defanged}`).join('\n');
    const copied = await copyText(lines);
    pushToast(
      copied ? `${iocs.length}건의 IoC가 Defang 처리되어 복사되었습니다.` : '클립보드 복사에 실패했습니다.',
      copied ? 'success' : 'error',
    );
  }, [iocs, pushToast]);

  const handleResetAll = useCallback(() => {
    setInput('');
    resetAnalysis();
    pushToast('워크스페이스가 초기화되었습니다.', 'info');
  }, [pushToast, resetAnalysis]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (
        event.key === '?' &&
        !isTyping &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setHelpOpen(true);
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && !helpOpen && !inquiryOpen) {
        event.preventDefault();
        runAction(PRIMARY_ACTIONS[tab]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [helpOpen, inquiryOpen, runAction, tab]);

  const inputUsagePercent = Math.min(100, (inputBytes / MAX_INPUT_BYTES) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-soc-bg font-sans text-slate-200">
      <Header
        onOpenHelp={() => setHelpOpen(true)}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
        <section className="flex flex-col justify-between gap-3 rounded-xl border border-soc-border bg-soc-panel p-3 lg:flex-row lg:items-center">
          <TabBar activeTab={tab} onChange={setTab} />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 text-xs font-medium text-slate-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              샘플 프리셋:
            </span>
            {PRESETS[tab].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset)}
                className="rounded-lg border border-cyan-500/30 bg-slate-800/90 px-2.5 py-1.5 text-xs text-cyan-300 transition hover:bg-slate-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-soc-border bg-soc-panel px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-semibold text-cyan-400">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              파이프라인 체인:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {pipeline.map((step, index) => (
                <Fragment key={`${step}-${index}`}>
                  {index > 0 ? <span className="font-mono text-slate-600">→</span> : null}
                  <span
                    className={
                      index === pipeline.length - 1
                        ? 'rounded border border-cyan-600/60 bg-cyan-950 px-2 py-0.5 font-mono font-semibold text-cyan-300'
                        : 'rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-slate-300'
                    }
                  >
                    {index}. {step}
                  </span>
                </Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleChain}
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
            >
              결과를 입력으로 보내기 (Chain)
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              전체 초기화
            </button>
          </div>
        </section>

        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-1 flex-col gap-3 rounded-xl border border-soc-border bg-soc-panel p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="raw-input"
                  className="flex items-center gap-2 text-sm font-semibold text-white"
                >
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  원본 패킷 / 로그 페이로드 입력
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 transition hover:bg-slate-700"
                  >
                    <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
                    붙여넣기
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('')}
                    className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-400 transition hover:bg-slate-700"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    지우기
                  </button>
                </div>
              </div>

              <textarea
                id="raw-input"
                spellCheck={false}
                value={input}
                onChange={(event) => {
                  const accepted = handleInputChange(event.target.value);
                  if (!accepted) {
                    event.target.value = input;
                  }
                }}
                placeholder="분석할 Wireshark Hex Dump, URL 인코딩 로그, Base64 문자열, 또는 CharCode 배열을 입력하세요..."
                className="min-h-[260px] w-full flex-1 resize-y rounded-lg border border-soc-border bg-soc-bg p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 sm:text-sm lg:min-h-[340px]"
              />

              <MetricBar
                metrics={[
                  { label: '입력 크기', value: `${inputBytes.toLocaleString()} Bytes` },
                  { label: '문자 길이', value: `${input.length.toLocaleString()} Chars` },
                  {
                    label: 'Shannon 엔트로피',
                    value: `${inputEntropy.toFixed(2)} bits`,
                    accent: true,
                  },
                ]}
              />

              <div className="flex items-center gap-2" title="단일 입력 최대 2MB">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all ${
                      inputUsagePercent > 90
                        ? 'bg-rose-500'
                        : inputUsagePercent > 70
                          ? 'bg-amber-500'
                          : 'bg-cyan-500'
                    }`}
                    style={{ width: `${inputUsagePercent}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  {inputUsagePercent.toFixed(1)}% / 2MB
                </span>
              </div>

              <OptionsPanel
                tab={tab}
                packetOptions={packetOptions}
                onPacketOptionsChange={setPacketOptions}
                urlCharset={urlCharset}
                onUrlCharsetChange={setUrlCharset}
                plusAsSpace={plusAsSpace}
                onPlusAsSpaceChange={setPlusAsSpace}
                base64Charset={base64Charset}
                onBase64CharsetChange={setBase64Charset}
                onAction={runAction}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <OutputPanel
              output={output}
              lastAction={lastAction}
              depth={depth}
              bytes={outputBytes}
              entropy={outputEntropy}
              onCopy={handleCopyOutput}
              onChain={handleChain}
            />
            <ThreatReport
              threats={threats}
              iocs={iocs}
              hasOutput={output.trim().length > 0}
              onCopyIoC={handleCopyIoC}
              onCopyAllIoCs={handleCopyAllIoCs}
            />
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-[1600px] px-4 pb-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-soc-border pt-3 text-[11px] text-slate-500">
          <span>SecuDecode SOC Workstation · 모든 분석은 브라우저 메모리에서만 수행됩니다.</span>
          <span className="font-mono">Zero-Server-Transmission · v1.0</span>
        </div>
      </footer>

      <HelpModal open={helpOpen} onClose={closeHelp} onOpenInquiry={openInquiryFromHelp} />
      <InquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        notify={pushToast}
      />
      <ToastStack toasts={toasts} />
    </div>
  );
}

export default App;
