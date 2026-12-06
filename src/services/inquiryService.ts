import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  generateGuestSalt,
  generateRandomHex64,
  generateSafeId,
  hashGuestAccessKey,
} from '../utils/moderation';

export const INQUIRY_CATEGORIES = [
  '상품 문의',
  '단체·기업 답례품',
  '배송·보관 문의',
  '기타 문의',
] as const;

export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];
export type InquiryStatus = 'pending' | 'answered';
export type AuthorType = 'member' | 'guest';

export interface InquiryPost {
  id: string;
  category: InquiryCategory;
  title: string;
  authorName: string;
  authorType: AuthorType;
  authorUid: string;
  isSecret: boolean;
  content: string;
  status: InquiryStatus;
  replyContent: string;
  replyAuthorName: string;
  guestSalt: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  repliedAt?: Timestamp | null;
}

export interface InquiryPrivateData {
  inquiryId: string;
  accessKey: string;
  authorUid: string;
  content: string;
  replyContent: string;
  replyAuthorName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const inFlightProfileSync = new Map<string, Promise<void>>();

export async function ensureUserProfile(user: User, preferredDisplayName?: string): Promise<void> {
  if (!user.emailVerified || !user.email) return;

  const existingPromise = inFlightProfileSync.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const syncTask = (async () => {
    const userPath = `users/${user.uid}`;
    const userRef = doc(db, 'users', user.uid);

    let exists = false;
    try {
      const snap = await getDoc(userRef);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (exists) return;

    const cleanName = (preferredDisplayName || user.displayName || user.email?.split('@')[0] || '고객')
      .trim()
      .slice(0, 40) || '고객';

    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: cleanName,
        email: user.email,
        role: 'member',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  })().finally(() => {
    inFlightProfileSync.delete(user.uid);
  });

  inFlightProfileSync.set(user.uid, syncTask);
  return syncTask;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    // Non-admins receive permission-denied on /admins/{uid}; treat safely as non-admin.
    return false;
  }
}

const MIN_BOARD_TIMESTAMP = Timestamp.fromDate(new Date(Date.UTC(2020, 0, 1)));

export async function fetchInquiries(maxRows = 50): Promise<InquiryPost[]> {
  const path = 'inquiries';
  const boundedLimit = Math.min(Math.max(1, maxRows), 100);
  try {
    const q = query(
      collection(db, path),
      where('createdAt', '>=', MIN_BOARD_TIMESTAMP),
      orderBy('createdAt', 'desc'),
      limit(boundedLimit)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: String(data.id ?? docSnap.id),
        category: data.category as InquiryCategory,
        title: String(data.title ?? ''),
        authorName: String(data.authorName ?? ''),
        authorType: data.authorType as AuthorType,
        authorUid: String(data.authorUid ?? ''),
        isSecret: Boolean(data.isSecret),
        content: String(data.content ?? ''),
        status: data.status as InquiryStatus,
        replyContent: String(data.replyContent ?? ''),
        replyAuthorName: String(data.replyAuthorName ?? ''),
        guestSalt: String(data.guestSalt ?? ''),
        createdAt: (data.createdAt as Timestamp) ?? null,
        updatedAt: (data.updatedAt as Timestamp) ?? null,
        repliedAt: (data.repliedAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateInquiryInput {
  category: InquiryCategory;
  title: string;
  authorName: string;
  content: string;
  isSecret: boolean;
  authorType: AuthorType;
  authorUid: string;
  guestPassword?: string;
}

export async function createInquiry(input: CreateInquiryInput): Promise<string> {
  const inquiryId = generateSafeId('inq');
  const trimmedTitle = input.title.trim().slice(0, 120);
  const trimmedAuthor = input.authorName.trim().slice(0, 40);
  const trimmedContent = input.content.trim().slice(0, 2000);

  let guestSalt = '';
  let accessKey = '';

  if (input.authorType === 'guest') {
    guestSalt = generateGuestSalt();
    accessKey = await hashGuestAccessKey(guestSalt, (input.guestPassword || '').trim());
  } else {
    accessKey = generateRandomHex64();
  }

  const inquiryPath = `inquiries/${inquiryId}`;
  try {
    const batch = writeBatch(db);
    const inquiryRef = doc(db, 'inquiries', inquiryId);
    const privateRef = doc(db, 'inquiries', inquiryId, 'privateData', accessKey);

    batch.set(inquiryRef, {
      id: inquiryId,
      category: input.category,
      title: trimmedTitle,
      authorName: trimmedAuthor,
      authorType: input.authorType,
      authorUid: input.authorType === 'member' ? input.authorUid : '',
      isSecret: input.isSecret,
      content: input.isSecret ? '' : trimmedContent,
      status: 'pending',
      replyContent: '',
      replyAuthorName: '',
      guestSalt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(privateRef, {
      inquiryId,
      accessKey,
      authorUid: input.authorType === 'member' ? input.authorUid : '',
      content: trimmedContent,
      replyContent: '',
      replyAuthorName: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, inquiryPath);
  }
}

export async function unlockGuestPrivateData(
  inquiryId: string,
  guestSalt: string,
  password: string
): Promise<InquiryPrivateData | null> {
  const accessKey = await hashGuestAccessKey(guestSalt, password.trim());
  const docPath = `inquiries/${inquiryId}/privateData/${accessKey}`;
  try {
    const snap = await getDoc(doc(db, 'inquiries', inquiryId, 'privateData', accessKey));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      inquiryId: String(data.inquiryId ?? inquiryId),
      accessKey: String(data.accessKey ?? accessKey),
      authorUid: String(data.authorUid ?? ''),
      content: String(data.content ?? ''),
      replyContent: String(data.replyContent ?? ''),
      replyAuthorName: String(data.replyAuthorName ?? ''),
      createdAt: (data.createdAt as Timestamp) ?? null,
      updatedAt: (data.updatedAt as Timestamp) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function fetchAuthorizedPrivateData(
  inquiryId: string,
  currentUid: string,
  isAdmin: boolean
): Promise<InquiryPrivateData | null> {
  const colPath = `inquiries/${inquiryId}/privateData`;
  try {
    const colRef = collection(db, 'inquiries', inquiryId, 'privateData');
    const q = isAdmin
      ? query(colRef, limit(1))
      : query(colRef, where('authorUid', '==', currentUid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const data = snap.docs[0].data();
    return {
      inquiryId: String(data.inquiryId ?? inquiryId),
      accessKey: String(data.accessKey ?? snap.docs[0].id),
      authorUid: String(data.authorUid ?? ''),
      content: String(data.content ?? ''),
      replyContent: String(data.replyContent ?? ''),
      replyAuthorName: String(data.replyAuthorName ?? ''),
      createdAt: (data.createdAt as Timestamp) ?? null,
      updatedAt: (data.updatedAt as Timestamp) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function updateMemberInquiry(params: {
  inquiryId: string;
  currentUid: string;
  category: InquiryCategory;
  title: string;
  content: string;
  isSecret: boolean;
}): Promise<void> {
  const path = `inquiries/${params.inquiryId}`;
  try {
    const privateDoc = await fetchAuthorizedPrivateData(params.inquiryId, params.currentUid, false);
    const trimmedTitle = params.title.trim().slice(0, 120);
    const trimmedContent = params.content.trim().slice(0, 2000);

    const batch = writeBatch(db);
    batch.update(doc(db, 'inquiries', params.inquiryId), {
      category: params.category,
      title: trimmedTitle,
      content: params.isSecret ? '' : trimmedContent,
      isSecret: params.isSecret,
      updatedAt: serverTimestamp(),
    });

    if (privateDoc) {
      batch.update(doc(db, 'inquiries', params.inquiryId, 'privateData', privateDoc.accessKey), {
        content: trimmedContent,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateGuestPrivateContent(params: {
  inquiryId: string;
  accessKey: string;
  content: string;
}): Promise<void> {
  const path = `inquiries/${params.inquiryId}/privateData/${params.accessKey}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'inquiries', params.inquiryId, 'privateData', params.accessKey), {
      content: params.content.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitAdminReply(params: {
  inquiryId: string;
  isSecret: boolean;
  replyContent: string;
  replyAuthorName?: string;
}): Promise<void> {
  const path = `inquiries/${params.inquiryId}`;
  try {
    const privateDoc = await fetchAuthorizedPrivateData(params.inquiryId, '', true);
    const cleanReply = params.replyContent.trim().slice(0, 2000);
    const cleanResponder = (params.replyAuthorName || '파베도씨 관리자').trim().slice(0, 40);

    const batch = writeBatch(db);
    batch.update(doc(db, 'inquiries', params.inquiryId), {
      status: 'answered',
      replyContent: params.isSecret ? '' : cleanReply,
      replyAuthorName: cleanResponder,
      repliedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (privateDoc) {
      batch.update(doc(db, 'inquiries', params.inquiryId, 'privateData', privateDoc.accessKey), {
        replyContent: cleanReply,
        replyAuthorName: cleanResponder,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryPost(
  inquiryId: string,
  currentUid: string,
  isAdmin: boolean
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    const privateDoc = await fetchAuthorizedPrivateData(inquiryId, currentUid, isAdmin);
    const batch = writeBatch(db);
    if (privateDoc) {
      batch.delete(doc(db, 'inquiries', inquiryId, 'privateData', privateDoc.accessKey));
    }
    batch.delete(doc(db, 'inquiries', inquiryId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
