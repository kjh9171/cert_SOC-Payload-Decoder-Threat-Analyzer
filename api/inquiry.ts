export const config = { runtime: 'edge' };

const MAX_MESSAGE_LENGTH = 1500;
const MAX_NAME_LENGTH = 80;
const MAX_COMPANY_LENGTH = 120;
const MAX_EMAIL_LENGTH = 160;
const MAX_CONTACT_LENGTH = 120;
const MAX_CONTEXT_LENGTH = 300;
const TELEGRAM_TIMEOUT_MS = 10_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(source: Record<string, unknown>, key: string, maxLength: number): string {
  const value = source[key];
  return typeof value === 'string' ? value.slice(0, maxLength).trim() : '';
}

function readLine(source: Record<string, unknown>, key: string, maxLength: number): string {
  return readString(source, key, maxLength).replace(/\s+/g, ' ').trim();
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    return true;
  }
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'POST 요청만 허용됩니다.' }, 405);
  }

  if (!isSameOrigin(request)) {
    return jsonResponse({ ok: false, error: '허용되지 않은 출처의 요청입니다.' }, 403);
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ ok: false, error: 'JSON 요청만 허용됩니다.' }, 415);
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return jsonResponse(
      { ok: false, error: '문의 전송이 아직 구성되지 않았습니다. 관리자에게 직접 문의해 주세요.' },
      503,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: '요청 본문을 해석할 수 없습니다.' }, 400);
  }

  if (!isRecord(payload)) {
    return jsonResponse({ ok: false, error: '요청 형식이 올바르지 않습니다.' }, 400);
  }

  // 허니팟: 실제 사용자는 채우지 않는 필드가 채워지면 전송하지 않는다.
  if (readString(payload, 'website', 200).length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const category = readLine(payload, 'category', 40) || '기타';
  const name = readLine(payload, 'name', MAX_NAME_LENGTH);
  const company = readLine(payload, 'company', MAX_COMPANY_LENGTH);
  const email = readLine(payload, 'email', MAX_EMAIL_LENGTH);
  const contact = readLine(payload, 'contact', MAX_CONTACT_LENGTH);
  const message = readString(payload, 'message', MAX_MESSAGE_LENGTH);
  const context = readLine(payload, 'context', MAX_CONTEXT_LENGTH);

  if (!name) {
    return jsonResponse({ ok: false, error: '이름을 입력해 주세요.' }, 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return jsonResponse({ ok: false, error: '답변 받을 이메일 주소가 올바르지 않습니다.' }, 400);
  }
  if (message.length < 5) {
    return jsonResponse({ ok: false, error: '문의 내용을 5자 이상 입력해 주세요.' }, 400);
  }

  const lines = [
    '[SecuDecode 문의]',
    `분류: ${category}`,
    `이름: ${name}`,
    `회사/소속: ${company || '-'}`,
    `이메일: ${email}`,
  ];
  if (contact) {
    lines.push(`연락처: ${contact}`);
  }
  if (context) {
    lines.push(`컨텍스트: ${context}`);
  }
  lines.push('', message);
  const text = lines.join('\n').slice(0, 3900);

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      },
    );

    if (!telegramResponse.ok) {
      return jsonResponse(
        { ok: false, error: '텔레그램 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.' },
        502,
      );
    }
  } catch {
    return jsonResponse(
      { ok: false, error: '텔레그램 연결 시간이 초과되었거나 네트워크 오류가 발생했습니다.' },
      502,
    );
  }

  return jsonResponse({ ok: true }, 200);
}
