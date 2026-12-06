export interface ModerationResult {
  allowed: boolean;
  reason?: string;
}

export interface HumanChallenge {
  question: string;
  expectedAnswer: string;
}

const BANNED_KOREAN_TERMS = [
  '씨발',
  '시발',
  'ㅅㅂ',
  'ㅂㅅ',
  '병신',
  '개새끼',
  '새끼',
  '존나',
  'ㅈㄴ',
  '좆',
  '지랄',
  '미친놈',
  '미친년',
  '창녀',
  '성매매',
  '성인용품',
  '야동',
  '자위',
  '보지',
  '자지',
  '섹스',
  '폰섹',
  '조건만남',
  '출장안마',
  '오피녀',
  '바카라',
  '카지노',
  '토토사이트',
  '사설토토',
  '음란',
  '변태',
  '강간',
  '성폭행',
  '룸싸롱',
  '유흥업소',
];

const BANNED_ENGLISH_REGEX =
  /\b(fuck|shit|bitch|asshole|dick|cock|pussy|porn|xxx|sex|nude|escort|casino|baccarat|viagra|cialis|telegram)\b/i;

const EXTERNAL_URL_REGEX = /(https?:\/\/|www\.|bit\.ly\/|t\.me\/)/i;

function normalizeForModeration(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\s\-_.*~!@#$%^&()+=,?/\\|'"`:;[\]{}]/g, '');
}

export function checkTextSafety(text: string, fieldLabel = '내용'): ModerationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { allowed: false, reason: `${fieldLabel}을(를) 입력해 주세요.` };
  }

  if (EXTERNAL_URL_REGEX.test(trimmed)) {
    return {
      allowed: false,
      reason: '스팸 및 유해 사이트 유입 방지를 위해 외부 URL 링크는 등록할 수 없습니다.',
    };
  }

  if (BANNED_ENGLISH_REGEX.test(trimmed)) {
    return {
      allowed: false,
      reason: `${fieldLabel}에 부적절한 표현 또는 광고성 단어가 포함되어 등록할 수 없습니다.`,
    };
  }

  const normalized = normalizeForModeration(trimmed);
  for (const term of BANNED_KOREAN_TERMS) {
    if (trimmed.toLowerCase().includes(term) || normalized.includes(term)) {
      return {
        allowed: false,
        reason: `${fieldLabel}에 욕설·음란·사행성 관련 부적절한 표현이 포함되어 등록할 수 없습니다.`,
      };
    }
  }

  // Detect excessive repeated-character spam (e.g. "ㅋㅋㅋㅋㅋㅋㅋ..." > 12 chars or "aaaaaa...")
  if (/(.)\1{11,}/.test(trimmed)) {
    return {
      allowed: false,
      reason: '동일 문자의 과도한 반복 입력은 제한됩니다.',
    };
  }

  return { allowed: true };
}

export function generateSafeId(prefix = 'inq'): string {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${Date.now()}_${hex}`;
}

export function generateGuestSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateRandomHex64(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashGuestAccessKey(salt: string, password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createHumanChallenge(): HumanChallenge {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  return {
    question: `${a} + ${b} = ?`,
    expectedAnswer: String(a + b),
  };
}

const GUEST_COOLDOWN_KEY = 'pavedossi_guest_last_post_at';
const GUEST_COOLDOWN_MS = 15000;

export function getGuestCooldownRemainingMs(): number {
  try {
    const raw = window.localStorage.getItem(GUEST_COOLDOWN_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    return elapsed < GUEST_COOLDOWN_MS ? GUEST_COOLDOWN_MS - elapsed : 0;
  } catch {
    return 0;
  }
}

export function recordGuestPostTimestamp(): void {
  try {
    window.localStorage.setItem(GUEST_COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }
}
