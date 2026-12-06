import { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { Lock, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import { checkIsAdmin, ensureUserProfile } from '../services/inquiryService';
import { checkTextSafety } from '../utils/moderation';

export type AuthModalTab = 'login' | 'signup' | 'admin';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthModalTab;
  onClose: () => void;
  onSuccess?: () => void;
}

function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case 'auth/popup-closed-by-user':
      return '로그인 창이 닫혔습니다. 다시 시도해 주세요.';
    case 'auth/popup-blocked':
      return '브라우저에서 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.';
    case 'auth/email-already-in-use':
      return '이미 가입된 이메일 주소입니다. 로그인 탭에서 로그인해 주세요.';
    case 'auth/invalid-email':
      return '올바른 이메일 주소를 입력해 주세요.';
    case 'auth/weak-password':
      return '비밀번호는 영문·숫자 포함 6자 이상으로 입력해 주세요.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return '이메일 또는 비밀번호가 올바르지 않습니다.';
    case 'auth/operation-not-allowed':
      return '현재 이메일/비밀번호 로그인이 Firebase 콘솔에서 활성화되지 않았습니다. Google 간편 로그인을 이용해 주세요.';
    case 'auth/too-many-requests':
      return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
    default:
      return '인증 처리 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

export function AuthModal({
  isOpen,
  initialTab = 'login',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<AuthModalTab>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setErrorMsg('');
    setInfoMsg('');
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleAuth = async (requireAdmin = false) => {
    setSubmitting(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (requireAdmin) {
        const adminOk = await checkIsAdmin(cred.user);
        if (!adminOk) {
          await signOut(auth);
          setErrorMsg('관리자 권한이 없는 계정입니다. 등록된 관리자 계정으로 로그인해 주세요.');
          setSubmitting(false);
          return;
        }
      }
      await ensureUserProfile(cred.user);
      onSuccess?.();
      onClose();
    } catch (error) {
      const code = (error as { code?: string })?.code;
      setErrorMsg(mapFirebaseAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('이메일과 비밀번호를 입력해 주세요.');
      return;
    }

    if (tab === 'signup') {
      const safety = checkTextSafety(displayName, '이름(닉네임)');
      if (!safety.allowed) {
        setErrorMsg(safety.reason || '올바른 이름을 입력해 주세요.');
        return;
      }
      if (displayName.trim().length > 40) {
        setErrorMsg('이름은 40자 이하로 입력해 주세요.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (tab === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 40) });
        await sendEmailVerification(cred.user);
        setInfoMsg(
          '가입이 완료되었습니다. 입력하신 이메일함으로 발송된 인증 링크를 클릭하신 후 로그인해 주세요.'
        );
        setPassword('');
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (tab === 'admin') {
          if (!cred.user.emailVerified) {
            setErrorMsg('관리자 계정은 이메일 인증이 완료되어야 합니다.');
            await signOut(auth);
            setSubmitting(false);
            return;
          }
          const adminOk = await checkIsAdmin(cred.user);
          if (!adminOk) {
            await signOut(auth);
            setErrorMsg('관리자 권한이 없는 계정입니다.');
            setSubmitting(false);
            return;
          }
        }
        if (cred.user.emailVerified) {
          await ensureUserProfile(cred.user);
        }
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      const code = (error as { code?: string })?.code;
      setErrorMsg(mapFirebaseAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#1B100B]/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#2C1A12] text-[#FAF6F0]">
          <h3
            id="auth-modal-title"
            className="font-[family-name:var(--font-display)] text-lg font-semibold"
          >
            {tab === 'signup'
              ? '파베도씨 회원가입'
              : tab === 'admin'
              ? '관리자 로그인'
              : '회원 로그인'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 border-b border-[#2C1A12]/10 bg-[#F3ECE2] text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`py-3 text-center transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            회원 로그인
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`py-3 text-center transition-colors cursor-pointer ${
              tab === 'signup'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            회원가입
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`py-3 text-center transition-colors cursor-pointer ${
              tab === 'admin'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            관리자
          </button>
        </div>

        <div className="p-6 space-y-5">
          {tab === 'admin' && (
            <div className="border border-[#C5A059]/45 bg-[#FFFFFF] px-4 py-3 rounded-sm text-xs leading-relaxed text-[#4A3429]">
              <p className="font-semibold text-[#2C1A12] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#87662A]" />
                <span>관리자 전용 인증</span>
              </p>
              <p className="mt-1 text-[#5C4438]">
                등록된 관리자 계정(<span className="font-medium text-[#2C1A12]">{ADMIN_EMAIL}</span>)으로 로그인하면 모든 비밀글 열람, 고객 답변 작성 및 게시글 관리가 가능합니다.
              </p>
            </div>
          )}

          {/* Primary Google OAuth Button */}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleGoogleAuth(tab === 'admin')}
            className="w-full min-h-[44px] flex items-center justify-center gap-2.5 bg-[#FFFFFF] border border-[#2C1A12]/20 hover:border-[#C5A059] px-4 py-2.5 text-sm font-medium text-[#2C1A12] rounded-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>
              {tab === 'admin'
                ? 'Google 관리자 계정으로 로그인'
                : tab === 'signup'
                ? 'Google 계정으로 1초 간편 가입'
                : 'Google 계정으로 로그인'}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <span className="h-[1px] w-full bg-[#2C1A12]/12" />
            <span className="bg-[#FAF6F0] px-3 text-[11px] text-[#5C4438] whitespace-nowrap">
              또는 이메일로 계속
            </span>
            <span className="h-[1px] w-full bg-[#2C1A12]/12" />
          </div>

          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3.5">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                  이름 또는 닉네임
                </label>
                <div className="relative">
                  <UserPlus className="h-4 w-4 text-[#87662A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm pl-9 pr-3 text-sm text-[#2C1A12]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#87662A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm pl-9 pr-3 text-sm text-[#2C1A12]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                비밀번호
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#87662A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상 입력"
                  className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm pl-9 pr-3 text-sm text-[#2C1A12]"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs leading-relaxed text-[#9A2E2E] bg-[#FDF2F2] border border-[#9A2E2E]/25 px-3 py-2 rounded-sm">
                {errorMsg}
              </p>
            )}

            {infoMsg && (
              <p className="text-xs leading-relaxed text-[#2C4A2E] bg-[#F2F8F2] border border-[#2C4A2E]/25 px-3 py-2 rounded-sm">
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] text-sm font-medium rounded-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? '처리 중...'
                : tab === 'signup'
                ? '회원가입 및 인증 메일 받기'
                : tab === 'admin'
                ? '관리자 이메일 로그인'
                : '이메일로 로그인'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
