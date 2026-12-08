import type { Charset, PacketOptions, TabId } from '../types';

export type DecodeAction =
  | 'packet-text'
  | 'packet-percent'
  | 'packet-hex'
  | 'url-decode'
  | 'url-recursive'
  | 'url-encode'
  | 'base64-decode'
  | 'base64-encode'
  | 'hex-decode'
  | 'hex-encode'
  | 'charcode-decode'
  | 'charcode-encode';

interface OptionsPanelProps {
  tab: TabId;
  packetOptions: PacketOptions;
  onPacketOptionsChange: (next: PacketOptions) => void;
  urlCharset: Charset;
  onUrlCharsetChange: (charset: Charset) => void;
  plusAsSpace: boolean;
  onPlusAsSpaceChange: (value: boolean) => void;
  base64Charset: Charset;
  onBase64CharsetChange: (charset: Charset) => void;
  onAction: (action: DecodeAction) => void;
}

const PRIMARY_BUTTON =
  'rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800';
const SECONDARY_BUTTON =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50';
const ACCENT_BUTTON =
  'rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 transition hover:bg-amber-100';

const CHECKBOX_ROW = 'flex cursor-pointer items-center gap-2 text-xs text-slate-600';
const RADIO_LABEL = 'flex cursor-pointer items-center gap-1.5 text-xs text-slate-600';

const SECTION_TITLE = 'text-xs font-semibold text-slate-700';
const SECTION_HINT = 'font-mono text-[10px] text-slate-500';

export function OptionsPanel({
  tab,
  packetOptions,
  onPacketOptionsChange,
  urlCharset,
  onUrlCharsetChange,
  plusAsSpace,
  onPlusAsSpaceChange,
  base64Charset,
  onBase64CharsetChange,
  onAction,
}: OptionsPanelProps) {
  return (
    <div className="border-t border-soc-border pt-3">
      {tab === 'packet' ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className={SECTION_TITLE}>패킷 Hex 정제</h3>
            <span className={SECTION_HINT}>wireshark / tcpdump / ips</span>
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
            <label className={CHECKBOX_ROW}>
              <input
                type="checkbox"
                checked={packetOptions.replaceA0}
                onChange={(event) =>
                  onPacketOptionsChange({ ...packetOptions, replaceA0: event.target.checked })
                }
                className="accent-teal-700"
              />
              <span>A0(NBSP) → 20(Space)</span>
            </label>
            <label className={CHECKBOX_ROW}>
              <input
                type="checkbox"
                checked={packetOptions.normalizeLineBreaks}
                onChange={(event) =>
                  onPacketOptionsChange({
                    ...packetOptions,
                    normalizeLineBreaks: event.target.checked,
                  })
                }
                className="accent-teal-700"
              />
              <span>0A / 0D 개행 → 공백</span>
            </label>
            <label className={CHECKBOX_ROW}>
              <input
                type="checkbox"
                checked={packetOptions.collapseSpaces}
                onChange={(event) =>
                  onPacketOptionsChange({
                    ...packetOptions,
                    collapseSpaces: event.target.checked,
                  })
                }
                className="accent-teal-700"
              />
              <span>연속 공백 단일화</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-500">Null(00)</span>
              {(
                [
                  ['strip', '제거'],
                  ['space', '공백'],
                  ['keep', '유지'],
                ] as const
              ).map(([mode, label]) => (
                <label key={mode} className={RADIO_LABEL}>
                  <input
                    type="radio"
                    name="null-byte-mode"
                    value={mode}
                    checked={packetOptions.nullByte === mode}
                    onChange={() => onPacketOptionsChange({ ...packetOptions, nullByte: mode })}
                    className="accent-teal-700"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button type="button" onClick={() => onAction('packet-text')} className={PRIMARY_BUTTON}>
              텍스트로 디코딩
            </button>
            <button
              type="button"
              onClick={() => onAction('packet-percent')}
              className={SECONDARY_BUTTON}
            >
              %XX 포맷 추출
            </button>
            <button type="button" onClick={() => onAction('packet-hex')} className={SECONDARY_BUTTON}>
              순수 Hex 추출
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'url' ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={SECTION_TITLE}>URL / 문자셋</h3>
            <div className="flex items-center gap-3">
              {(
                [
                  ['utf-8', 'UTF-8'],
                  ['euc-kr', 'EUC-KR'],
                ] as const
              ).map(([charset, label]) => (
                <label key={charset} className={RADIO_LABEL}>
                  <input
                    type="radio"
                    name="url-charset"
                    value={charset}
                    checked={urlCharset === charset}
                    onChange={() => onUrlCharsetChange(charset)}
                    className="accent-teal-700"
                  />
                  <span className={charset === 'euc-kr' ? 'text-amber-700' : ''}>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className={CHECKBOX_ROW}>
            <input
              type="checkbox"
              checked={plusAsSpace}
              onChange={(event) => onPlusAsSpaceChange(event.target.checked)}
              className="accent-teal-700"
            />
            <span>'+' 기호를 공백으로 치환 (form url encoding)</span>
          </label>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button type="button" onClick={() => onAction('url-decode')} className={PRIMARY_BUTTON}>
              URL 디코딩
            </button>
            <button
              type="button"
              onClick={() => onAction('url-recursive')}
              className={ACCENT_BUTTON}
            >
              반복 디코딩 · 최대 10회
            </button>
            <button type="button" onClick={() => onAction('url-encode')} className={SECONDARY_BUTTON}>
              URL 인코딩 (UTF-8)
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'base64' ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={SECTION_TITLE}>Base64</h3>
            <div className="flex items-center gap-3">
              {(
                [
                  ['utf-8', 'UTF-8'],
                  ['euc-kr', 'EUC-KR'],
                ] as const
              ).map(([charset, label]) => (
                <label key={charset} className={RADIO_LABEL}>
                  <input
                    type="radio"
                    name="base64-charset"
                    value={charset}
                    checked={base64Charset === charset}
                    onChange={() => onBase64CharsetChange(charset)}
                    className="accent-teal-700"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onAction('base64-decode')}
              className={PRIMARY_BUTTON}
            >
              Base64 디코딩
            </button>
            <button
              type="button"
              onClick={() => onAction('base64-encode')}
              className={SECONDARY_BUTTON}
            >
              Base64 인코딩 (UTF-8)
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'codec' ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={SECTION_TITLE}>Hex / CharCode</h3>
            <span className={SECTION_HINT}>static parser</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            <code className="font-mono text-slate-700">String.fromCharCode(115, 99...)</code>,{' '}
            <code className="font-mono text-slate-700">CHAR(65)+CHAR(66)</code> 또는 쉼표·공백
            구분 숫자열을 자동 추출합니다.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => onAction('hex-decode')} className={PRIMARY_BUTTON}>
              Hex → 텍스트
            </button>
            <button type="button" onClick={() => onAction('hex-encode')} className={SECONDARY_BUTTON}>
              텍스트 → Hex (UTF-8)
            </button>
            <button
              type="button"
              onClick={() => onAction('charcode-decode')}
              className={PRIMARY_BUTTON}
            >
              CharCode → 텍스트
            </button>
            <button
              type="button"
              onClick={() => onAction('charcode-encode')}
              className={SECONDARY_BUTTON}
            >
              텍스트 → CharCode
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
