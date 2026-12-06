import { BookOpen, PhoneCall, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

interface MobileQuickBarProps {
  onNavigate: (href: string) => void;
}

export function MobileQuickBar({ onNavigate }: MobileQuickBarProps) {
  const { totalQuantity, setCartOpen } = useCart();

  return (
    <div
      aria-label="모바일 빠른 메뉴"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#2C1A12]/95 backdrop-blur-md border-t border-[#C5A059]/30"
    >
      <div className="mx-auto flex h-12 max-w-md items-stretch divide-x divide-[#FAF6F0]/12">
        <button
          type="button"
          onClick={() => onNavigate('#collection')}
          className="flex flex-1 items-center justify-center gap-1.5 px-2 text-xs font-medium text-[#FAF6F0] active:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#C5A059]" />
          <span>카탈로그</span>
        </button>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex flex-1 items-center justify-center gap-1.5 px-2 text-xs font-medium text-[#FAF6F0] active:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#C5A059]" />
          <span>장바구니{totalQuantity > 0 ? ` (${totalQuantity})` : ''}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#inquiry')}
          className="flex flex-1 items-center justify-center gap-1.5 px-2 text-xs font-semibold text-[#C5A059] active:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>문의 게시판</span>
        </button>
      </div>
    </div>
  );
}
