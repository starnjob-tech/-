import { BookOpen, PhoneCall } from 'lucide-react';

interface MobileQuickBarProps {
  onNavigate: (href: string) => void;
}

export function MobileQuickBar({ onNavigate }: MobileQuickBarProps) {
  return (
    <div
      aria-label="모바일 빠른 메뉴"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#2C1A12]/95 backdrop-blur-md border-t border-[#C5A059]/30"
    >
      <div className="mx-auto flex h-12 max-w-md items-stretch divide-x divide-[#FAF6F0]/12">
        <button
          type="button"
          onClick={() => onNavigate('#collection')}
          className="flex flex-1 items-center justify-center gap-1.5 px-3 text-xs font-medium text-[#FAF6F0] active:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#C5A059]" />
          <span>카탈로그 보기</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#contact')}
          className="flex flex-1 items-center justify-center gap-1.5 px-3 text-xs font-semibold text-[#C5A059] active:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>구입·제휴 문의</span>
        </button>
      </div>
    </div>
  );
}
