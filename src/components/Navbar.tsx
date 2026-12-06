import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, Menu, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useSite } from '../contexts/SiteContext';
import { OFFICIAL_STORES } from '../data/products';

const NAV_LINKS = [
  { href: '#heritage', label: '브랜드 유래' },
  { href: '#collection', label: '컬렉션 안내' },
  { href: '#guide', label: '보관·섭취 가이드' },
  { href: '#inquiry', label: '문의 게시판' },
  { href: '#contact', label: '회사 소개' },
];

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const { isAdmin, openAdminPanel } = useSite();
  const { totalQuantity, setCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);
  const storeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storeMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (storeMenuRef.current && !storeMenuRef.current.contains(event.target as Node)) {
        setStoreMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStoreMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [storeMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setStoreMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#2C1A12]/10">
      <div className="mx-auto flex h-14 lg:h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, '#top')}
          className="inline-flex items-baseline gap-2.5 text-[#2C1A12] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          <span className="font-[family-name:var(--font-display)] text-xl lg:text-2xl font-semibold tracking-[0.12em]">
            PAVEDOSSI
          </span>
          <span className="text-xs lg:text-sm font-medium tracking-wide text-[#5C4438]">
            파베도씨
          </span>
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="주요 메뉴"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A3429]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#2C1A12] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#C5A059] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Admin Quick Control, Official Store Selector Dropdown & Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => openAdminPanel('hero')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#FAF6F0] bg-[#2C1A12] hover:bg-[#3E261B] border border-[#C5A059]/60 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>사이트 관리</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`장바구니 열기 (${totalQuantity}개)`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2C1A12] bg-[#FFFFFF] border border-[#2C1A12]/15 hover:border-[#C5A059] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#87662A]" />
            <span className="hidden sm:inline">장바구니</span>
            {totalQuantity > 0 && (
              <span className="font-semibold text-[#87662A] tabular-nums">({totalQuantity})</span>
            )}
          </button>
          <div ref={storeMenuRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setStoreMenuOpen((prev) => !prev)}
              aria-expanded={storeMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2C1A12] bg-[#F3ECE2] border border-[#C5A059]/45 rounded-sm hover:bg-[#C5A059]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>온라인 스토어 준비중</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#87662A] transition-transform duration-150 ${
                  storeMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {storeMenuOpen && (
              <div
                role="menu"
                aria-label="공식 입점 스토어 선택"
                className="absolute right-0 mt-2 w-72 bg-[#FAF6F0] border border-[#C5A059]/45 rounded-sm shadow-xl p-3 z-50"
              >
                <p className="px-2 pb-2 text-[11px] leading-relaxed text-[#5C4438] border-b border-[#2C1A12]/10">
                  자사 온라인 스토어는 준비 중입니다. 아래 공식 입점 스토어에서 바로 구매하실 수 있습니다.
                </p>
                <div className="mt-2 space-y-1.5">
                  {OFFICIAL_STORES.map((store) => (
                    <a
                      key={store.id}
                      href={store.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setStoreMenuOpen(false)}
                      className="flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-sm bg-[#FFFFFF] border border-[#2C1A12]/10 hover:border-[#C5A059] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#2C1A12]">{store.name}</p>
                        <p className="text-[11px] text-[#5C4438] truncate">{store.description}</p>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#87662A]" />
                    </a>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleLinkClick(e, '#contact')}
                  className="mt-2 w-full py-2 text-center text-[11px] font-medium text-[#87662A] hover:text-[#2C1A12] border-t border-[#2C1A12]/10 transition-colors cursor-pointer"
                >
                  대량 주문·제휴 전화 문의하기
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center text-[#2C1A12] hover:bg-[#2C1A12]/5 rounded-sm transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#2C1A12]/10 bg-[#FAF6F0] px-4 py-4">
          <nav aria-label="모바일 메뉴" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="flex min-h-[44px] items-center justify-between border-b border-[#2C1A12]/8 py-2.5 text-sm font-medium text-[#2C1A12]"
              >
                <span>{link.label}</span>
                <span className="text-xs text-[#87662A]">이동</span>
              </a>
            ))}
          </nav>

          <div className="mt-4 pt-3 border-t border-[#2C1A12]/10 space-y-2">
            <p className="text-[11px] font-medium text-[#5C4438]">
              온라인 스토어 준비중 · 공식 입점몰 바로구매
            </p>
            <div className="grid grid-cols-2 gap-2">
              {OFFICIAL_STORES.map((store) => (
                <a
                  key={store.id}
                  href={store.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 bg-[#FFFFFF] border border-[#C5A059]/50 px-3 py-2 text-xs font-semibold text-[#2C1A12] rounded-sm whitespace-nowrap"
                >
                  <span>{store.shortName}</span>
                  <ExternalLink className="h-3 w-3 text-[#87662A]" />
                </a>
              ))}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAdminPanel('hero');
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 bg-[#F3ECE2] border border-[#C5A059]/60 px-4 py-2.5 text-xs font-semibold text-[#2C1A12] rounded-sm cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#87662A]" />
                <span>관리자 미디어 · 상품 가격 설정</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="flex min-h-[44px] w-full items-center justify-center bg-[#2C1A12] px-4 py-2.5 text-xs font-medium text-[#FAF6F0] rounded-sm cursor-pointer"
            >
              구입 및 제휴 직통 문의하기
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
