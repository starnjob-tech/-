# Security Specification & Payload TDD — PAVEDOSSI Customer Inquiry Board

## 1. Data Invariants
1. **Strict Identity & Role Isolation**:
   - Users (`/users/{userId}`) can only read/create/update their own profile when `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
   - `role` on `/users/{userId}` is locked to `'member'` on create and immutable on update. No user can self-escalate to admin.
   - Admin privileges require verified email `starnjob@gmail.com` or an existing document at `/admins/{request.auth.uid}`.
2. **PII Isolation (Zero Public Exposure)**:
   - Public `/inquiries/{inquiryId}` documents NEVER store `email`, `phone`, passwords, or raw `accessKey` hashes.
   - Secret inquiries (`isSecret == true`) store `content: ""` and `replyContent: ""` on `/inquiries/{inquiryId}` and isolate real text inside `/inquiries/{inquiryId}/privateData/{accessKey}`.
3. **Salted SHA-256 Guest Protection & Master Gate Sync**:
   - Every `/inquiries/{inquiryId}/privateData/{accessKey}` creation MUST co-occur atomically (`getAfter` + `existsAfter`) with its parent `/inquiries/{inquiryId}` document, matching `createdAt` and `authorUid`.
   - Unauthenticated `list` on `privateData` is strictly forbidden. Single `get` on guest `privateData` requires possession of the exact 64-char hex SHA-256 `accessKey`.
4. **Anti-Profanity, Anti-Adult & Anti-Spam Guard**:
   - All `title`, `authorName`, `content`, and `privateData.content` fields are validated on both client and Firestore rules against profanity, sexual/adult keywords, gambling spam, and external URLs (`http://`, `https://`, `www.`).
5. **Temporal Integrity & Terminal State Locking**:
   - `createdAt` and `updatedAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on update while `createdAt` remains immutable.
   - Non-admin authors cannot modify an inquiry once `status == 'answered'` and cannot alter `status`, `replyContent`, `replyAuthorName`, or `repliedAt`.

---

## 2. The "Dirty Dozen" Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. **Privilege Escalation on Signup**: Member attempts `POST /users/{uid}` with `role: "admin"`.
2. **Unverified Email Spoof**: Unverified user (`email: "starnjob@gmail.com"`, `email_verified: false`) attempts admin reply or `/admins` read.
3. **Identity Spoofing on Inquiry**: Signed-in user A creates `/inquiries/{id}` with `authorUid: "user_B"`.
4. **Guest Spoofing Admin Reply**: Unauthenticated guest creates `/inquiries/{id}` with `status: "answered"` and `replyContent: "공식 답변 위조"`.
5. **Secret Content Leak Bypass**: Guest/Member creates secret post (`isSecret: true`) while putting plaintext into public `content` field instead of `""`.
6. **Shadow Field Injection ("Ghost Field")**: Member updates `/users/{uid}` or `/inquiries/{id}` adding `isAdmin: true` or `verifiedBuyer: true`.
7. **Timestamp Forgery**: Client submits `createdAt` or `updatedAt` set to a past/future timestamp instead of `serverTimestamp()` (`request.time`).
8. **ID Poisoning / Resource Exhaustion**: Client writes document with 300-character ID or invalid characters `../admin` or 5KB string in `title`.
9. **Orphaned PrivateData Creation**: Attacker attempts creating `/inquiries/fake_parent/privateData/{64hex}` without creating parent `/inquiries/fake_parent` in the same batch.
10. **Guest PrivateData Enumeration (`list`)**: Unauthenticated attacker runs `collection(db, "inquiries/{id}/privateData")` list query to dump secret posts.
11. **Non-Admin Modifying Answered Inquiry / Status**: Member edits `status` to `"answered"` or edits `content` after `status == "answered"`.
12. **Profanity / Adult / URL Spam Payload**: Guest posts `content` containing profanity, explicit adult slang, or `https://spam.example`.
