export type PiiCategory =
  | 'email'
  | 'phone'
  | 'ip'
  | 'pan'
  | 'aadhaar'
  | 'creditCard';

export type RedactionMode = 'full' | 'partial' | 'pseudonym';

export interface CategoryMeta {
  id: PiiCategory;
  label: string;
  shortLabel: string;
  description: string;
  tokenPrefix: string;
  /** CSS variables / badge classes tuned for both light & dark modes */
  dotClass: string;
  chipActiveClass: string;
  markOriginalClass: string;
  markSanitizedClass: string;
  badgeClass: string;
}

export const PII_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'email',
    label: 'Email',
    shortLabel: 'EMAIL',
    description: 'Email addresses (RFC-style local@domain.tld)',
    tokenPrefix: 'EMAIL',
    dotClass: 'bg-sky-500',
    chipActiveClass:
      'border-sky-500/45 bg-sky-500/12 text-sky-700 dark:text-sky-300',
    markOriginalClass:
      'bg-sky-500/18 text-sky-900 dark:text-sky-100 border-b-2 border-sky-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-sky-500/14 text-sky-800 dark:text-sky-200 border border-sky-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30',
  },
  {
    id: 'phone',
    label: 'Phone',
    shortLabel: 'PHONE',
    description: 'Mobile & landline numbers (India +91, US, International)',
    tokenPrefix: 'PHONE',
    dotClass: 'bg-violet-500',
    chipActiveClass:
      'border-violet-500/45 bg-violet-500/12 text-violet-700 dark:text-violet-300',
    markOriginalClass:
      'bg-violet-500/18 text-violet-900 dark:text-violet-100 border-b-2 border-violet-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-violet-500/14 text-violet-800 dark:text-violet-200 border border-violet-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30',
  },
  {
    id: 'ip',
    label: 'IP Address',
    shortLabel: 'IP',
    description: 'IPv4 and IPv6 network addresses',
    tokenPrefix: 'IP',
    dotClass: 'bg-amber-500',
    chipActiveClass:
      'border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-300',
    markOriginalClass:
      'bg-amber-500/20 text-amber-950 dark:text-amber-100 border-b-2 border-amber-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-amber-500/14 text-amber-900 dark:text-amber-200 border border-amber-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30',
  },
  {
    id: 'pan',
    label: 'Indian PAN',
    shortLabel: 'PAN',
    description: 'Permanent Account Number (AAAAA9999A)',
    tokenPrefix: 'PAN',
    dotClass: 'bg-rose-500',
    chipActiveClass:
      'border-rose-500/45 bg-rose-500/12 text-rose-700 dark:text-rose-300',
    markOriginalClass:
      'bg-rose-500/18 text-rose-900 dark:text-rose-100 border-b-2 border-rose-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-rose-500/14 text-rose-800 dark:text-rose-200 border border-rose-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30',
  },
  {
    id: 'aadhaar',
    label: 'Aadhaar',
    shortLabel: 'AADHAAR',
    description: '12-digit UIDAI Aadhaar numbers',
    tokenPrefix: 'AADHAAR',
    dotClass: 'bg-orange-500',
    chipActiveClass:
      'border-orange-500/45 bg-orange-500/12 text-orange-800 dark:text-orange-300',
    markOriginalClass:
      'bg-orange-500/20 text-orange-950 dark:text-orange-100 border-b-2 border-orange-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-orange-500/14 text-orange-900 dark:text-orange-200 border border-orange-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border border-orange-500/30',
  },
  {
    id: 'creditCard',
    label: 'Credit Card',
    shortLabel: 'CARD',
    description: 'Luhn-validated 13–19 digit payment cards',
    tokenPrefix: 'CARD',
    dotClass: 'bg-fuchsia-500',
    chipActiveClass:
      'border-fuchsia-500/45 bg-fuchsia-500/12 text-fuchsia-700 dark:text-fuchsia-300',
    markOriginalClass:
      'bg-fuchsia-500/18 text-fuchsia-900 dark:text-fuchsia-100 border-b-2 border-fuchsia-500 rounded-xs px-1 py-0.5',
    markSanitizedClass:
      'bg-fuchsia-500/14 text-fuchsia-800 dark:text-fuchsia-200 border border-fuchsia-500/35 rounded-xs px-1 py-0.5 font-semibold',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-500/30',
  },
] as const;

export const CATEGORY_META_MAP: Record<PiiCategory, CategoryMeta> = Object.fromEntries(
  PII_CATEGORIES.map((meta) => [meta.id, meta])
) as Record<PiiCategory, CategoryMeta>;

export type CategoryToggleMap = Record<PiiCategory, boolean>;

export const DEFAULT_CATEGORY_TOGGLES: CategoryToggleMap = {
  email: true,
  phone: true,
  ip: true,
  pan: true,
  aadhaar: true,
  creditCard: true,
};

export interface PiiMatch {
  id: string;
  category: PiiCategory;
  start: number;
  end: number;
  raw: string;
  replacement: string;
  canonicalKey: string;
}

export interface DiffSegment {
  type: 'text' | 'pii';
  text: string;
  match?: PiiMatch;
}

export interface AuditSummary {
  totalMatches: number;
  uniqueEntities: number;
  countsByCategory: Record<PiiCategory, number>;
  redactedChars: number;
  lineCount: number;
}

export interface RedactionResult {
  originalText: string;
  sanitizedText: string;
  matches: PiiMatch[];
  originalSegments: DiffSegment[];
  sanitizedSegments: DiffSegment[];
  audit: AuditSummary;
}

// Verhoeff checksum tables for UIDAI Aadhaar validation
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function passesVerhoeff(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let c = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = Number(digits[digits.length - 1 - i]);
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]];
  }
  return c === 0;
}

export function passesLuhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

interface CandidateMatch {
  category: PiiCategory;
  priority: number;
  start: number;
  end: number;
  raw: string;
  canonicalKey: string;
}

const PRIORITY_ORDER: Record<PiiCategory, number> = {
  email: 1,
  creditCard: 2,
  pan: 3,
  aadhaar: 4,
  ip: 5,
  phone: 6,
};

function collectEmailMatches(text: string): CandidateMatch[] {
  const regex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(regex)) {
    const raw = m[0];
    const start = m.index ?? 0;
    results.push({
      category: 'email',
      priority: PRIORITY_ORDER.email,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: raw.toLowerCase(),
    });
  }
  return results;
}

function collectCreditCardMatches(text: string): CandidateMatch[] {
  const regex =
    /(?<![\dA-Za-z_.-])(?:\d{4}[ -]\d{4}[ -]\d{4}[ -]\d{1,7}|\d{4}[ -]\d{6}[ -]\d{5}|\d{13,19})(?![\dA-Za-z_.-])/g;
  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(regex)) {
    const raw = m[0];
    const digits = raw.replace(/\D/g, '');
    if (!passesLuhn(digits)) continue;
    const start = m.index ?? 0;
    results.push({
      category: 'creditCard',
      priority: PRIORITY_ORDER.creditCard,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: digits,
    });
  }
  return results;
}

function collectPanMatches(text: string): CandidateMatch[] {
  const regex = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(regex)) {
    const raw = m[0];
    const start = m.index ?? 0;
    results.push({
      category: 'pan',
      priority: PRIORITY_ORDER.pan,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: raw.toUpperCase(),
    });
  }
  return results;
}

function collectAadhaarMatches(text: string): CandidateMatch[] {
  // Formatted 4-4-4 starting with 2-9 OR unformatted 12 digits starting with 2-9
  const regex = /(?<![\d.-])(?:[2-9]\d{3}[ -]\d{4}[ -]\d{4}|[2-9]\d{11})(?![\d.-])/g;
  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(regex)) {
    const raw = m[0];
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 12) continue;
    // Reject obvious repeated digits like 222222222222
    if (/^(\d)\1{11}$/.test(digits)) continue;
    const isFormatted = /[ -]/.test(raw);
    // Unformatted 12 digits starting with 91 + Indian mobile prefix [6-9] must pass Verhoeff to be Aadhaar
    if (!isFormatted && /^91[6-9]\d{9}$/.test(digits) && !passesVerhoeff(digits)) {
      continue;
    }
    const start = m.index ?? 0;
    results.push({
      category: 'aadhaar',
      priority: PRIORITY_ORDER.aadhaar,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: digits,
    });
  }
  return results;
}

function collectIpMatches(text: string): CandidateMatch[] {
  const ipv4Regex =
    /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?![\d.])/g;
  const ipv6Regex =
    /(?<![\w:])(?:(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(?:[0-9a-fA-F]{1,4}:){1,7}:|(?:[0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|(?:[0-9a-fA-F]{1,4}:){1,5}(?::[0-9a-fA-F]{1,4}){1,2}|(?:[0-9a-fA-F]{1,4}:){1,4}(?::[0-9a-fA-F]{1,4}){1,3}|(?:[0-9a-fA-F]{1,4}:){1,3}(?::[0-9a-fA-F]{1,4}){1,4}|(?:[0-9a-fA-F]{1,4}:){1,2}(?::[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:(?::[0-9a-fA-F]{1,4}){1,6}|:(?::[0-9a-fA-F]{1,4}){1,7})(?![\w:])/g;

  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(ipv4Regex)) {
    const raw = m[0];
    const start = m.index ?? 0;
    results.push({
      category: 'ip',
      priority: PRIORITY_ORDER.ip,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: raw,
    });
  }
  for (const m of text.matchAll(ipv6Regex)) {
    const raw = m[0];
    const start = m.index ?? 0;
    results.push({
      category: 'ip',
      priority: PRIORITY_ORDER.ip,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: raw.toLowerCase(),
    });
  }
  return results;
}

function collectPhoneMatches(text: string): CandidateMatch[] {
  // Covers +country international, US (xxx) xxx-xxxx / xxx-xxx-xxxx, and Indian 10-digit mobile numbers
  const phoneRegex =
    /(?<![\w.-])(?:\+\d{1,3}[-.\s]?(?:\(\d{1,4}\)[-.\s]?)?(?:\d[-.\s]?){6,12}\d|\(\d{3}\)[-.\s]?\d{3}[-.\s]?\d{4}|(?:0|91[-.\s]?)?[6-9]\d{4}[-.\s]?\d{5}|\d{3}[-.\s]\d{3}[-.\s]\d{4})(?![\w.-])/g;
  const results: CandidateMatch[] = [];
  for (const m of text.matchAll(phoneRegex)) {
    const raw = m[0];
    const digits = raw.replace(/\D/g, '');
    const hasPlus = raw.startsWith('+');
    if (hasPlus) {
      if (digits.length < 8 || digits.length > 15) continue;
    } else if (digits.length < 10 || digits.length > 12) {
      continue;
    }
    const start = m.index ?? 0;
    // Canonicalize Indian 10-digit numbers with/without +91 or 0 so +91 9876543210 and 9876543210 match
    let canonical = digits;
    if (digits.length === 12 && digits.startsWith('91')) {
      canonical = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
      canonical = digits.slice(1);
    }
    results.push({
      category: 'phone',
      priority: PRIORITY_ORDER.phone,
      start,
      end: start + raw.length,
      raw,
      canonicalKey: canonical,
    });
  }
  return results;
}

function maskDigitsPreservingSeparators(value: string, visibleTail: number): string {
  const totalDigits = (value.match(/\d/g) ?? []).length;
  const digitsToMask = Math.max(0, totalDigits - visibleTail);
  let maskedSoFar = 0;
  return value.replace(/\d/g, (digit) => {
    if (maskedSoFar < digitsToMask) {
      maskedSoFar += 1;
      return '•';
    }
    return digit;
  });
}

function applyPartialMask(category: PiiCategory, raw: string): string {
  switch (category) {
    case 'email': {
      const atIdx = raw.indexOf('@');
      if (atIdx <= 0) return '•••@•••';
      const local = raw.slice(0, atIdx);
      const domain = raw.slice(atIdx + 1);
      const visibleLocal = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
      const dotIdx = domain.lastIndexOf('.');
      if (dotIdx > 1) {
        const domainHead = domain.slice(0, 1);
        const tld = domain.slice(dotIdx);
        return `${visibleLocal}***@${domainHead}***${tld}`;
      }
      return `${visibleLocal}***@${domain}`;
    }
    case 'phone': {
      const digitsCount = (raw.match(/\d/g) ?? []).length;
      const tail = digitsCount >= 6 ? 4 : 2;
      return maskDigitsPreservingSeparators(raw, tail);
    }
    case 'ip': {
      if (raw.includes(':')) {
        const parts = raw.split(':');
        if (parts.length >= 3) {
          return `${parts.slice(0, 2).join(':')}:••••:••••`;
        }
        return '••••:••••';
      }
      const octets = raw.split('.');
      if (octets.length === 4) {
        return `${octets[0]}.${octets[1]}.•••.•••`;
      }
      return '•••.•••.•••.•••';
    }
    case 'pan': {
      // AAAAA9999A -> AB••••••4F
      if (raw.length === 10) {
        return `${raw.slice(0, 2)}••••••${raw.slice(8)}`;
      }
      return '••••••••••';
    }
    case 'aadhaar': {
      // UIDAI masked Aadhaar convention: mask first 8 digits, preserve separators & last 4
      return maskDigitsPreservingSeparators(raw, 4);
    }
    case 'creditCard': {
      return maskDigitsPreservingSeparators(raw, 4);
    }
  }
}

export function analyzeAndRedact(
  text: string,
  mode: RedactionMode,
  enabledCategories: CategoryToggleMap
): RedactionResult {
  const countsByCategory: Record<PiiCategory, number> = {
    email: 0,
    phone: 0,
    ip: 0,
    pan: 0,
    aadhaar: 0,
    creditCard: 0,
  };

  if (!text) {
    return {
      originalText: '',
      sanitizedText: '',
      matches: [],
      originalSegments: [],
      sanitizedSegments: [],
      audit: {
        totalMatches: 0,
        uniqueEntities: 0,
        countsByCategory,
        redactedChars: 0,
        lineCount: 0,
      },
    };
  }

  const candidates: CandidateMatch[] = [];
  if (enabledCategories.email) candidates.push(...collectEmailMatches(text));
  if (enabledCategories.creditCard) candidates.push(...collectCreditCardMatches(text));
  if (enabledCategories.pan) candidates.push(...collectPanMatches(text));
  if (enabledCategories.aadhaar) candidates.push(...collectAadhaarMatches(text));
  if (enabledCategories.ip) candidates.push(...collectIpMatches(text));
  if (enabledCategories.phone) candidates.push(...collectPhoneMatches(text));

  // Sort by start offset ascending, then higher priority (lower number), then longer span
  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return b.end - b.start - (a.end - a.start);
  });

  // Resolve overlaps greedily
  const accepted: CandidateMatch[] = [];
  let cursorEnd = 0;
  for (const candidate of candidates) {
    if (candidate.start < cursorEnd) continue;
    accepted.push(candidate);
    cursorEnd = candidate.end;
  }

  // Track deterministic pseudonym mappings per category
  const pseudonymMap = new Map<string, string>();
  const categoryCounter: Record<PiiCategory, number> = {
    email: 0,
    phone: 0,
    ip: 0,
    pan: 0,
    aadhaar: 0,
    creditCard: 0,
  };
  const uniqueKeys = new Set<string>();

  const matches: PiiMatch[] = accepted.map((cand, index) => {
    const meta = CATEGORY_META_MAP[cand.category];
    const mapKey = `${cand.category}:${cand.canonicalKey}`;
    uniqueKeys.add(mapKey);
    countsByCategory[cand.category] += 1;

    let replacement: string;
    if (mode === 'full') {
      replacement = `[REDACTED:${meta.tokenPrefix}]`;
    } else if (mode === 'partial') {
      replacement = applyPartialMask(cand.category, cand.raw);
    } else {
      let pseudo = pseudonymMap.get(mapKey);
      if (!pseudo) {
        categoryCounter[cand.category] += 1;
        const seq = String(categoryCounter[cand.category]).padStart(2, '0');
        pseudo = `[${meta.tokenPrefix}_${seq}]`;
        pseudonymMap.set(mapKey, pseudo);
      }
      replacement = pseudo;
    }

    return {
      id: `pii-${index}-${cand.start}`,
      category: cand.category,
      start: cand.start,
      end: cand.end,
      raw: cand.raw,
      replacement,
      canonicalKey: cand.canonicalKey,
    };
  });

  const originalSegments: DiffSegment[] = [];
  const sanitizedSegments: DiffSegment[] = [];
  let sanitizedText = '';
  let lastIndex = 0;
  let redactedChars = 0;

  for (const match of matches) {
    if (match.start > lastIndex) {
      const plain = text.slice(lastIndex, match.start);
      originalSegments.push({ type: 'text', text: plain });
      sanitizedSegments.push({ type: 'text', text: plain });
      sanitizedText += plain;
    }
    originalSegments.push({ type: 'pii', text: match.raw, match });
    sanitizedSegments.push({ type: 'pii', text: match.replacement, match });
    sanitizedText += match.replacement;
    redactedChars += match.raw.length;
    lastIndex = match.end;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex);
    originalSegments.push({ type: 'text', text: tail });
    sanitizedSegments.push({ type: 'text', text: tail });
    sanitizedText += tail;
  }

  const lineCount = text.split(/\r\n|\r|\n/).length;

  return {
    originalText: text,
    sanitizedText,
    matches,
    originalSegments,
    sanitizedSegments,
    audit: {
      totalMatches: matches.length,
      uniqueEntities: uniqueKeys.size,
      countsByCategory,
      redactedChars,
      lineCount,
    },
  };
}

export const SAMPLE_NOISY_DATA = `# Customer Support & KYC Audit Export (2026-11-27)
# Contains mixed logs and CSV records with repeated identifiers

ticket_id,customer_name,email,phone,pan,aadhaar,card_number,source_ip,notes
TKT-9041,Aarav Mehta,aarav.mehta@finvault.in,+91 98765 43210,ABCDE1234F,4512 8934 7621,4532-0151-1283-0366,192.168.14.88,"KYC retry approved from Mumbai gateway"
TKT-9042,Priya Nair,priya.nair@cloudops.co,+1 (415) 555-0198,BGLPS4821K,5432-8910-4321,5425 2334 3010 9903,10.24.198.12,"Escalated billing dispute; card re-verified"
TKT-9043,Aarav Mehta,aarav.mehta@finvault.in,9876543210,ABCDE1234F,4512 8934 7621,4532-0151-1283-0366,2001:0db8:85a3:0000:0000:8a2e:0370:7334,"Duplicate webhook replay from same user"
TKT-9044,Rohan Kapoor,rohan.kapoor+alerts@paybridge.org,+91-9988776655,MUMPK7742R,7890 1234 5674,378282246310005,172.16.40.205,"Manual audit log: secondary contact aarav.mehta@finvault.in"

[2026-11-27T09:14:22Z] WARN auth-proxy: Failed OTP for +91 98765 43210 from IP 192.168.14.88 (email=aarav.mehta@finvault.in)
[2026-11-27T09:18:05Z] INFO settlement: Dispatched refund to card 5425 2334 3010 9903 linked to PAN BGLPS4821K`;
