import { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Snowflake,
  X,
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useSite } from '../contexts/SiteContext';
import { COMPANY_INFO, OFFICIAL_STORES } from '../data/products';
import { formatKRW } from '../utils/media';

type PaymentMethod = 'card' | 'easy' | 'bank';

interface SubmittedReceipt {
  orderNumber: string;
  paymentMethod: PaymentMethod;
  buyerName: string;
  buyerPhone: string;
  recipientName: string;
  recipientPhone: string;
  addressFull: string;
  memo: string;
  itemsSummary: string;
  totalKRW: number;
}

export function CheckoutModal() {
  const { user } = useSite();
  const {
    items,
    subtotalKRW,
    shippingFeeKRW,
    totalKRW,
    checkoutOpen,
    setCheckoutOpen,
    policyTab,
    setPolicyTab,
    clearCart,
  } = useCart();

  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [memo, setMemo] = useState('배송 전 연락 부탁드립니다.');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeFreshFood, setAgreeFreshFood] = useState(false);
  const [formError, setFormError] = useState('');

  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  useEffect(() => {
    if (!checkoutOpen) return;
    setFormError('');
    setReceipt(null);
    setCopiedSummary(false);
    setCopiedBank(false);
    if (user) {
      setBuyerName((prev) => prev || user.displayName || '');
      setBuyerEmail((prev) => prev || user.email || '');
    }
  }, [checkoutOpen, user]);

  useEffect(() => {
    if (!checkoutOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !policyTab) setCheckoutOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [checkoutOpen, policyTab, setCheckoutOpen]);

  if (!checkoutOpen) return null;

  const handleCopyBuyerToRecipient = () => {
    setRecipientName(buyerName);
    setRecipientPhone(buyerPhone);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('주문하실 상품이 없습니다.');
      return;
    }
    if (!buyerName.trim() || !buyerPhone.trim()) {
      setFormError('주문자 성함과 연락처를 입력해 주세요.');
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim() || !address1.trim()) {
      setFormError('수령인 성함, 연락처 및 배송지 주소를 입력해 주세요.');
      return;
    }
    if (!agreeTerms || !agreeFreshFood) {
      setFormError('이용약관, 개인정보처리방침 및 신선식품 교환·환불 규정에 동의해 주세요.');
      return;
    }

    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const randPart = String(Math.floor(1000 + Math.random() * 9000));
    const orderNumber = `PVD-${datePart}-${randPart}`;

    const itemsSummary = items
      .map((i) => `${i.product.name} × ${i.quantity}개 (${formatKRW(i.lineTotalKRW) || '협의'})`)
      .join('\n');

    const addressFull = [zipCode.trim() ? `[${zipCode.trim()}]` : '', address1.trim(), address2.trim()]
      .filter(Boolean)
      .join(' ');

    setReceipt({
      orderNumber,
      paymentMethod,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      addressFull,
      memo: memo.trim(),
      itemsSummary,
      totalKRW,
    });
    clearCart();
  };

  const handleCopyReceiptSummary = async () => {
    if (!receipt) return;
    const text = [
      `[파베도씨 주문서] ${receipt.orderNumber}`,
      `주문자: ${receipt.buyerName} (${receipt.buyerPhone})`,
      `수령인: ${receipt.recipientName} (${receipt.recipientPhone})`,
      `배송지: ${receipt.addressFull}`,
      `주문상품:\n${receipt.itemsSummary}`,
      `총 결제 예정 금액: ${formatKRW(receipt.totalKRW)}`,
      receipt.memo ? `배송메모: ${receipt.memo}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyBank = async () => {
    try {
      await navigator.clipboard.writeText(`${COMPANY_INFO.bankName} ${COMPANY_INFO.bankAccount}`);
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
    >
      <div
        className="fixed inset-0 bg-[#1B100B]/75 backdrop-blur-sm"
        onClick={() => setCheckoutOpen(false)}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col w-full max-w-4xl max-h-[92vh] bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#2C1A12] text-[#FAF6F0] shrink-0">
          <h2
            id="checkout-modal-title"
            className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold"
          >
            {receipt ? '주문서 접수 확인' : '주문서 작성 및 결제 수단 선택'}
          </h2>
          <button
            type="button"
            onClick={() => setCheckoutOpen(false)}
            aria-label="주문서 닫기"
            className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="text-center max-w-xl mx-auto">
              <CheckCircle2 className="h-10 w-10 text-[#2E5A36] mx-auto" />
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#2C1A12]">
                주문서가 정상 작성되었습니다
              </h3>
              <p className="mt-1.5 text-xs text-[#87662A] font-semibold tabular-nums">
                주문번호 {receipt.orderNumber}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4A3429]">
                {receipt.paymentMethod === 'bank'
                  ? '아래 파도인터내셔널 공식 계좌로 입금 후 주문 내역을 고객센터 또는 문의 게시판에 남겨주시면 냉동·보냉 출고를 도와드립니다.'
                  : '현재 전자결제(PG) 가맹 심사·연동 준비 단계이므로 실제 카드/간편결제 청구는 이루어지지 않습니다. 즉시 결제를 원하실 경우 무통장 입금 또는 네이버 스마트스토어·쿠팡을 이용해 주세요.'}
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-3 text-xs sm:text-[13px]">
              <div className="flex justify-between gap-4 pb-2.5 border-b border-[#2C1A12]/10">
                <span className="text-[#5C4438]">주문자 / 수령인</span>
                <span className="font-medium text-[#2C1A12] text-right">
                  {receipt.buyerName} ({receipt.buyerPhone}) → {receipt.recipientName} ({receipt.recipientPhone})
                </span>
              </div>
              <div className="flex justify-between gap-4 pb-2.5 border-b border-[#2C1A12]/10">
                <span className="text-[#5C4438]">배송지</span>
                <span className="font-medium text-[#2C1A12] text-right">{receipt.addressFull}</span>
              </div>
              <div className="pb-2.5 border-b border-[#2C1A12]/10">
                <span className="block text-[#5C4438] mb-1">주문 상품</span>
                <pre className="font-sans whitespace-pre-wrap text-[#2C1A12] leading-relaxed">
                  {receipt.itemsSummary}
                </pre>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold text-[#2C1A12]">
                <span>총 결제 예정 금액</span>
                <span className="tabular-nums">{formatKRW(receipt.totalKRW)}</span>
              </div>
            </div>

            <div className="bg-[#2C1A12] text-[#FAF6F0] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#C5A059] font-semibold">무통장 입금 계좌 안내</p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {COMPANY_INFO.bankName} {COMPANY_INFO.bankAccount} (예금주: {COMPANY_INFO.companyName})
                </p>
                <p className="mt-1 text-xs text-[#D7C9B8] tabular-nums">
                  주문·입금 확인 직통: {COMPANY_INFO.phoneMain} / {COMPANY_INFO.phoneMobile}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyBank()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#C5A059]/60 px-3 py-1.5 text-xs rounded-sm hover:bg-[#FAF6F0]/10 cursor-pointer"
                >
                  {copiedBank ? <Check className="h-3.5 w-3.5 text-[#C5A059]" /> : <Copy className="h-3.5 w-3.5 text-[#C5A059]" />}
                  <span>{copiedBank ? '계좌 복사됨' : '계좌 복사'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyReceiptSummary()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#C5A059] text-[#1E110B] px-3.5 py-1.5 text-xs font-semibold rounded-sm hover:bg-[#D4B370] cursor-pointer"
                >
                  {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedSummary ? '주문서 복사됨' : '주문서 내용 복사'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OFFICIAL_STORES.map((store) => (
                <a
                  key={store.id}
                  href={store.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-center border border-[#2C1A12]/20 bg-[#FFFFFF] hover:border-[#C5A059] text-xs font-semibold text-[#2C1A12] rounded-sm"
                >
                  {store.name}에서 바로 결제하기
                </a>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Buyer, Shipping & Payment Method */}
              <div className="lg:col-span-7 space-y-5">
                {/* Buyer Info */}
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-3.5">
                  <h3 className="text-sm font-semibold text-[#2C1A12]">1. 주문자 정보</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        주문자 성함 *
                      </label>
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="홍길동"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        연락처 *
                      </label>
                      <input
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      이메일 (주문 확인서 발송용)
                    </label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                    />
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#2C1A12]">2. 배송지 정보</h3>
                    <button
                      type="button"
                      onClick={handleCopyBuyerToRecipient}
                      className="text-xs font-medium text-[#87662A] underline underline-offset-2 cursor-pointer"
                    >
                      주문자 정보와 동일
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        수령인 성함 *
                      </label>
                      <input
                        type="text"
                        required
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="받는 분 성함"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        수령인 연락처 *
                      </label>
                      <input
                        type="tel"
                        required
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        우편번호
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        placeholder="16488"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                        기본 주소 *
                      </label>
                      <input
                        type="text"
                        required
                        value={address1}
                        onChange={(e) => setAddress1(e.target.value)}
                        placeholder="시·도·구·도로명 주소"
                        className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      상세 주소
                    </label>
                    <input
                      type="text"
                      value={address2}
                      onChange={(e) => setAddress2(e.target.value)}
                      placeholder="동·호수 또는 건물명"
                      className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      배송 요청사항
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      className="w-full min-h-[40px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-sm"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#2C1A12]">3. 결제 수단</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`min-h-[54px] flex flex-col items-center justify-center gap-1 border rounded-sm px-3 py-2 text-xs font-medium cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FAF6F0] text-[#2C1A12] border-[#2C1A12]/15'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 text-[#C5A059]" />
                      <span>신용·체크카드</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('easy')}
                      className={`min-h-[54px] flex flex-col items-center justify-center gap-1 border rounded-sm px-3 py-2 text-xs font-medium cursor-pointer ${
                        paymentMethod === 'easy'
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FAF6F0] text-[#2C1A12] border-[#2C1A12]/15'
                      }`}
                    >
                      <Smartphone className="h-4 w-4 text-[#C5A059]" />
                      <span>간편결제 (토스·카카오)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank')}
                      className={`min-h-[54px] flex flex-col items-center justify-center gap-1 border rounded-sm px-3 py-2 text-xs font-medium cursor-pointer ${
                        paymentMethod === 'bank'
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FAF6F0] text-[#2C1A12] border-[#2C1A12]/15'
                      }`}
                    >
                      <Building2 className="h-4 w-4 text-[#C5A059]" />
                      <span>무통장 계좌이체</span>
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#5C4438]">
                    {paymentMethod === 'bank'
                      ? `주문서 작성 후 ${COMPANY_INFO.bankName} ${COMPANY_INFO.bankAccount} 계좌로 입금해 주시면 확인 후 출고됩니다.`
                      : '전자결제(PG) 가맹 승인 완료 후 카드·간편결제 창이 연동됩니다. 현재 단계에서는 실제 금액이 결제되지 않는 주문서 확인 모드로 동작합니다.'}
                  </p>
                </div>
              </div>

              {/* Right Column: Order Summary & Consent */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-[#2C1A12] pb-3 border-b border-[#2C1A12]/10">
                    주문 상품 내역 ({items.length}종)
                  </h3>

                  <div className="space-y-2.5 max-h-52 overflow-y-auto text-xs">
                    {items.map(({ product, quantity, lineTotalKRW }) => (
                      <div key={product.id} className="flex justify-between gap-3">
                        <span className="text-[#2C1A12]">
                          {product.name} × {quantity}
                        </span>
                        <span className="font-semibold text-[#2C1A12] shrink-0 tabular-nums">
                          {formatKRW(lineTotalKRW) || '가격 협의'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#2C1A12]/10 space-y-1.5 text-xs text-[#4A3429] tabular-nums">
                    <div className="flex justify-between">
                      <span>상품 금액</span>
                      <span>{formatKRW(subtotalKRW) || '0원'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>보냉 배송비</span>
                      <span>{shippingFeeKRW === 0 ? '무료' : formatKRW(shippingFeeKRW)}</span>
                    </div>
                    <div className="pt-2 border-t border-[#2C1A12]/10 flex justify-between text-base font-semibold text-[#2C1A12]">
                      <span>총 결제 예정 금액</span>
                      <span className="tabular-nums">{formatKRW(totalKRW) || '0원'}</span>
                    </div>
                  </div>

                  <div className="bg-[#FAF6F0] border border-[#C5A059]/35 rounded-sm p-3 text-[11px] leading-relaxed text-[#4A3429] flex items-start gap-2">
                    <Snowflake className="h-4 w-4 text-[#87662A] shrink-0 mt-0.5" />
                    <span>
                      전용 스티로폼 보냉 박스 + 아이스팩을 동봉해 신선 콜드체인으로 출고됩니다. 수령 즉시 냉동(-18℃) 보관 후 섭취 전 냉장 해동해 주세요.
                    </span>
                  </div>

                  {/* Policy Consent Checkboxes */}
                  <div className="pt-2 border-t border-[#2C1A12]/10 space-y-2.5 text-xs text-[#2C1A12]">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#2C1A12]"
                      />
                      <span className="leading-snug">
                        <strong>[필수]</strong>{' '}
                        <button
                          type="button"
                          onClick={() => setPolicyTab('terms')}
                          className="underline underline-offset-2 text-[#87662A] cursor-pointer"
                        >
                          이용약관
                        </button>{' '}
                        및{' '}
                        <button
                          type="button"
                          onClick={() => setPolicyTab('privacy')}
                          className="underline underline-offset-2 text-[#87662A] cursor-pointer"
                        >
                          개인정보처리방침
                        </button>
                        에 동의합니다.
                      </span>
                    </label>

                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeFreshFood}
                        onChange={(e) => setAgreeFreshFood(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#2C1A12]"
                      />
                      <span className="leading-snug">
                        <strong>[필수]</strong> 냉동·냉장 신선식품(생초콜릿) 특성상 단순 변심 반품 제한을 포함한{' '}
                        <button
                          type="button"
                          onClick={() => setPolicyTab('refund')}
                          className="underline underline-offset-2 text-[#87662A] cursor-pointer"
                        >
                          교환·환불(청약철회) 규정
                        </button>
                        을 확인하고 동의합니다.
                      </span>
                    </label>
                  </div>

                  {formError && (
                    <p className="text-xs text-[#9A2E2E] bg-[#FDF2F2] border border-[#9A2E2E]/25 px-3 py-2 rounded-sm">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] text-sm font-semibold rounded-sm transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#C5A059]" />
                    <span>{formatKRW(totalKRW) || '0원'} 주문서 작성 완료</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
