import { useState } from 'react';
import { ArrowUpRight, Check, ExternalLink, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import {
  CATEGORY_TABS,
  OFFICIAL_STORES,
  type CategoryFilter,
} from '../data/products';
import { useCart } from '../contexts/CartContext';
import { useSite, type ManagedProduct } from '../contexts/SiteContext';
import { formatKRW } from '../utils/media';
import { ProductVisual } from './ProductVisual';

interface CollectionSectionProps {
  onSelectProduct: (product: ManagedProduct) => void;
}

export function CollectionSection({ onSelectProduct }: CollectionSectionProps) {
  const { managedProducts, isAdmin, openAdminPanel } = useSite();
  const { addToCart } = useCart();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('ALL');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleQuickAdd = (productId: string) => {
    addToCart(productId, 1);
    setJustAddedId(productId);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1500);
  };

  const filteredProducts =
    activeFilter === 'ALL'
      ? managedProducts
      : managedProducts.filter((item) => item.category === activeFilter);

  return (
    <section
      id="collection"
      className="bg-[#F3ECE2] py-16 sm:py-20 lg:py-24 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#87662A]">
              PAVEDOSSI COLLECTION
            </p>
            <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold leading-snug text-[#2C1A12]">
              파베도씨 컬렉션 및 기프트 라인업
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#4A3429]">
              각 상품을 선택하시면 원재료 특징, 박스당 구성(20구), 냉장 보관 및 가장 맛있는 섭취 팁을 확인하실 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            {isAdmin && (
              <button
                type="button"
                onClick={() => openAdminPanel('products')}
                className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] border border-[#C5A059]/60 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>상품 미디어·가격 관리</span>
              </button>
            )}

            {/* Interactive Category Filter Bar */}
            <div
              role="tablist"
              aria-label="상품 컬렉션 필터"
              className="flex flex-wrap items-center gap-1.5 bg-[#FAF6F0] p-1.5 border border-[#2C1A12]/10 rounded-sm"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-[13px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#2C1A12] text-[#FAF6F0]'
                        : 'text-[#4A3429] hover:text-[#2C1A12] hover:bg-[#2C1A12]/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Product Count Summary (Unboxed Text Metadata) */}
        <div className="mt-7 pb-4 border-b border-[#2C1A12]/10 flex items-center justify-between text-xs text-[#5C4438]">
          <span>
            표시 상품 <strong className="font-semibold text-[#2C1A12] tabular-nums">{filteredProducts.length}</strong>종
          </span>
          <span>전 품목 주문 제작 · 제휴 및 단체 주문 상담 가능</span>
        </div>

        {/* Responsive Product Grid: 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => {
            const priceLabel = product.showPrice ? formatKRW(product.priceKRW) : '';

            return (
              <article
                key={product.id}
                className="group bg-[#FAF6F0] border border-[#2C1A12]/10 rounded-sm overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C5A059]/60"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="flex flex-col flex-1 text-left cursor-pointer focus-visible:outline-offset-[-2px]"
                >
                  <ProductVisual product={product} hoverZoom />

                  <div className="flex flex-1 flex-col p-5 sm:p-6 pb-3 sm:pb-4">
                    {/* Zero-pill quiet text metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#87662A] font-medium">
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.editionLabel}</span>
                      </div>
                      {priceLabel && (
                        <span className="shrink-0 font-semibold text-[#2C1A12] tabular-nums">
                          {priceLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base sm:text-[17px] font-semibold leading-snug text-[#2C1A12] group-hover:text-[#5C3A28] transition-colors">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm leading-[1.65] text-[#4A3429] line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>
                </button>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#2C1A12]/8 flex items-center justify-between gap-2 text-xs font-medium text-[#2C1A12]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="inline-flex items-center gap-1 text-[#5C4438] hover:text-[#2C1A12] transition-colors cursor-pointer"
                  >
                    <span>상세 보기</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product.id)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#C5A059]/60 bg-[#FFFFFF] hover:bg-[#2C1A12] hover:text-[#FAF6F0] px-3 py-1.5 text-xs font-medium text-[#2C1A12] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {justAddedId === product.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2E5A36]" />
                        <span>담김</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5 text-[#87662A]" />
                        <span>장바구니 담기</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Official Online Store Selection Bar (Naver Smart Store & Coupang) */}
        <div className="mt-12 bg-[#FAF6F0] border border-[#C5A059]/40 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#87662A]">
              OFFICIAL ONLINE STORES
            </p>
            <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#2C1A12]">
              공식 온라인 입점 스토어 바로가기
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A3429]">
              자사 직접 판매 온라인 스토어는 현재 준비 중입니다. 개인 구매를 원하시는 고객님께서는 파베도씨가 공식 입점해 있는 네이버 스마트스토어 또는 쿠팡을 선택해 바로 주문하실 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0 lg:min-w-[420px]">
            {OFFICIAL_STORES.map((store) => (
              <a
                key={store.id}
                href={store.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[56px] items-center justify-between gap-4 bg-[#2C1A12] text-[#FAF6F0] border border-[#2C1A12] px-5 py-3.5 rounded-sm hover:bg-[#3D251A] hover:border-[#C5A059] transition-colors"
              >
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#C5A059]">
                    {store.id === 'naver' ? 'NAVER SMART STORE' : 'COUPANG BRAND SHOP'}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold whitespace-nowrap">
                    {store.name}
                  </span>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#C5A059] transition-transform group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
