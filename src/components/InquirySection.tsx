import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, sendEmailVerification, signOut, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useSite } from '../contexts/SiteContext';
import { auth } from '../lib/firebase';
import {
  checkIsAdmin,
  createInquiry,
  deleteInquiryPost,
  ensureUserProfile,
  fetchAuthorizedPrivateData,
  fetchInquiries,
  INQUIRY_CATEGORIES,
  submitAdminReply,
  unlockGuestPrivateData,
  updateGuestPrivateContent,
  updateMemberInquiry,
  type InquiryCategory,
  type InquiryPost,
} from '../services/inquiryService';
import {
  checkTextSafety,
  createHumanChallenge,
  getGuestCooldownRemainingMs,
  recordGuestPostTimestamp,
  type HumanChallenge,
} from '../utils/moderation';
import { AuthModal, type AuthModalTab } from './AuthModal';

function formatBoardDate(ts: InquiryPost['createdAt']): string {
  if (!ts) return '방금 전';
  const date = ts.toDate();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function InquirySection() {
  const { openAdminPanel } = useSite();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryPost[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState<'전체' | InquiryCategory>('전체');
  const [searchTerm, setSearchTerm] = useState('');

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('login');
  const [verificationFeedback, setVerificationFeedback] = useState('');

  // Write modal state
  const [writeOpen, setWriteOpen] = useState(false);
  const [writeCategory, setWriteCategory] = useState<InquiryCategory>('상품 문의');
  const [writeAuthorName, setWriteAuthorName] = useState('');
  const [writeTitle, setWriteTitle] = useState('');
  const [writeContent, setWriteContent] = useState('');
  const [writeSecret, setWriteSecret] = useState(false);
  const [writeGuestPassword, setWriteGuestPassword] = useState('');
  const [challenge, setChallenge] = useState<HumanChallenge>(() => createHumanChallenge());
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [writeError, setWriteError] = useState('');
  const [writeSubmitting, setWriteSubmitting] = useState(false);
  const [boardNotice, setBoardNotice] = useState('');

  // Detail modal state
  const [activePost, setActivePost] = useState<InquiryPost | null>(null);
  const [unlockedContent, setUnlockedContent] = useState('');
  const [unlockedReply, setUnlockedReply] = useState('');
  const [unlockedReplyAuthor, setUnlockedReplyAuthor] = useState('');
  const [unlockedAccessKey, setUnlockedAccessKey] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');

  // Edit & Admin reply states inside detail modal
  const [editingPost, setEditingPost] = useState(false);
  const [editCategory, setEditCategory] = useState<InquiryCategory>('상품 문의');
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editSecret, setEditSecret] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const [adminReplyText, setAdminReplyText] = useState('');
  const [adminReplySaving, setAdminReplySaving] = useState(false);
  const [adminReplyNotice, setAdminReplyNotice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadBoard = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const items = await fetchInquiries(50);
      setInquiries(items);
    } catch {
      setListError('문의 목록을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const adminStatus = await checkIsAdmin(currentUser);
        setIsAdmin(adminStatus);
        void ensureUserProfile(currentUser).catch(() => {
          // Non-fatal profile sync ignore
        });
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (selectedCategory !== '전체' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [inquiries, selectedCategory, searchTerm]);

  const stats = useMemo(() => {
    const answered = inquiries.filter((i) => i.status === 'answered').length;
    return {
      total: inquiries.length,
      answered,
      pending: inquiries.length - answered,
    };
  }, [inquiries]);

  const openAuthModal = (tab: AuthModalTab) => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleOpenWriteModal = () => {
    setWriteError('');
    setWriteTitle('');
    setWriteContent('');
    setWriteGuestPassword('');
    setWriteSecret(false);
    setChallenge(createHumanChallenge());
    setChallengeAnswer('');
    setWriteAuthorName(
      user?.emailVerified
        ? user.displayName || user.email?.split('@')[0] || '회원'
        : ''
    );
    setWriteOpen(true);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setWriteError('');

    const isVerifiedMember = Boolean(user && user.emailVerified);

    if (user && !user.emailVerified) {
      setWriteError(
        '현재 이메일 인증 대기 중인 계정으로 로그인되어 있습니다. 이메일 인증을 완료하거나 로그아웃 후 비회원 글쓰기를 이용해 주세요.'
      );
      return;
    }

    if (!isVerifiedMember) {
      const remainingMs = getGuestCooldownRemainingMs();
      if (remainingMs > 0) {
        const secs = Math.ceil(remainingMs / 1000);
        setWriteError(`도배 방지를 위해 ${secs}초 후에 다시 등록해 주세요.`);
        return;
      }
      if (challengeAnswer.trim() !== challenge.expectedAnswer) {
        setWriteError('스팸 방지 확인 숫자가 올바르지 않습니다. 다시 확인해 주세요.');
        setChallenge(createHumanChallenge());
        setChallengeAnswer('');
        return;
      }
      if (writeGuestPassword.trim().length < 4 || writeGuestPassword.trim().length > 20) {
        setWriteError('비회원 게시글 비밀번호는 4자 이상 20자 이하로 설정해 주세요.');
        return;
      }
    }

    const effectiveAuthor = isVerifiedMember
      ? (writeAuthorName.trim() || user?.displayName || user?.email?.split('@')[0] || '회원').slice(0, 40)
      : writeAuthorName.trim();

    const authorCheck = checkTextSafety(effectiveAuthor, '작성자명');
    if (!authorCheck.allowed) {
      setWriteError(authorCheck.reason || '작성자명을 확인해 주세요.');
      return;
    }

    if (writeTitle.trim().length < 2 || writeTitle.trim().length > 120) {
      setWriteError('제목은 2자 이상 120자 이하로 입력해 주세요.');
      return;
    }
    const titleCheck = checkTextSafety(writeTitle, '제목');
    if (!titleCheck.allowed) {
      setWriteError(titleCheck.reason || '제목을 확인해 주세요.');
      return;
    }

    if (writeContent.trim().length < 2 || writeContent.trim().length > 2000) {
      setWriteError('문의 내용은 2자 이상 2,000자 이하로 입력해 주세요.');
      return;
    }
    const contentCheck = checkTextSafety(writeContent, '문의 내용');
    if (!contentCheck.allowed) {
      setWriteError(contentCheck.reason || '문의 내용을 확인해 주세요.');
      return;
    }

    setWriteSubmitting(true);
    try {
      await createInquiry({
        category: writeCategory,
        title: writeTitle,
        authorName: effectiveAuthor,
        content: writeContent,
        isSecret: writeSecret,
        authorType: isVerifiedMember ? 'member' : 'guest',
        authorUid: isVerifiedMember && user ? user.uid : '',
        guestPassword: isVerifiedMember ? undefined : writeGuestPassword,
      });

      if (!isVerifiedMember) {
        recordGuestPostTimestamp();
      }
      setWriteOpen(false);
      setBoardNotice(
        writeSecret
          ? '비밀 문의글이 등록되었습니다. 작성자와 관리자만 내용을 열람할 수 있습니다.'
          : '문의글이 정상 등록되었습니다. 확인 후 빠르게 답변드리겠습니다.'
      );
      await loadBoard();
    } catch {
      setWriteError(
        '문의 등록 중 오류가 발생했습니다. 부적절한 단어 또는 외부 URL 링크 포함 여부를 확인해 주세요.'
      );
    } finally {
      setWriteSubmitting(false);
    }
  };

  const handleSelectPost = async (post: InquiryPost) => {
    setActivePost(post);
    setEditingPost(false);
    setEditError('');
    setConfirmDelete(false);
    setAdminReplyNotice('');
    setUnlockError('');
    setUnlockPassword('');
    setUnlockedAccessKey('');

    const isMemberOwner = Boolean(
      user?.emailVerified && post.authorType === 'member' && post.authorUid === user.uid
    );

    if (!post.isSecret) {
      setUnlockedContent(post.content);
      setUnlockedReply(post.replyContent);
      setUnlockedReplyAuthor(post.replyAuthorName);
      setAdminReplyText(post.replyContent);
      setIsUnlocked(true);
      return;
    }

    if (isAdmin || isMemberOwner) {
      setIsUnlocked(false);
      setUnlockLoading(true);
      try {
        const priv = await fetchAuthorizedPrivateData(post.id, user?.uid || '', isAdmin);
        if (priv) {
          setUnlockedContent(priv.content);
          setUnlockedReply(priv.replyContent);
          setUnlockedReplyAuthor(priv.replyAuthorName);
          setUnlockedAccessKey(priv.accessKey);
          setAdminReplyText(priv.replyContent);
          setIsUnlocked(true);
        } else {
          setUnlockError('비공개 본문 데이터를 찾지 못했습니다.');
        }
      } catch {
        setUnlockError('비밀글 열람 권한 확인 중 오류가 발생했습니다.');
      } finally {
        setUnlockLoading(false);
      }
    } else {
      setIsUnlocked(false);
      setUnlockedContent('');
      setUnlockedReply('');
      setUnlockedReplyAuthor('');
      setAdminReplyText('');
    }
  };

  const handleUnlockGuestPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !unlockPassword.trim()) {
      setUnlockError('게시글 비밀번호를 입력해 주세요.');
      return;
    }

    setUnlockLoading(true);
    setUnlockError('');
    try {
      const priv = await unlockGuestPrivateData(
        activePost.id,
        activePost.guestSalt,
        unlockPassword
      );
      if (!priv) {
        setUnlockError('비밀번호가 일치하지 않습니다.');
        setUnlockLoading(false);
        return;
      }
      setUnlockedContent(priv.content);
      setUnlockedReply(priv.replyContent);
      setUnlockedReplyAuthor(priv.replyAuthorName);
      setUnlockedAccessKey(priv.accessKey);
      setIsUnlocked(true);
    } catch {
      setUnlockError('비밀번호 확인 중 오류가 발생했습니다.');
    } finally {
      setUnlockLoading(false);
    }
  };

  const startEditingPost = () => {
    if (!activePost) return;
    setEditCategory(activePost.category);
    setEditTitle(activePost.title);
    setEditContent(unlockedContent);
    setEditSecret(activePost.isSecret);
    setEditError('');
    setEditingPost(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost) return;
    setEditError('');

    const contentCheck = checkTextSafety(editContent, '문의 내용');
    if (!contentCheck.allowed) {
      setEditError(contentCheck.reason || '문의 내용을 확인해 주세요.');
      return;
    }

    setEditSaving(true);
    try {
      const isMemberOwner = Boolean(
        user?.emailVerified &&
          activePost.authorType === 'member' &&
          activePost.authorUid === user.uid
      );

      if (isMemberOwner && user) {
        const titleCheck = checkTextSafety(editTitle, '제목');
        if (!titleCheck.allowed) {
          setEditError(titleCheck.reason || '제목을 확인해 주세요.');
          setEditSaving(false);
          return;
        }
        await updateMemberInquiry({
          inquiryId: activePost.id,
          currentUid: user.uid,
          category: editCategory,
          title: editTitle,
          content: editContent,
          isSecret: editSecret,
        });
        setActivePost({
          ...activePost,
          category: editCategory,
          title: editTitle.trim(),
          isSecret: editSecret,
          content: editSecret ? '' : editContent.trim(),
        });
        setUnlockedContent(editContent.trim());
      } else if (activePost.authorType === 'guest' && unlockedAccessKey) {
        await updateGuestPrivateContent({
          inquiryId: activePost.id,
          accessKey: unlockedAccessKey,
          content: editContent,
        });
        setUnlockedContent(editContent.trim());
      }

      setEditingPost(false);
      await loadBoard();
    } catch {
      setEditError('수정 저장 중 오류가 발생했습니다.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleSubmitAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !isAdmin) return;
    if (adminReplyText.trim().length < 2) {
      setAdminReplyNotice('답변 내용을 2자 이상 입력해 주세요.');
      return;
    }

    setAdminReplySaving(true);
    setAdminReplyNotice('');
    try {
      await submitAdminReply({
        inquiryId: activePost.id,
        isSecret: activePost.isSecret,
        replyContent: adminReplyText,
        replyAuthorName: '파베도씨 관리자',
      });
      setUnlockedReply(adminReplyText.trim());
      setUnlockedReplyAuthor('파베도씨 관리자');
      setActivePost({
        ...activePost,
        status: 'answered',
        replyContent: activePost.isSecret ? '' : adminReplyText.trim(),
        replyAuthorName: '파베도씨 관리자',
      });
      setAdminReplyNotice('관리자 답변이 등록되었습니다.');
      await loadBoard();
    } catch {
      setAdminReplyNotice('답변 저장 중 오류가 발생했습니다.');
    } finally {
      setAdminReplySaving(false);
    }
  };

  const handleDeletePost = async () => {
    if (!activePost) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);
    try {
      await deleteInquiryPost(activePost.id, user?.uid || '', isAdmin);
      setActivePost(null);
      setBoardNotice('선택하신 문의글이 삭제되었습니다.');
      await loadBoard();
    } catch {
      setAdminReplyNotice('게시글 삭제 중 오류가 발생했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setVerificationFeedback('인증 메일을 다시 발송했습니다. 메일함을 확인해 주세요.');
    } catch {
      setVerificationFeedback('잠시 후 다시 시도해 주세요.');
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    try {
      await user.reload();
      if (auth.currentUser?.emailVerified) {
        const refreshed = auth.currentUser;
        setUser(refreshed);
        const adminStatus = await checkIsAdmin(refreshed);
        setIsAdmin(adminStatus);
        await ensureUserProfile(refreshed);
        setVerificationFeedback('');
      } else {
        setVerificationFeedback('아직 이메일 인증이 확인되지 않았습니다. 메일 내 링크를 클릭해 주세요.');
      }
    } catch {
      setVerificationFeedback('인증 상태 확인 중 오류가 발생했습니다.');
    }
  };

  const isMemberOwnerOfActive = Boolean(
    activePost &&
      user?.emailVerified &&
      activePost.authorType === 'member' &&
      activePost.authorUid === user.uid
  );

  const canEditActivePost =
    activePost?.status !== 'answered' &&
    (isMemberOwnerOfActive ||
      (activePost?.authorType === 'guest' && activePost.isSecret && Boolean(unlockedAccessKey)));

  return (
    <section
      id="inquiry"
      className="bg-[#F3ECE2] py-16 sm:py-20 lg:py-24 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Account Status Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2C1A12]/12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#87662A]">
              CUSTOMER INQUIRY BOARD
            </p>
            <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold leading-snug text-[#2C1A12]">
              고객 문의 게시판
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5C4438]">
              제품, 기업 답례품, 냉동·냉장 보관 및 배송에 관한 궁금한 점을 남겨주세요.
              회원가입은 물론 비회원도 별도 비밀번호를 설정하여 안전하게 문의하실 수 있습니다.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#5C4438] tabular-nums">
              <span>전체 문의 {stats.total}건</span>
              <span aria-hidden="true">·</span>
              <span>답변 대기 {stats.pending}건</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#2C1A12]">답변 완료 {stats.answered}건</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {authReady && user ? (
              <>
                <div className="inline-flex min-h-[42px] items-center gap-2 bg-[#FFFFFF] border border-[#2C1A12]/15 px-3.5 py-2 text-xs text-[#2C1A12] rounded-sm">
                  {isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-[#87662A]" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-[#87662A]" />
                  )}
                  <span className="font-medium">
                    {isAdmin
                      ? '관리자 로그인 중'
                      : `${user.displayName || user.email?.split('@')[0] || '회원'}님`}
                  </span>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openAdminPanel('hero')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#C5A059]/60 bg-[#FFFFFF] hover:border-[#C5A059] px-3.5 py-2 text-xs font-semibold text-[#2C1A12] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#87662A]" />
                    <span>미디어·가격 관리</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#2C1A12]/20 bg-[#FAF6F0] hover:bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#4A3429] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#2C1A12]/25 bg-[#FFFFFF] hover:border-[#C5A059] px-3.5 py-2 text-xs font-medium text-[#2C1A12] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#87662A]" />
                  <span>회원 로그인·가입</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('admin')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#C5A059]/45 bg-[#FAF6F0] hover:bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#5C4438] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#87662A]" />
                  <span>관리자 로그인</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleOpenWriteModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 bg-[#2C1A12] hover:bg-[#3E261B] px-4 py-2 text-xs font-semibold text-[#FAF6F0] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#C5A059]" />
              <span>문의글 작성</span>
            </button>
          </div>
        </div>

        {/* Unverified Email Notice */}
        {authReady && user && !user.emailVerified && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] border border-[#C5A059]/60 px-4 py-3.5 rounded-sm text-xs text-[#2C1A12]">
            <div>
              <p className="font-semibold">이메일 인증을 완료해 주세요 ({user.email})</p>
              <p className="mt-0.5 text-[#5C4438]">
                회원 문의 작성은 이메일 인증 완료 후 이용 가능합니다. 메일함에서 인증 링크를 눌러주세요.
              </p>
              {verificationFeedback && (
                <p className="mt-1 font-medium text-[#87662A]">{verificationFeedback}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleResendVerification()}
                className="min-h-[36px] border border-[#2C1A12]/20 px-3 py-1.5 font-medium rounded-sm hover:bg-[#FAF6F0] cursor-pointer"
              >
                인증메일 재발송
              </button>
              <button
                type="button"
                onClick={() => void handleRefreshVerification()}
                className="min-h-[36px] bg-[#2C1A12] text-[#FAF6F0] px-3 py-1.5 font-medium rounded-sm hover:bg-[#3E261B] cursor-pointer"
              >
                인증 완료 확인
              </button>
            </div>
          </div>
        )}

        {boardNotice && (
          <div className="mt-5 flex items-center justify-between gap-3 bg-[#FFFFFF] border border-[#C5A059]/50 px-4 py-3 rounded-sm text-xs text-[#2C1A12]">
            <span>{boardNotice}</span>
            <button
              type="button"
              onClick={() => setBoardNotice('')}
              aria-label="알림 닫기"
              className="text-[#5C4438] hover:text-[#2C1A12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="mt-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['전체', ...INQUIRY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                    : 'bg-[#FFFFFF] text-[#4A3429] border-[#2C1A12]/15 hover:border-[#C5A059]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="h-3.5 w-3.5 text-[#87662A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="제목, 작성자 검색"
                aria-label="문의글 검색"
                className="w-full min-h-[38px] bg-[#FFFFFF] border border-[#2C1A12]/15 focus:border-[#C5A059] focus:outline-none rounded-sm pl-8 pr-3 text-xs text-[#2C1A12]"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadBoard()}
              aria-label="목록 새로고침"
              className="inline-flex h-[38px] w-[38px] items-center justify-center bg-[#FFFFFF] border border-[#2C1A12]/15 hover:border-[#C5A059] text-[#4A3429] rounded-sm cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Board List Table */}
        <div className="mt-5 bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm overflow-hidden">
          {listError ? (
            <div className="p-8 text-center text-sm text-[#9A2E2E]">{listError}</div>
          ) : loadingList ? (
            <div className="p-10 text-center text-sm text-[#5C4438]">
              문의 내역을 불러오고 있습니다...
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="p-12 text-center">
              <MessageSquare className="h-7 w-7 text-[#C5A059] mx-auto" />
              <p className="mt-3 text-sm font-medium text-[#2C1A12]">
                등록된 문의글이 아직 없습니다.
              </p>
              <p className="mt-1 text-xs text-[#5C4438]">
                제품, 선물 세트, 대량 주문 등 궁금한 내용을 편하게 남겨주세요.
              </p>
              <button
                type="button"
                onClick={handleOpenWriteModal}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 bg-[#2C1A12] px-4 py-2 text-xs font-medium text-[#FAF6F0] rounded-sm hover:bg-[#3E261B] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>첫 문의 작성하기</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#2C1A12]/10">
              {filteredInquiries.map((post) => {
                const isAnswered = post.status === 'answered';
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => void handleSelectPost(post)}
                    className="w-full text-left px-4 sm:px-6 py-4 hover:bg-[#FAF6F0]/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C4438]">
                        <span
                          className={`font-semibold ${
                            isAnswered ? 'text-[#2E5A36]' : 'text-[#87662A]'
                          }`}
                        >
                          {isAnswered ? '답변 완료' : '답변 대기'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.category}</span>
                        {post.isSecret && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#4A3429]">
                              <Lock className="h-3 w-3 text-[#87662A]" />
                              비밀글
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-sm sm:text-[15px] font-medium text-[#2C1A12] truncate">
                        {post.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs text-[#5C4438] shrink-0 tabular-nums">
                      <span>{post.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.authorType === 'member' ? '회원' : '비회원'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBoardDate(post.createdAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Write Inquiry Modal */}
      {writeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="write-inquiry-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#1B100B]/70 backdrop-blur-sm"
            onClick={() => setWriteOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#2C1A12] text-[#FAF6F0] sticky top-0 z-10">
              <h3
                id="write-inquiry-title"
                className="font-[family-name:var(--font-display)] text-lg font-semibold"
              >
                문의글 작성
              </h3>
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                aria-label="창 닫기"
                className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmitInquiry(e)} className="p-6 space-y-4">
              {/* Author Mode Indicator */}
              {user && user.emailVerified ? (
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 px-4 py-3 rounded-sm text-xs text-[#2C1A12] flex items-center justify-between">
                  <span>
                    <strong className="font-semibold">회원 작성 모드</strong> · 본인 글 수정 및 삭제가 가능합니다.
                  </span>
                  <span className="text-[#87662A] font-medium">{user.email}</span>
                </div>
              ) : (
                <div className="bg-[#FFFFFF] border border-[#C5A059]/45 px-4 py-3 rounded-sm text-xs text-[#4A3429] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>
                    <strong className="text-[#2C1A12]">비회원 작성 모드</strong> · 별도 비밀번호 설정으로 회원가입 없이 작성 가능합니다.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setWriteOpen(false);
                      openAuthModal('login');
                    }}
                    className="text-[#87662A] font-semibold underline underline-offset-2 text-left shrink-0 cursor-pointer"
                  >
                    회원으로 로그인하기
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                    문의 유형
                  </label>
                  <select
                    value={writeCategory}
                    onChange={(e) => setWriteCategory(e.target.value as InquiryCategory)}
                    className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm px-3 text-sm text-[#2C1A12]"
                  >
                    {INQUIRY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                    작성자명
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={writeAuthorName}
                    onChange={(e) => setWriteAuthorName(e.target.value)}
                    placeholder="성함 또는 닉네임"
                    className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm px-3 text-sm text-[#2C1A12]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                  제목
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={writeTitle}
                  onChange={(e) => setWriteTitle(e.target.value)}
                  placeholder="문의 제목을 입력해 주세요 (예: 기업 답례품 50세트 견적 문의)"
                  className="w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm px-3 text-sm text-[#2C1A12]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#2C1A12]">문의 내용</label>
                  <span className="text-[11px] text-[#5C4438] tabular-nums">
                    {writeContent.length}/2000
                  </span>
                </div>
                <textarea
                  required
                  minLength={2}
                  maxLength={2000}
                  rows={5}
                  value={writeContent}
                  onChange={(e) => setWriteContent(e.target.value)}
                  placeholder="궁금하신 사항을 자세히 남겨주시면 정성껏 안내해 드리겠습니다. (외부 URL 링크 및 욕설·음란성 표현은 등록이 제한됩니다)"
                  className="w-full bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm p-3 text-sm leading-relaxed text-[#2C1A12]"
                />
              </div>

              {/* Secret Post Toggle */}
              <label className="flex items-center gap-2.5 text-xs text-[#2C1A12] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={writeSecret}
                  onChange={(e) => setWriteSecret(e.target.checked)}
                  className="h-4 w-4 accent-[#2C1A12] rounded-sm"
                />
                <span className="font-medium">
                  비밀글로 설정 (작성자와 관리자만 본문 및 답변을 확인할 수 있습니다)
                </span>
              </label>

              {/* Guest Password & Anti-Abuse Challenge */}
              {(!user || !user.emailVerified) && (
                <div className="space-y-3.5 pt-2 border-t border-[#2C1A12]/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        게시글 비밀번호 (4~20자)
                      </label>
                      <div className="relative">
                        <KeyRound className="h-3.5 w-3.5 text-[#87662A] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={4}
                          maxLength={20}
                          value={writeGuestPassword}
                          onChange={(e) => setWriteGuestPassword(e.target.value)}
                          placeholder="비밀글 열람·확인용"
                          className="w-full min-h-[40px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm pl-8 pr-3 text-sm text-[#2C1A12]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        스팸 방지 확인 ({challenge.question})
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={challengeAnswer}
                        onChange={(e) => setChallengeAnswer(e.target.value)}
                        placeholder="정답 숫자 입력"
                        className="w-full min-h-[40px] bg-[#FFFFFF] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm px-3 text-sm text-[#2C1A12]"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-[#FFFFFF] border border-[#2C1A12]/10 px-3 py-2.5 rounded-sm text-[11px] leading-relaxed text-[#5C4438]">
                    <ShieldAlert className="h-4 w-4 text-[#87662A] shrink-0 mt-0.5" />
                    <span>
                      건전한 소통을 위해 비회원 게시글은 욕설·음란성 표현, 사행성 광고 및 외부 링크 포함 여부가 자동 필터링되며, 단시간 연속 도배가 제한됩니다.
                    </span>
                  </div>
                </div>
              )}

              {writeError && (
                <p className="text-xs leading-relaxed text-[#9A2E2E] bg-[#FDF2F2] border border-[#9A2E2E]/25 px-3 py-2.5 rounded-sm">
                  {writeError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setWriteOpen(false)}
                  className="min-h-[42px] border border-[#2C1A12]/20 px-4 py-2 text-xs font-medium text-[#4A3429] rounded-sm hover:bg-[#FFFFFF] cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={writeSubmitting}
                  className="min-h-[42px] bg-[#2C1A12] hover:bg-[#3E261B] px-5 py-2 text-xs font-semibold text-[#FAF6F0] rounded-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {writeSubmitting ? '등록 중...' : '문의글 등록하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inquiry Detail & Admin Reply Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-inquiry-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#1B100B]/70 backdrop-blur-sm"
            onClick={() => setActivePost(null)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#2C1A12] text-[#FAF6F0] sticky top-0 z-10">
              <div className="flex items-center gap-2 text-xs text-[#C5A059]">
                <span>{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.status === 'answered' ? '답변 완료' : '답변 대기'}</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="상세 창 닫기"
                className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3
                  id="detail-inquiry-title"
                  className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#2C1A12] flex items-center gap-2"
                >
                  {activePost.isSecret && <Lock className="h-4 w-4 text-[#87662A] shrink-0" />}
                  <span>{activePost.title}</span>
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#5C4438] tabular-nums">
                  <span>{activePost.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.authorType === 'member' ? '회원' : '비회원'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatBoardDate(activePost.createdAt)}</span>
                </div>
              </div>

              {/* Secret Lock Gate OR Content */}
              {!isUnlocked ? (
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-6">
                  {unlockLoading ? (
                    <p className="text-sm text-[#5C4438] text-center">
                      비밀글 내용을 불러오고 있습니다...
                    </p>
                  ) : activePost.authorType === 'member' ? (
                    <div className="text-center space-y-3">
                      <Lock className="h-6 w-6 text-[#87662A] mx-auto" />
                      <p className="text-sm font-medium text-[#2C1A12]">
                        작성자 본인과 관리자만 열람할 수 있는 회원 비밀글입니다.
                      </p>
                      {!user && (
                        <button
                          type="button"
                          onClick={() => {
                            setActivePost(null);
                            openAuthModal('login');
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#2C1A12] px-4 py-2 text-xs font-medium text-[#FAF6F0] rounded-sm cursor-pointer"
                        >
                          로그인 후 확인하기
                        </button>
                      )}
                      {unlockError && <p className="text-xs text-[#9A2E2E]">{unlockError}</p>}
                    </div>
                  ) : (
                    <form onSubmit={(e) => void handleUnlockGuestPost(e)} className="max-w-sm mx-auto space-y-3">
                      <div className="text-center">
                        <Lock className="h-6 w-6 text-[#87662A] mx-auto" />
                        <p className="mt-2 text-sm font-medium text-[#2C1A12]">
                          비회원 비밀글 비밀번호 확인
                        </p>
                        <p className="mt-1 text-xs text-[#5C4438]">
                          작성 시 설정하신 비밀번호를 입력하시면 문의 내용과 답변을 보실 수 있습니다.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          required
                          value={unlockPassword}
                          onChange={(e) => setUnlockPassword(e.target.value)}
                          placeholder="비밀번호 입력"
                          className="flex-1 min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm px-3 text-sm text-[#2C1A12]"
                        />
                        <button
                          type="submit"
                          className="min-h-[40px] bg-[#2C1A12] hover:bg-[#3E261B] px-4 text-xs font-semibold text-[#FAF6F0] rounded-sm cursor-pointer whitespace-nowrap"
                        >
                          확인
                        </button>
                      </div>
                      {unlockError && (
                        <p className="text-xs text-center text-[#9A2E2E]">{unlockError}</p>
                      )}
                    </form>
                  )}
                </div>
              ) : editingPost ? (
                <form onSubmit={(e) => void handleSaveEdit(e)} className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-3.5">
                  {isMemberOwnerOfActive && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                            문의 유형
                          </label>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value as InquiryCategory)}
                            className="w-full min-h-[38px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-2.5 text-sm"
                          >
                            {INQUIRY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                            제목
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={120}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full min-h-[38px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-[#2C1A12] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editSecret}
                          onChange={(e) => setEditSecret(e.target.checked)}
                          className="h-4 w-4 accent-[#2C1A12]"
                        />
                        <span>비밀글 유지</span>
                      </label>
                    </>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      문의 본문 수정
                    </label>
                    <textarea
                      required
                      minLength={2}
                      maxLength={2000}
                      rows={4}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm p-3 text-sm"
                    />
                  </div>
                  {editError && <p className="text-xs text-[#9A2E2E]">{editError}</p>}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(false)}
                      className="min-h-[36px] border border-[#2C1A12]/20 px-3.5 text-xs rounded-sm cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={editSaving}
                      className="min-h-[36px] bg-[#2C1A12] text-[#FAF6F0] px-4 text-xs font-medium rounded-sm cursor-pointer"
                    >
                      {editSaving ? '저장 중...' : '수정 저장'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5">
                    <p className="text-sm leading-[1.8] text-[#2C1A12] whitespace-pre-wrap break-words">
                      {unlockedContent}
                    </p>
                  </div>

                  {/* Author / Admin Actions Bar */}
                  {(canEditActivePost || isMemberOwnerOfActive || isAdmin) && (
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {canEditActivePost && (
                        <button
                          type="button"
                          onClick={startEditingPost}
                          className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#2C1A12]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#2C1A12] rounded-sm hover:border-[#C5A059] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3 text-[#87662A]" />
                          <span>내용 수정</span>
                        </button>
                      )}
                      {(isMemberOwnerOfActive || isAdmin) && (
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => void handleDeletePost()}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${
                            confirmDelete
                              ? 'bg-[#9A2E2E] text-[#FFFFFF] border-[#9A2E2E]'
                              : 'bg-[#FFFFFF] text-[#9A2E2E] border-[#9A2E2E]/35 hover:border-[#9A2E2E]'
                          }`}
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>
                            {deleting
                              ? '삭제 중...'
                              : confirmDelete
                              ? '한 번 더 누르면 삭제됩니다'
                              : '삭제'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Official Answer Block */}
                  {unlockedReply ? (
                    <div className="bg-[#2C1A12] text-[#FAF6F0] rounded-sm p-5 border border-[#C5A059]/35">
                      <div className="flex items-center justify-between text-xs text-[#C5A059] pb-3 border-b border-[#FAF6F0]/12">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{unlockedReplyAuthor || '파베도씨 관리자'} 공식 답변</span>
                        </span>
                        {activePost.repliedAt && (
                          <span className="tabular-nums text-[#D7C9B8]">
                            {formatBoardDate(activePost.repliedAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-sm leading-[1.8] text-[#F5EDE2] whitespace-pre-wrap break-words">
                        {unlockedReply}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#FFFFFF]/70 border border-dashed border-[#2C1A12]/20 rounded-sm p-4 text-xs text-[#5C4438] flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#87662A]" />
                      <span>담당자가 확인 중입니다. 빠른 시일 내에 답변드리겠습니다.</span>
                    </div>
                  )}

                  {/* Admin Reply Editor */}
                  {isAdmin && (
                    <form
                      onSubmit={(e) => void handleSubmitAdminReply(e)}
                      className="bg-[#FFFFFF] border border-[#C5A059]/60 rounded-sm p-5 space-y-3"
                    >
                      <p className="text-xs font-semibold text-[#2C1A12] flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-[#87662A]" />
                        <span>관리자 답변 작성 · 수정</span>
                      </p>
                      <textarea
                        required
                        minLength={2}
                        maxLength={2000}
                        rows={4}
                        value={adminReplyText}
                        onChange={(e) => setAdminReplyText(e.target.value)}
                        placeholder="고객님께 전달할 답변을 입력해 주세요."
                        className="w-full bg-[#FAF6F0] border border-[#2C1A12]/20 focus:border-[#C5A059] focus:outline-none rounded-sm p-3 text-sm text-[#2C1A12]"
                      />
                      {adminReplyNotice && (
                        <p className="text-xs font-medium text-[#87662A]">{adminReplyNotice}</p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={adminReplySaving}
                          className="min-h-[40px] bg-[#2C1A12] hover:bg-[#3E261B] px-5 py-2 text-xs font-semibold text-[#FAF6F0] rounded-sm cursor-pointer disabled:opacity-50"
                        >
                          {adminReplySaving
                            ? '저장 중...'
                            : activePost.status === 'answered'
                            ? '답변 수정 저장'
                            : '답변 등록하기'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        onClose={() => setAuthModalOpen(false)}
      />
    </section>
  );
}
