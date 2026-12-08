export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface ThreatMatch {
  category: string;
  severity: Severity;
  matches: string[];
}

export type IoCType = 'IPv4' | 'URL' | 'Domain' | 'MD5' | 'SHA1' | 'SHA256';

export interface IoC {
  type: IoCType;
  value: string;
  defanged: string;
}

interface Signature {
  category: string;
  severity: Severity;
  patterns: RegExp[];
}

const SIGNATURES: Signature[] = [
  {
    category: 'SQL Injection',
    severity: 'CRITICAL',
    patterns: [
      /union\s+(?:all\s+)?select/gi,
      /\bor\s+1\s*=\s*1\b/gi,
      /\bwaitfor\s+delay\b/gi,
      /\bbenchmark\s*\(/gi,
      /\bsleep\s*\(/gi,
      /information_schema/gi,
      /xp_cmdshell/gi,
    ],
  },
  {
    category: 'Cross-Site Scripting (XSS)',
    severity: 'HIGH',
    patterns: [
      /<script/gi,
      /\bonerror\s*=/gi,
      /\bonload\s*=/gi,
      /javascript\s*:/gi,
      /document\.cookie/gi,
      /\beval\s*\(/gi,
      /string\.fromcharcode/gi,
    ],
  },
  {
    category: 'Command Injection / RCE',
    severity: 'CRITICAL',
    patterns: [
      /;\s*wget\s/gi,
      /\|\s*curl\s/gi,
      /\/bin\/sh/gi,
      /\/bin\/bash/gi,
      /cmd\.exe/gi,
      /powershell\s+-e/gi,
      /runtime\.getruntime/gi,
    ],
  },
  {
    category: 'Path Traversal / LFI',
    severity: 'HIGH',
    patterns: [
      /\.\.\//g,
      /\.\.\\/g,
      /\/etc\/passwd/gi,
      /\/etc\/shadow/gi,
      /win\.ini/gi,
      /boot\.ini/gi,
      /php:\/\/filter/gi,
    ],
  },
  {
    category: 'Log4j / JNDI Injection',
    severity: 'CRITICAL',
    patterns: [
      /\$\{jndi:(?:ldap|rmi|dns):\/\//gi,
      /\$\{lower:/gi,
      /\$\{upper:/gi,
    ],
  },
];

const URL_PATTERN = /\bhttps?:\/\/[^\s"'<>()]+/gi;
const IPV4_PATTERN = /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g;
const DOMAIN_PATTERN =
  /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|net|org|io|kr|ru|cn|xyz|top|info|biz|me|tk|pw|dev|edu|gov|co\.kr)\b/gi;
const SHA256_PATTERN = /\b[a-f0-9]{64}\b/gi;
const SHA1_PATTERN = /\b[a-f0-9]{40}\b/gi;
const MD5_PATTERN = /\b[a-f0-9]{32}\b/gi;

function collectMatches(text: string, patterns: RegExp[]): string[] {
  const found = new Set<string>();

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (!matches) {
      continue;
    }
    for (const match of matches) {
      const trimmed = match.trim();
      if (trimmed.length > 0) {
        found.add(trimmed.slice(0, 120));
      }
      if (found.size >= 6) {
        return Array.from(found);
      }
    }
  }

  return Array.from(found);
}

export function analyzeThreats(text: string): ThreatMatch[] {
  if (!text.trim()) {
    return [];
  }

  const detections: ThreatMatch[] = [];
  for (const signature of SIGNATURES) {
    const matches = collectMatches(text, signature.patterns);
    if (matches.length > 0) {
      detections.push({
        category: signature.category,
        severity: signature.severity,
        matches,
      });
    }
  }
  return detections;
}

export function defang(value: string): string {
  return value.replace(/^http/i, 'hxxp').replace(/\./g, '[.]');
}

function trimTrailingPunctuation(value: string): string {
  return value.replace(/[),.;\]}]+$/g, '');
}

export function extractIoCs(text: string): IoC[] {
  if (!text.trim()) {
    return [];
  }

  const found = new Map<string, IoCType>();
  const add = (value: string, type: IoCType): void => {
    const cleaned = trimTrailingPunctuation(value);
    if (cleaned.length > 0 && !found.has(cleaned)) {
      found.set(cleaned, type);
    }
  };

  const urls = text.match(URL_PATTERN) ?? [];
  for (const url of urls) {
    add(url, 'URL');
  }

  const ips = text.match(IPV4_PATTERN) ?? [];
  for (const ip of ips) {
    add(ip, 'IPv4');
  }

  const lowerUrls = urls.map((url) => url.toLowerCase());
  const domains = text.match(DOMAIN_PATTERN) ?? [];
  for (const domain of domains) {
    const lower = domain.toLowerCase();
    if (lowerUrls.some((url) => url.includes(lower))) {
      continue;
    }
    add(domain, 'Domain');
  }

  const hashes: Array<[RegExp, IoCType]> = [
    [SHA256_PATTERN, 'SHA256'],
    [SHA1_PATTERN, 'SHA1'],
    [MD5_PATTERN, 'MD5'],
  ];
  for (const [pattern, type] of hashes) {
    const matches = text.match(pattern) ?? [];
    for (const hash of matches) {
      add(hash, type);
    }
  }

  return Array.from(found.entries())
    .slice(0, 100)
    .map(([value, type]) => ({
      type,
      value,
      defanged: defang(value),
    }));
}
