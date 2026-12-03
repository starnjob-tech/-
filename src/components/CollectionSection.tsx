import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CATEGORY_TABS,
  PRODUCTS,
  type CategoryFilter,
  type Product,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface CollectionSectionProps {
  onSelectProduct: (product: Product) => void;
}

export function CollectionSection({ onSelectProduct }: CollectionSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('ALL');

  const filteredProducts =
    activeFilter === 'ALL'
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === activeFilter);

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

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="상품 컬렉션 필터"
            className="flex flex-wrap items-center gap-1.5 bg-[#FAF6F0] p-1.5 border border-[#2C1A12]/10 rounded-sm self-start lg:self-auto"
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

        {/* Product Count Summary (Unboxed Text Metadata) */}
        <div className="mt-7 pb-4 border-b border-[#2C1A12]/10 flex items-center justify-between text-xs text-[#5C4438]">
          <span>
            표시 상품 <strong className="font-semibold text-[#2C1A12] tabular-nums">{filteredProducts.length}</strong>종
          </span>
          <span>전 품목 주문 제작 · 제휴 및 단체 주문 상담 가능</span>
        </div>

        {/* Responsive Product Grid: 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group bg-[#FAF6F0] border border-[#2C1A12]/10 rounded-sm overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C5A059]/60"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="flex flex-col flex-1 text-left cursor-pointer focus-visible:outline-offset-[-2px]"
              >
                <ProductVisual product={product} hoverZoom />

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    {/* Zero-pill quiet text metadata */}
                    <div className="flex items-center gap-2 text-xs text-[#87662A] font-medium">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.editionLabel}</span>
                    </div>

                    <h3 className="mt-2 text-base sm:text-[17px] font-semibold leading-snug text-[#2C1A12] group-hover:text-[#5C3A28] transition-colors">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm leading-[1.65] text-[#4A3429] line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#2C1A12]/8 flex items-center justify-between text-xs font-medium text-[#2C1A12]">
                    <span className="text-[#5C4438]">원재료 · 보관법 상세 보기</span>
                    <span className="inline-flex items-center gap-1 text-[#2C1A12] group-hover:text-[#87662A] transition-colors">
                      상세 보기
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
