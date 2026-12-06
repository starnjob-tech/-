import { useState } from 'react';
import { Check, Copy, MapPin, Phone, QrCode, Share2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { COMPANY_INFO } from '../data/products';
import { QrCodeModal } from './QrCodeModal';

export function FooterSection() {
  const { setPolicyTab } = useCart();
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(`${COMPANY_INFO.bankName} ${COMPANY_INFO.bankAccount}`);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  return (
    <footer
      id="contact"
      className="bg-[#140A06] text-[#FAF6F0] pt-18 sm:pt-24 pb-20 lg:pb-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Inquiry & Company Overview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-[#FAF6F0]/12">
          {/* Left Column: Direct Purchase & B2B Partnership Contact */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059]">
                ATELIER &amp; CONCIERGE
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#FAF6F0]">
                회사 소개 및 제휴·구입 문의
              </h2>
              <p className="mt-3 text-sm leading-[1.7] text-[#D7C9B8]">
                기업 답례품, VIP 시즌 기프트, 유통 입점 및 대량 주문 상담을 안내해 드립니다. 온라인 결제 오픈 전까지는 아래 대표 연락처 및 입금 계좌를 통해 신속하게 주문하실 수 있습니다.
              </p>

              {/* Clickable Mobile Tel Links */}
              <div className="mt-6 space-y-3">
                <a
                  href={`tel:${COMPANY_INFO.phoneMain}`}
                  className="flex min-h-[48px] items-center justify-between border border-[#C5A059]/35 bg-[#2C1A12] px-4 py-3 rounded-sm hover:border-[#C5A059] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 text-xs text-[#D7C9B8]">
                    <Phone className="h-4 w-4 text-[#C5A059]" />
                    <span>고객센터 대표전화</span>
                  </span>
                  <span className="text-sm sm:text-base font-semibold tracking-wide text-[#FAF6F0] tabular-nums">
                    {COMPANY_INFO.phoneMain}
                  </span>
                </a>

                <a
                  href={`tel:${COMPANY_INFO.phoneMobile}`}
                  className="flex min-h-[48px] items-center justify-between border border-[#C5A059]/35 bg-[#2C1A12] px-4 py-3 rounded-sm hover:border-[#C5A059] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5 text-xs text-[#D7C9B8]">
                    <Phone className="h-4 w-4 text-[#C5A059]" />
                    <span>제휴·구입 직통 문의</span>
                  </span>
                  <span className="text-sm sm:text-base font-semibold tracking-wide text-[#FAF6F0] tabular-nums">
                    {COMPANY_INFO.phoneMobile}
                  </span>
                </a>
              </div>
            </div>

            {/* Share Brand Page & QR Code Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleShareLink}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#FAF6F0]/20 px-4 py-2 text-xs font-medium text-[#FAF6F0] rounded-sm hover:bg-[#FAF6F0]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>브랜드 안내 링크가 복사되었습니다</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>거래처·고객 전달용 링크 복사</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#C5A059]/45 bg-[#2C1A12] px-4 py-2 text-xs font-medium text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>명함·인쇄용 QR 코드</span>
              </button>
            </div>
          </div>

          {/* Right Column: Official Company & Account Details Table */}
          <div className="lg:col-span-7 bg-[#2C1A12] border border-[#FAF6F0]/10 rounded-sm p-6 sm:p-8">
            <h3 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold text-[#FAF6F0] pb-4 border-b border-[#FAF6F0]/10">
              {COMPANY_INFO.companyName}
            </h3>

            <dl className="mt-4 divide-y divide-[#FAF6F0]/10 text-sm">
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="text-xs font-medium text-[#C5A059]">브랜드</dt>
                <dd className="sm:col-span-2 text-[#FAF6F0]">{COMPANY_INFO.brandNames}</dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="text-xs font-medium text-[#C5A059]">사업 영역</dt>
                <dd className="sm:col-span-2 text-[#E6DDD1]">{COMPANY_INFO.businessScope}</dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="text-xs font-medium text-[#C5A059]">사업자등록번호</dt>
                <dd className="sm:col-span-2 text-[#FAF6F0] tabular-nums">
                  {COMPANY_INFO.businessRegNumber}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="text-xs font-medium text-[#C5A059]">통신판매업 등록번호</dt>
                <dd className="sm:col-span-2 text-[#FAF6F0] tabular-nums">
                  {COMPANY_INFO.mailOrderRegNumber}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="text-xs font-medium text-[#C5A059] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>오시는 길</span>
                </dt>
                <dd className="sm:col-span-2 text-[#E6DDD1] leading-relaxed">
                  {COMPANY_INFO.address}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-start sm:items-center">
                <dt className="text-xs font-medium text-[#C5A059]">입금계좌 안내</dt>
                <dd className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-[#FAF6F0] tabular-nums">
                    {COMPANY_INFO.bankName} {COMPANY_INFO.bankAccount}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#C5A059]/40 px-2.5 py-1 text-xs text-[#E6DDD1] rounded-sm hover:bg-[#FAF6F0]/10 transition-colors cursor-pointer"
                  >
                    {copiedAccount ? (
                      <>
                        <Check className="h-3 w-3 text-[#C5A059]" />
                        <span>복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[#C5A059]" />
                        <span>계좌 복사</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom Legal Policy & Copyright Bar */}
        <div className="pt-7 flex flex-col gap-4 text-xs text-[#B6A596]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 border-b border-[#FAF6F0]/10">
            <button
              type="button"
              onClick={() => setPolicyTab('terms')}
              className="text-[#E6DDD1] hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              이용약관
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setPolicyTab('privacy')}
              className="font-semibold text-[#FAF6F0] hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              개인정보처리방침
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setPolicyTab('refund')}
              className="text-[#E6DDD1] hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              교환·환불 및 청약철회 규정 (신선·냉동식품 기준)
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-[family-name:var(--font-display)] tracking-[0.14em] text-[#FAF6F0]">
                PAVEDOSSI
              </span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_INFO.copyright}</span>
            </div>
            <span>전자결제(PG) 가맹 연동 준비 중 · 냉동·냉장 콜드체인 출고</span>
          </div>
        </div>
      </div>

      <QrCodeModal isOpen={qrModalOpen} onClose={() => setQrModalOpen(false)} />
    </footer>
  );
}
