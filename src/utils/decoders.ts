import type { Charset, PacketOptions } from '../types';

export interface DecodeOutcome {
  output: string;
  warning?: string;
  depth?: number;
}

export interface PacketParseResult {
  text: string;
  percent: string;
  hex: string;
  byteCount: number;
}

export interface UrlDecodeOptions {
  charset: Charset;
  plusAsSpace: boolean;
  recursive: boolean;
  maxDepth?: number;
}

const HEX_GROUP_PATTERN = /\b(?:[0-9a-fA-F]{2})+\b/g;
const PERCENT_RUN_PATTERN = /(?:%[0-9a-fA-F]{2})+/g;
const OFFSET_PATTERN = /^\s*(?:0x)?[0-9a-fA-F]{4,8}(?::|\s{2,})\s*/;
const PURE_HEX_LINE_PATTERN = /^(?:[0-9a-fA-F]{2,8}\s+)*[0-9a-fA-F]{2,8}$/;

function decodeBytes(bytes: Uint8Array, charset: Charset): string {
  try {
    return new TextDecoder(charset, { fatal: false }).decode(bytes);
  } catch {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  }
}

function tryDecodeBytes(bytes: Uint8Array, charset: Charset): string | null {
  try {
    return new TextDecoder(charset, { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function hexPairsToBytes(pairs: string[]): Uint8Array {
  const bytes = new Uint8Array(pairs.length);
  for (let index = 0; index < pairs.length; index += 1) {
    bytes[index] = Number.parseInt(pairs[index] ?? '0', 16);
  }
  return bytes;
}

function stripAsciiDump(line: string): string {
  const gapIndex = line.search(/\s{2,}/);
  if (gapIndex > 0) {
    const candidate = line.slice(0, gapIndex).trim();
    if (PURE_HEX_LINE_PATTERN.test(candidate)) {
      return candidate;
    }
  }
  return line;
}

/**
 * Wireshark / tcpdump 스타일 Hex 덤프에서 순수 바이트만 추출한다.
 * 고정 횟수 replace 루프 없이 단일 패스로 오프셋과 우측 ASCII 영역을 제거한다.
 */
export function parsePacketDump(input: string, options: PacketOptions): PacketParseResult {
  const lines = input.split(/\r?\n/);
  const bytes: number[] = [];

  for (const rawLine of lines) {
    if (!rawLine.trim()) {
      continue;
    }

    let line = rawLine.replace(OFFSET_PATTERN, '');
    line = stripAsciiDump(line);

    const groups = line.match(HEX_GROUP_PATTERN);
    if (!groups) {
      continue;
    }

    for (const group of groups) {
      for (let offset = 0; offset < group.length; offset += 2) {
        let value = Number.parseInt(group.slice(offset, offset + 2), 16);

        if (value === 0xa0 && options.replaceA0) {
          value = 0x20;
        }

        if (value === 0x00) {
          if (options.nullByte === 'strip') {
            continue;
          }
          if (options.nullByte === 'space') {
            value = 0x20;
          }
        }

        if ((value === 0x0a || value === 0x0d) && options.normalizeLineBreaks) {
          value = 0x20;
        }

        bytes.push(value);
      }
    }
  }

  if (bytes.length === 0) {
    throw new Error('유효한 2자리 Hex 바이트 시퀀스를 찾을 수 없습니다.');
  }

  const byteArray = Uint8Array.from(bytes);
  let text = decodeBytes(byteArray, 'utf-8');
  if (options.collapseSpaces) {
    text = text.replace(/[ \t]+/g, ' ');
  }

  return {
    text,
    percent: bytes
      .map((value) => `%${value.toString(16).padStart(2, '0').toUpperCase()}`)
      .join(''),
    hex: bytes
      .map((value) => value.toString(16).padStart(2, '0').toUpperCase())
      .join(' '),
    byteCount: bytes.length,
  };
}

function decodeUrlOnce(input: string, charset: Charset, plusAsSpace: boolean): string {
  const normalized = plusAsSpace ? input.replace(/\+/g, ' ') : input;

  return normalized.replace(PERCENT_RUN_PATTERN, (match) => {
    const pairs = match.match(/[0-9a-fA-F]{2}/g);
    if (!pairs) {
      return match;
    }
    const decoded = tryDecodeBytes(hexPairsToBytes(pairs), charset);
    return decoded ?? match;
  });
}

/**
 * URL 퍼센트 인코딩을 TextDecoder 기반 바이트 단위로 해제한다.
 * EUC-KR 2바이트 한글도 지원하며, 반복 해제는 최대 10회로 제한한다.
 */
export function decodeUrlPayload(input: string, options: UrlDecodeOptions): DecodeOutcome {
  const maxDepth = options.recursive ? Math.min(options.maxDepth ?? 10, 10) : 1;
  let current = input;
  let depth = 0;

  for (let pass = 0; pass < maxDepth; pass += 1) {
    const next = decodeUrlOnce(current, options.charset, options.plusAsSpace && pass === 0);
    if (next === current) {
      break;
    }
    current = next;
    depth += 1;
  }

  return { output: current, depth };
}

export function encodeUrlPayload(input: string): DecodeOutcome {
  return {
    output: encodeURIComponent(input).replace(/%20/g, '+'),
  };
}

export function decodeBase64Payload(input: string, charset: Charset): DecodeOutcome {
  const cleaned = input
    .replace(/\s+/g, '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);

  if (padded.length === 0) {
    throw new Error('Base64 입력이 비어 있습니다.');
  }

  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(padded)) {
    throw new Error('유효하지 않은 Base64 문자열 형식입니다.');
  }

  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error('Base64 패딩 또는 문자 구성이 올바르지 않습니다.');
  }

  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return { output: decodeBytes(bytes, charset) };
}

export function encodeBase64Payload(input: string): DecodeOutcome {
  const bytes = new TextEncoder().encode(input);
  const chunks: string[] = [];
  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    chunks.push(String.fromCharCode(...chunk));
  }

  return { output: btoa(chunks.join('')) };
}

export function decodeHexPayload(input: string, charset: Charset): DecodeOutcome {
  const cleaned = input
    .replace(/0x/gi, '')
    .replace(/\\x/gi, '')
    .replace(/[%:\s,;]/g, '')
    .replace(/[^0-9a-fA-F]/g, '');

  if (cleaned.length === 0) {
    throw new Error('유효한 16진수 Hex 문자열을 찾을 수 없습니다.');
  }

  const isOdd = cleaned.length % 2 !== 0;
  const usableLength = cleaned.length - (isOdd ? 1 : 0);
  const bytes = new Uint8Array(usableLength / 2);

  for (let index = 0; index < usableLength; index += 2) {
    bytes[index / 2] = Number.parseInt(cleaned.slice(index, index + 2), 16);
  }

  return {
    output: decodeBytes(bytes, charset),
    warning: isOdd ? '홀수 길이 Hex의 마지막 니블은 안전하게 무시했습니다.' : undefined,
  };
}

export function encodeHexPayload(input: string): DecodeOutcome {
  const bytes = new TextEncoder().encode(input);
  return {
    output: Array.from(bytes)
      .map((value) => value.toString(16).padStart(2, '0'))
      .join(' '),
  };
}

/**
 * CharCode / SQL CHAR() 배열을 정적 파서로 변환한다.
 * 동적 코드 실행 없이 0 ~ 0x10FFFF 범위의 정수만 String.fromCodePoint로 조합한다.
 */
export function decodeCharCodePayload(input: string): DecodeOutcome {
  const tokens = input.match(/-?\d+/g) ?? [];
  const codePoints: number[] = [];
  let ignored = 0;

  for (const token of tokens) {
    const value = Number(token);
    if (!Number.isInteger(value) || value < 0 || value > 0x10ffff) {
      ignored += 1;
      continue;
    }
    codePoints.push(value);
  }

  if (codePoints.length === 0) {
    throw new Error('변환할 CharCode(0 ~ 0x10FFFF)를 찾을 수 없습니다.');
  }

  let output = '';
  const chunkSize = 4096;
  for (let index = 0; index < codePoints.length; index += chunkSize) {
    output += String.fromCodePoint(...codePoints.slice(index, index + chunkSize));
  }

  return {
    output,
    warning:
      ignored > 0 ? `${ignored}개의 범위 초과 또는 잘못된 코드 포인트를 무시했습니다.` : undefined,
  };
}

export function encodeCharCodePayload(input: string): DecodeOutcome {
  const codes: number[] = [];
  for (const character of input) {
    const codePoint = character.codePointAt(0);
    if (typeof codePoint === 'number') {
      codes.push(codePoint);
    }
  }
  return { output: codes.join(', ') };
}
