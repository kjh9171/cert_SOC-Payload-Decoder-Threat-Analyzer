import { useState } from 'react';
import { Copy, Loader2, Send, ShieldCheck } from 'lucide-react';
import { copyText } from '../utils/metrics';
import type { Notify } from '../types';
import { Modal } from './Modal';

const CATEGORIES = ['기능 문의', '버그 신고', '보안 이슈', '기타'] as const;

type InquiryCategory = (typeof CATEGORIES)[number];

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  notify: Notify;
}

function readErrorMessage(payload: unknown): string | null {
  if (typeof payload === 'object' && payload !== null && 'error' in payload) {
    const value = (payload as { error?: unknown }).error;
    return typeof value === 'string' ? value : null;
  }
  return null;
}

function isSuccessPayload(payload: unknown): boolean {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'ok' in payload &&
    (payload as { ok?: unknown }).ok === true
  );
}

export function InquiryModal({ open, onClose, notify }: InquiryModalProps) {
  const [category, setCategory] = useState<InquiryCategory>('기능 문의');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);

  const buildInquiryText = (): string => {
    const context = includeContext
      ? `\n\n---\n앱: SecuDecode SOC Workstation v1.0\n페이지: ${window.location.origin}${window.location.pathname}`
      : '';
    const reply = contact.trim() ? `\n회신 연락처: ${contact.trim()}` : '';
    return `[SecuDecode ${category}]\n\n${message.trim()}${reply}${context}`;
  };

  const handleSubmit = async () => {
    if (message.trim().length < 5) {
      notify('문의 내용을 5자 이상 입력해 주세요.', 'warning');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          message: message.trim(),
          contact: contact.trim(),
          context: includeContext
            ? `SecuDecode SOC Workstation v1.0 / ${window.location.origin}${window.location.pathname}`
            : '',
          website,
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok || !isSuccessPayload(payload)) {
        notify(
          readErrorMessage(payload) ?? '문의 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
          'error',
        );
        return;
      }

      notify('문의가 관리자에게 전송되었습니다.', 'success');
      setMessage('');
      onClose();
    } catch {
      notify(
        '네트워크 오류로 문의를 전송하지 못했습니다. 문의 문구를 복사해 직접 전달해 주세요.',
        'error',
      );
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async () => {
    if (message.trim().length === 0) {
      notify('복사할 문의 내용을 먼저 입력해 주세요.', 'warning');
      return;
    }
    const copied = await copyText(buildInquiryText());
    notify(
      copied ? '문의 문구가 클립보드에 복사되었습니다.' : '클립보드 복사에 실패했습니다.',
      copied ? 'success' : 'error',
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="관리자에게 문의하기"
      subtitle="작성한 문의는 보안 릴레이를 거쳐 관리자 텔레그램으로 전달됩니다."
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={handleCopy}
            disabled={sending}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            문의 문구 복사
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={sending}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {sending ? '전송 중...' : '관리자에게 보내기'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 text-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">문의 분류</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as InquiryCategory)}
              className="rounded-lg border border-soc-border bg-soc-bg px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-slate-300">회신 연락처 (선택)</span>
            <input
              type="text"
              value={contact}
              maxLength={120}
              onChange={(event) => setContact(event.target.value)}
              placeholder="이메일 또는 텔레그램 ID"
              className="rounded-lg border border-soc-border bg-soc-bg px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex items-center justify-between font-medium text-slate-300">
            <span>문의 내용</span>
            <span className="font-mono text-[11px] text-slate-500">{message.length} / 1500</span>
          </span>
          <textarea
            value={message}
            maxLength={1500}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="기능 문의, 버그 상황, 재현 절차 등을 입력해 주세요. 민감한 패킷 원문이나 비밀번호는 포함하지 마세요."
            className="min-h-[150px] resize-y rounded-lg border border-soc-border bg-soc-bg p-3 font-sans text-xs leading-relaxed text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
        </label>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-soc-border bg-soc-bg p-2.5 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={includeContext}
            onChange={(event) => setIncludeContext(event.target.checked)}
            className="mt-0.5 rounded border-slate-600 bg-slate-800 text-cyan-500"
          />
          <span>앱 버전과 현재 페이지 경로를 문의에 함께 첨부합니다.</span>
        </label>

        {/* 허니팟: 스팸 봇만 채우는 숨김 필드 */}
        <div className="hidden" aria-hidden="true">
          <label>
            웹사이트
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3 text-[11px] leading-relaxed text-emerald-200/90">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            봇 토큰과 관리자 채팅 ID는 브라우저에 전달되지 않습니다. 문의 내용은 서버리스 릴레이를
            통해서만 텔레그램으로 전송됩니다. 민감한 페이로드 원문은 문의에 첨부하지 마세요.
          </span>
        </div>
      </div>
    </Modal>
  );
}
