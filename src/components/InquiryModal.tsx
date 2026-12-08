import { useState } from 'react';
import { Copy, ExternalLink, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { copyText } from '../utils/metrics';
import type { Notify } from '../types';
import { Modal } from './Modal';

const ADMIN_TELEGRAM_CHAT_ID = '7220628007';

const CATEGORIES = ['기능 문의', '버그 신고', '보안 이슈', '기타'] as const;

type InquiryCategory = (typeof CATEGORIES)[number];

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  notify: Notify;
}

export function InquiryModal({ open, onClose, notify }: InquiryModalProps) {
  const [category, setCategory] = useState<InquiryCategory>('기능 문의');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [includeContext, setIncludeContext] = useState(true);

  const buildInquiry = (): string => {
    const context = includeContext
      ? `\n\n---\n앱: SecuDecode SOC Workstation v1.0\n페이지: ${window.location.href}`
      : '';
    const reply = contact.trim() ? `\n회신 연락처: ${contact.trim()}` : '';
    return `[SecuDecode ${category}]\n\n${message.trim()}${reply}${context}`;
  };

  const handleSubmit = () => {
    if (message.trim().length < 5) {
      notify('문의 내용을 5자 이상 입력해 주세요.', 'warning');
      return;
    }

    const inquiry = buildInquiry();
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
      'https://github.com/kjh9171/cert_SOC-Payload-Decoder-Threat-Analyzer',
    )}&text=${encodeURIComponent(inquiry)}`;

    const opened = window.open(shareUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      notify('팝업이 차단되었습니다. 문의 문구를 복사해 텔레그램에 직접 전송해 주세요.', 'warning');
      return;
    }
    notify('텔레그램 공유 창을 열었습니다. 관리자 채팅을 선택해 전송해 주세요.', 'info');
  };

  const handleCopy = async () => {
    if (message.trim().length === 0) {
      notify('복사할 문의 내용을 먼저 입력해 주세요.', 'warning');
      return;
    }
    const copied = await copyText(buildInquiry());
    notify(
      copied ? '문의 문구가 클립보드에 복사되었습니다.' : '클립보드 복사에 실패했습니다.',
      copied ? 'success' : 'error',
    );
  };

  const handleCopyChatId = async () => {
    const copied = await copyText(ADMIN_TELEGRAM_CHAT_ID);
    notify(
      copied ? '관리자 텔레그램 채팅 ID를 복사했습니다.' : '클립보드 복사에 실패했습니다.',
      copied ? 'success' : 'error',
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="관리자에게 문의하기"
      subtitle="작성한 문의는 텔레그램 공유 창을 통해 관리자에게 전달됩니다."
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            문의 문구 복사
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            텔레그램으로 보내기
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
          <span>앱 버전과 현재 페이지 주소를 문의에 함께 첨부합니다.</span>
        </label>

        <div className="flex flex-col gap-2 rounded-lg border border-cyan-500/30 bg-cyan-950/30 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            관리자 텔레그램 채팅 ID
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded border border-cyan-500/30 bg-soc-bg px-2 py-1 font-mono text-xs text-cyan-200">
              {ADMIN_TELEGRAM_CHAT_ID}
            </code>
            <button
              type="button"
              onClick={handleCopyChatId}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-700"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              복사
            </button>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(
                'https://github.com/kjh9171/cert_SOC-Payload-Decoder-Threat-Analyzer',
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-700"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              텔레그램 열기
            </a>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3 text-[11px] leading-relaxed text-emerald-200/90">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            보안을 위해 텔레그램 봇 토큰은 앱에 포함하지 않습니다. 문의 내용은 텔레그램 앱에서
            관리자 채팅을 선택해 전송됩니다. 민감한 페이로드 원문은 문의에 첨부하지 마세요.
          </span>
        </div>
      </div>
    </Modal>
  );
}
