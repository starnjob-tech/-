import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Snowflake, Trash2, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatKRW } from '../utils/media';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const {
    items,
    totalQuantity,
    subtotalKRW,
    shippingFeeKRW,
    freeShippingThresholdKRW,
    totalKRW,
    updateQuantity,
    removeFromCart,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
  } = useCart();

  useEffect(() => {
    if (!cartOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(0, freeShippingThresholdKRW - subtotalKRW);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#1B100B]/70 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col w-full max-w-md h-full bg-[#FAF6F0] border-l border-[#C5A059]/40 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#2C1A12] text-[#FAF6F0] shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#C5A059]" />
            <h2
              id="cart-drawer-title"
              className="font-[family-name:var(--font-display)] text-base font-semibold"
            >
              장바구니 ({totalQuantity})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="장바구니 닫기"
            className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cold-chain Shipping Banner */}
        <div className="px-5 py-2.5 bg-[#F3ECE2] border-b border-[#2C1A12]/10 text-[11px] text-[#4A3429] flex items-center gap-2 shrink-0">
          <Snowflake className="h-3.5 w-3.5 text-[#87662A] shrink-0" />
          {subtotalKRW === 0 ? (
            <span>50,000원 이상 구매 시 보냉·아이스팩 무료배송</span>
          ) : remainingForFreeShipping > 0 ? (
            <span>
              <strong className="text-[#2C1A12] tabular-nums">
                {formatKRW(remainingForFreeShipping)}
              </strong>{' '}
              더 담으시면 보냉 무료배송이 적용됩니다.
            </span>
          ) : (
            <span className="font-semibold text-[#2E5A36]">
              콜드체인 보냉 무료배송 혜택이 적용되었습니다.
            </span>
          )}
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="h-8 w-8 text-[#C5A059] mx-auto" />
              <p className="text-sm font-medium text-[#2C1A12]">
                장바구니가 비어 있습니다.
              </p>
              <p className="text-xs text-[#5C4438]">
                컬렉션에서 원하시는 파베도씨 상품을 담아 보세요.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity, unitPriceKRW, lineTotalKRW }) => (
              <div
                key={product.id}
                className="flex gap-3.5 bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-3.5"
              >
                <div className="w-20 h-16 shrink-0 rounded-sm overflow-hidden border border-[#2C1A12]/10">
                  <ProductVisual product={product} />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2C1A12] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#5C4438] mt-0.5 tabular-nums">
                        {unitPriceKRW > 0 ? `${formatKRW(unitPriceKRW)} / 개` : '가격 문의'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`${product.name} 삭제`}
                      className="text-[#5C4438] hover:text-[#9A2E2E] p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#2C1A12]/20 rounded-sm bg-[#FAF6F0]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="수량 감소"
                        className="inline-flex h-7 w-7 items-center justify-center text-[#2C1A12] hover:bg-[#2C1A12]/5 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold text-[#2C1A12] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label="수량 증가"
                        className="inline-flex h-7 w-7 items-center justify-center text-[#2C1A12] hover:bg-[#2C1A12]/5 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-[#2C1A12] tabular-nums">
                      {lineTotalKRW > 0 ? formatKRW(lineTotalKRW) : '가격 협의'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Action */}
        <div className="p-5 bg-[#FFFFFF] border-t border-[#2C1A12]/12 space-y-3 shrink-0">
          <div className="space-y-1.5 text-xs text-[#4A3429] tabular-nums">
            <div className="flex justify-between">
              <span>상품 합계</span>
              <span>{formatKRW(subtotalKRW) || '0원'}</span>
            </div>
            <div className="flex justify-between">
              <span>콜드체인 배송비 (스티로폼+아이스팩)</span>
              <span>{shippingFeeKRW === 0 ? '무료' : formatKRW(shippingFeeKRW)}</span>
            </div>
            <div className="pt-2 border-t border-[#2C1A12]/10 flex justify-between text-sm font-semibold text-[#2C1A12]">
              <span>총 결제 예정 금액</span>
              <span className="tabular-nums">{formatKRW(totalKRW) || '0원'}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => {
              setCartOpen(false);
              setCheckoutOpen(true);
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] text-sm font-semibold rounded-sm transition-colors cursor-pointer disabled:opacity-40"
          >
            <span>주문서 작성하기</span>
            <ArrowRight className="h-4 w-4 text-[#C5A059]" />
          </button>
        </div>
      </div>
    </div>
  );
}
