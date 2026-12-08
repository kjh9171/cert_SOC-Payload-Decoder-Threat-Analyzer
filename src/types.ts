export type TabId = 'packet' | 'url' | 'base64' | 'codec';

export type Charset = 'utf-8' | 'euc-kr';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

export type Notify = (text: string, tone?: ToastTone) => void;

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

export type NullByteMode = 'strip' | 'space' | 'keep';

export interface PacketOptions {
  replaceA0: boolean;
  nullByte: NullByteMode;
  normalizeLineBreaks: boolean;
  collapseSpaces: boolean;
}

export interface Preset {
  id: string;
  label: string;
  value: string;
  charset?: Charset;
}
