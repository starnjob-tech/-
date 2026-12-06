import { useEffect, useState } from 'react';
import { ExternalLink, Minus, PhoneCall, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { OFFICIAL_STORES } from '../data/products';
import type { ManagedProduct } from '../contexts/SiteContext';
import { formatKRW } from '../utils/media';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: ManagedProduct | null;
  onClose: () => void;
  onInquire: () => void;
}

export function ProductDetailModal({ product, onClose, onInquire }: ProductDetailModalProps) {
  const { addToCart, setCartOpen } = useCart();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setQty(1);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [product, onClose]);

  if (!product) return null;

  const priceLabel = product.showPrice ? formatKRW(product.priceKRW) : '';

  const handleAddAndOpenCart = () => {
    addToCart(product.id, qty);
    onClose();
    setCartOpen(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E110B]/70 backdrop-blur-[2px] p-0 sm:p-4 lg:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] text-[#2C1A12] border border-[#C5A059]/35 rounded-t-md sm:rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#2C1A12]/10 px-5 sm:px-7 py-3.5">
          <div className="flex items-center gap-2 text-xs text-[#87662A] font-medium">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 정보 창 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#2C1A12] hover:bg-[#2C1A12]/8 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Modal Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-5 sm:p-7">
          {/* Left Column: Product Imagery / Video & Spec */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="overflow-hidden rounded-sm border border-[#2C1A12]/10">
              <ProductVisual product={product} controls={product.mediaType === 'video'} />
            </div>

            <div className="mt-4 pt-4 border-t border-[#2C1A12]/10 space-y-2 text-xs text-[#4A3429]">
              {priceLabel && (
                <div className="flex justify-between gap-4 pb-1 border-b border-[#2C1A12]/8">
                  <span className="text-[#6E5649] shrink-0">판매가 안내</span>
                  <span className="text-right text-sm font-semibold text-[#2C1A12] tabular-nums">
                    {priceLabel}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-[#6E5649] shrink-0">구성 및 규격</span>
                <span className="text-right font-medium text-[#2C1A12]">{product.packageSpec}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E5649] shrink-0">추천 페어링</span>
                <span className="text-right font-medium text-[#2C1A12]">{product.pairingNote}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Ingredients, Story & Storage Tips */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.12em] text-[#87662A]">
                {product.englishName}
              </p>
              <h2
                id="product-modal-title"
                className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold leading-snug text-[#2C1A12]"
              >
                {product.name}
              </h2>

              <p className="mt-4 text-sm sm:text-[15px] leading-[1.75] text-[#3F2B21]">
                {product.fullDescription}
              </p>

              {/* Hairline Divided Specifications */}
              <div className="mt-6 border-t border-[#2C1A12]/12 divide-y divide-[#2C1A12]/10">
                <div className="py-3.5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#87662A]">
                    원재료 특징
                  </h3>
                  <p className="mt-1.5 text-sm text-[#2C1A12] leading-relaxed">
                    {product.ingredientsSummary}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[#4A3429]">
                    {product.originDetails.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[#C5A059] mt-0.5">·</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="py-3.5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#87662A]">
                    냉장 보관 및 섭취 팁
                  </h3>
                  <p className="mt-1.5 text-sm text-[#2C1A12] leading-relaxed">
                    {product.storageTip}
                  </p>
                  <p className="mt-1 text-sm text-[#4A3429] leading-relaxed">
                    {product.tastingTip}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Modal Action Row */}
            <div className="mt-6 pt-5 border-t border-[#2C1A12]/12 space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#FFFFFF] border border-[#2C1A12]/12 p-3 rounded-sm">
                <div className="inline-flex items-center justify-between border border-[#2C1A12]/20 rounded-sm bg-[#FAF6F0] px-1">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="수량 줄이기"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#2C1A12] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.min(99, prev + 1))}
                    aria-label="수량 늘리기"
                    className="inline-flex h-9 w-9 items-center justify-center text-[#2C1A12] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddAndOpenCart}
                  className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#D4B370] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1E110B] rounded-sm transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    장바구니 담기
                    {product.priceKRW ? ` (${formatKRW(product.priceKRW * qty)})` : ''}
                  </span>
                </button>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-wide text-[#87662A]">
                  공식 입점 스토어에서 바로 구매 (카드 결제 · 네이버페이)
                </p>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OFFICIAL_STORES.map((store) => (
                    <a
                      key={store.id}
                      href={store.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#C5A059]/60 bg-[#F3ECE2] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-[#2C1A12] rounded-sm hover:bg-[#C5A059]/20 transition-colors whitespace-nowrap"
                    >
                      <span>{store.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#87662A]" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onInquire}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 bg-[#2C1A12] px-5 py-3 text-sm font-medium text-[#FAF6F0] rounded-sm hover:bg-[#3D251A] transition-colors cursor-pointer"
                >
                  <PhoneCall className="h-4 w-4 text-[#C5A059]" />
                  <span>단체 답례품·제휴 문의하기</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[46px] items-center justify-center border border-[#2C1A12]/20 px-5 py-3 text-sm font-medium text-[#2C1A12] rounded-sm hover:bg-[#2C1A12]/5 transition-colors cursor-pointer"
                >
                  목록으로 돌아가기
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
