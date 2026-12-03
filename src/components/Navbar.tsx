import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#heritage', label: '브랜드 유래' },
  { href: '#collection', label: '컬렉션 안내' },
  { href: '#guide', label: '보관·섭취 가이드' },
  { href: '#contact', label: '회사 소개' },
];

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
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

        {/* Zone 3: Right Primary Status / Action & Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => handleLinkClick(e, '#contact')}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs font-medium text-[#2C1A12] bg-[#F3ECE2] border border-[#C5A059]/45 rounded-sm hover:bg-[#C5A059]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="추후 온라인 결제 오픈 예정 · 현재 전화 및 제휴 문의를 통해 구입 가능합니다"
          >
            온라인 스토어 준비중
          </button>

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
          <div className="mt-4 pt-1">
            <button
              type="button"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="flex min-h-[44px] w-full items-center justify-center bg-[#2C1A12] px-4 py-2.5 text-xs font-medium text-[#FAF6F0] rounded-sm cursor-pointer"
            >
              온라인 스토어 준비중 · 구입 및 제휴 문의하기
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
