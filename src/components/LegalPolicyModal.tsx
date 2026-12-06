import { useEffect } from 'react';
import { FileText, ShieldCheck, Snowflake, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';

export type LegalPolicyTab = 'terms' | 'privacy' | 'refund';

interface LegalPolicyModalProps {
  activeTab: LegalPolicyTab | null;
  onChangeTab: (tab: LegalPolicyTab) => void;
  onClose: () => void;
}

export function LegalPolicyModal({
  activeTab,
  onChangeTab,
  onClose,
}: LegalPolicyModalProps) {
  useEffect(() => {
    if (!activeTab) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-policy-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        className="fixed inset-0 bg-[#1B100B]/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col w-full max-w-3xl max-h-[90vh] bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#2C1A12] text-[#FAF6F0] shrink-0">
          <h2
            id="legal-policy-title"
            className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold"
          >
            파베도씨 운영 약관 및 소비자 안내
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="약관 창 닫기"
            className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Policy Tabs */}
        <div className="grid grid-cols-3 border-b border-[#2C1A12]/12 bg-[#F3ECE2] text-xs sm:text-[13px] font-medium shrink-0">
          <button
            type="button"
            onClick={() => onChangeTab('terms')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'terms'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-[#87662A] hidden sm:inline" />
            <span>이용약관</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('privacy')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#87662A] hidden sm:inline" />
            <span>개인정보처리방침</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('refund')}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'refund'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5 text-[#87662A] hidden sm:inline" />
            <span>교환·환불 규정</span>
          </button>
        </div>

        {/* Scrollable Legal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 text-xs sm:text-[13px] leading-[1.8] text-[#3F2B21] space-y-5">
          {activeTab === 'terms' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">제1조 (목적)</h3>
                <p className="mt-1">
                  본 약관은 {COMPANY_INFO.companyName}(이하 &ldquo;회사&rdquo;)가 운영하는 파베도씨(PAVEDOSSI) 공식 웹사이트(pavedossi.co.kr)에서 제공하는 상품 안내, 고객 문의 게시판 및 온라인 주문·결제 서비스(이하 &ldquo;서비스&rdquo;)의 이용 조건과 절차, 회사와 이용자 간의 권리·의무 및 책임사항을 규정함을 목적으로 합니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">제2조 (회사 정보 및 약관의 명시)</h3>
                <p className="mt-1">
                  회사는 상호({COMPANY_INFO.companyName}), 사업자등록번호({COMPANY_INFO.businessRegNumber}), 통신판매업 신고번호({COMPANY_INFO.mailOrderRegNumber}), 사업장 소재지({COMPANY_INFO.address}), 대표 연락처({COMPANY_INFO.phoneMain}) 및 본 약관을 이용자가 쉽게 알 수 있도록 사이트 하단에 게시합니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">제3조 (구매 신청 및 계약의 성립)</h3>
                <p className="mt-1">
                  이용자는 사이트 상에서 상품 선택, 수령인 및 배송지 정보 입력, 약관 및 신선식품 반품 기준 동의, 결제 수단 선택 절차를 거쳐 구매를 신청합니다. 회사가 결제 승인 또는 입금 확인 후 주문 접수 안내를 통지한 시점에 매매계약이 성립합니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">제4조 (배송 및 콜드체인 공급)</h3>
                <p className="mt-1">
                  100% 카카오버터 기반의 생초콜릿 특성상 전용 스티로폼 보냉 박스 및 아이스팩과 함께 출고되며, 기상 상황·택배사 사정 또는 도서산간 지역에 따라 배송 일정이 일부 조정되거나 하절기 출고가 제한될 수 있습니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">제5조 (청약철회 및 분쟁 해결)</h3>
                <p className="mt-1">
                  신선·냉동/냉장식품의 교환·환불 및 청약철회에 관한 상세 기준은 별도 게시된 「교환·환불 및 청약철회 규정」을 따릅니다. 본 약관과 관련하여 분쟁이 발생할 경우 「전자상거래 등에서의 소비자보호에 관한 법률」 등 대한민국 관계 법령에 따릅니다.
                </p>
              </div>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">1. 수집하는 개인정보 항목</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>회원 가입 및 문의 게시판: 이름(닉네임), 이메일 주소, 로그인 식별값</li>
                  <li>상품 주문 및 배송: 주문자 성명, 수령인 성명, 휴대전화번호, 배송지 주소, 이메일, 결제 승인 정보</li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">2. 개인정보의 수집 및 이용 목적</h3>
                <p className="mt-1">
                  수집된 정보는 ① 주문 확인, 대금 결제 및 콜드체인 상품 배송, ② 고객 문의 답변 및 A/S 처리, ③ 대량 주문·기업 답례품 상담 및 전자상거래법상 거래 기록 보존 목적으로만 이용됩니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">3. 보유 및 이용 기간</h3>
                <p className="mt-1">
                  원칙적으로 이용 목적 달성 시 지체 없이 파기하되, 관계 법령에 따라 아래 기간 동안 안전하게 보관합니다.
                </p>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>계약 또는 청약철회, 대금결제 및 재화 등의 공급에 관한 기록: 5년 (전자상거래법)</li>
                  <li>소비자의 불만 또는 분쟁처리에 관한 기록: 3년 (전자상거래법)</li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">4. 제3자 제공 및 처리 위탁</h3>
                <p className="mt-1">
                  원활한 배송과 전자결제를 위해 택배사(배송 정보) 및 전자결제대행사 PG(결제 승인·취소 정보)에 최소한의 범위 내에서 업무를 위탁할 수 있으며, 이용자의 동의 없이 외부 마케팅 목적으로 제공하지 않습니다.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">5. 개인정보 보호책임자 및 문의처</h3>
                <p className="mt-1">
                  소속: {COMPANY_INFO.companyName} · 연락처: {COMPANY_INFO.phoneMain} / {COMPANY_INFO.phoneMobile} · 이메일: starnjob@gmail.com
                </p>
              </div>
            </>
          )}

          {activeTab === 'refund' && (
            <>
              <div className="bg-[#FFFFFF] border border-[#C5A059]/50 rounded-sm p-4">
                <h3 className="text-sm font-semibold text-[#2C1A12]">
                  신선·냉동/냉장 식품(수제 생초콜릿) 반품 및 교환 안내
                </h3>
                <p className="mt-1.5">
                  파베도씨 파베초콜릿은 보존제·경화유·팜유를 일절 넣지 않고 100% 카카오버터와 동물성 생크림으로 만든 <strong>신선 냉동·냉장 식품</strong>입니다. 「전자상거래 등에서의 소비자보호에 관한 법률」 제17조 제2항 제3호에 따라 시간 경과 시 재판매가 곤란한 상품에 해당하므로 아래 기준을 반드시 확인해 주세요.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">1. 교환 및 100% 환불이 가능한 경우</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>주문한 상품과 다른 품목 또는 수량이 오배송된 경우</li>
                  <li>배송 중 보냉 포장 훼손, 파손, 변질 또는 이상 녹음이 발생한 경우</li>
                  <li>접수 방법: 상품 수령 후 <strong>48시간 이내</strong>에 문제 부위 사진을 촬영하여 고객센터({COMPANY_INFO.phoneMain}) 또는 문의 게시판으로 접수해 주시면 확인 후 <strong>무상 재발송 또는 전액 환불</strong>해 드립니다.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">2. 교환·환불 및 청약철회가 제한되는 경우</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>신선식품 특성상 제품 하자가 없는 <strong>고객 단순 변심</strong>(기호·맛 차이, 주문 착오 등)</li>
                  <li>수령자 부재, 주소·연락처 오기재, 경비실·문 앞 수령 지연 및 수령 후 상온 방치 등 <strong>고객 보관 부주의로 인한 녹음·변질</strong></li>
                  <li>제품 외포장 또는 내부 실링(밀봉)을 개봉하거나 일부를 섭취한 경우</li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#2C1A12]">3. 주문 취소 및 환불 처리 기한</h3>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li><strong>주문 취소:</strong> 냉동 보냉 포장 및 택배 출고(송장 등록) 전까지 전액 취소가 가능합니다. 이미 출고된 주문은 신선식품 특성상 중도 취소가 불가합니다.</li>
                  <li><strong>환불 기한:</strong> 취소·환불 승인일로부터 영업일 기준 3일 이내 결제 수단별로 환불 처리됩니다. (신용카드는 카드사 정책에 따라 3~5영업일 소요)</li>
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#FFFFFF] border-t border-[#2C1A12]/12 flex items-center justify-between text-xs shrink-0">
          <span className="text-[#5C4438]">{COMPANY_INFO.companyName}</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] px-5 py-1.5 font-medium rounded-sm cursor-pointer"
          >
            확인 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
}
