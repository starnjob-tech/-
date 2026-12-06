import { useState } from 'react';
import { ArrowUpRight, Check, ExternalLink, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import {
  CATEGORY_TABS,
  OFFICIAL_STORES,
  type CategoryFilter,
  type Product,
} from '../data/products';
import { useCart } from '../contexts/CartContext';
import { useSite, type ManagedProduct } from '../contexts/SiteContext';
import { formatKRW } from '../utils/media';
import { ProductVisual } from './ProductVisual';

interface CollectionSectionProps {
  onSelectProduct: (product: ManagedProduct) => void;
}

const FLAVOR_TONE_SWATCH: Record<Product['flavorTone'], string> = {
  dark: '#3B2318',
  milk: '#8A5D41',
  matcha: '#4E6B42',
  accessory: '#C5A059',
};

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
      className="bg-[#F3ECE2] py-18 sm:py-24 lg:py-28 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#87662A]">
              CURATED COLLECTION
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-medium leading-[1.25] tracking-[-0.015em] text-[#2C1A12]">
              파베도씨 컬렉션 및 기프트 라인업
            </h2>
            <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-[#4A3429]">
              각 에디션을 클릭하시면 커버춰 배합과 원재료, 박스 구성(20구), 그리고 가장 맛있는 휴지·페어링 가이드를 확인하실 수 있습니다.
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
              className="flex flex-wrap items-center gap-1 bg-[#FAF6F0] p-1 border border-[#2C1A12]/12 rounded-sm"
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
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-[13px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Product Count Summary */}
        <div className="mt-8 pb-4 border-b border-[#2C1A12]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4438]">
          <span>
            전체 라인업 <strong className="font-semibold text-[#2C1A12] tabular-nums">{filteredProducts.length}</strong>종
          </span>
          <span>5만 원 이상 보냉 무료배송 · 기업 답례품 맞춤 상담</span>
        </div>

        {/* Gallery Product Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => {
            const priceLabel = product.showPrice ? formatKRW(product.priceKRW) : '';

            return (
              <article
                key={product.id}
                className="group bg-[#FAF6F0] border border-[#2C1A12]/10 rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A059]/70 hover:shadow-[0_20px_44px_-18px_rgba(20,10,6,0.22)]"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="flex flex-col flex-1 text-left cursor-pointer focus-visible:outline-offset-[-2px]"
                >
                  <div className="relative w-full overflow-hidden">
                    <ProductVisual product={product} hoverZoom />
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6 pb-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#87662A] font-medium">
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: FLAVOR_TONE_SWATCH[product.flavorTone] }}
                          aria-hidden="true"
                        />
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate text-[#5C4438]">{product.editionLabel}</span>
                      </div>
                      {priceLabel && (
                        <span className="shrink-0 text-[13px] font-semibold text-[#2C1A12] tabular-nums">
                          {priceLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-lg sm:text-[1.18rem] font-semibold leading-snug text-[#2C1A12] group-hover:text-[#5C3A28] transition-colors">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-xs sm:text-[13px] leading-[1.7] text-[#4A3429] line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>
                </button>

                <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#2C1A12]/8 flex items-center justify-between gap-2 text-xs font-medium text-[#2C1A12]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="inline-flex items-center gap-1 text-[#5C4438] hover:text-[#2C1A12] transition-colors cursor-pointer"
                  >
                    <span>테이스팅 · 상세 보기</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#C5A059]/65 bg-[#FFFFFF] hover:bg-[#2C1A12] hover:text-[#FAF6F0] hover:border-[#2C1A12] px-3.5 py-1.5 text-xs font-medium text-[#2C1A12] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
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

        {/* Official Online Store Concierge Bar */}
        <div className="mt-14 bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#87662A]">
              OFFICIAL ONLINE CONCIERGE
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#2C1A12]">
              공식 온라인 입점 스토어 바로가기
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4A3429]">
              자사 직접 결제는 가맹 연동 준비 중입니다. 개인 구매를 원하시는 고객님께서는 파베도씨가 공식 입점해 있는 네이버 스마트스토어 또는 쿠팡에서 바로 주문하실 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0 lg:min-w-[430px]">
            {OFFICIAL_STORES.map((store) => (
              <a
                key={store.id}
                href={store.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[60px] items-center justify-between gap-4 bg-[#140A06] text-[#FAF6F0] border border-[#2C1A12] px-5 py-3.5 rounded-sm hover:bg-[#2C1A12] hover:border-[#C5A059] transition-colors"
              >
                <div className="min-w-0">
                  <span className="block text-[10px] tracking-[0.14em] font-medium text-[#C5A059]">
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
