import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, PhoneCall, SlidersHorizontal } from 'lucide-react';
import { useSite } from '../contexts/SiteContext';
import { MediaRenderer } from './MediaRenderer';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const { siteConfig, isAdmin, setAdminPanelOpen } = useSite();
  const slides = siteConfig.heroSlides;
  const intervalMs = Math.min(30, Math.max(1, siteConfig.heroTransitionSec || 3)) * 1000;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPaused, slides.length, intervalMs]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const currentSlide = slides[activeIndex] || slides[0];

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#2C1A12] text-[#FAF6F0] border-b border-[#C5A059]/20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Brand Copy & Primary CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-4">
            <div>
              <p className="text-xs sm:text-sm font-medium tracking-[0.14em] text-[#C5A059]">
                PAVEDOSSI ARTISAN CHOCOLATIER
              </p>

              <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.28] tracking-[-0.015em] text-[#FAF6F0]">
                입안에서 천천히 녹아내리는 100% 카카오
                <br />
                버터의 깊이, 파베도씨
              </h1>

              <p className="mt-5 text-base sm:text-[17px] leading-[1.7] text-[#E6DDD1] max-w-xl">
                팜유와 경화유를 단 1%도 섞지 않은 정직한 가나슈. 2020년 수원에서 시작된 수제 생초콜릿의 기준.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('#collection')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#C5A059] px-6 py-3 text-sm font-semibold text-[#1E110B] rounded-sm transition-colors hover:bg-[#D4B370] whitespace-nowrap cursor-pointer"
                >
                  <span>컬렉션 살펴보기</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#contact')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#C5A059]/55 bg-transparent px-6 py-3 text-sm font-medium text-[#FAF6F0] rounded-sm transition-colors hover:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
                >
                  <PhoneCall className="h-4 w-4 text-[#C5A059]" />
                  <span>제휴·구입 문의</span>
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Editorial Metadata Footer */}
            <div className="mt-10 pt-6 border-t border-[#FAF6F0]/12 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-[13px] text-[#D7C9B8]">
              <span>2020 수원 인계동 시작</span>
              <span aria-hidden="true" className="text-[#C5A059]">·</span>
              <span>유럽산 100% 카카오버터 커버춰</span>
              <span aria-hidden="true" className="text-[#C5A059]">·</span>
              <span>프랑스산 동물성 유크림</span>
              <span aria-hidden="true" className="text-[#C5A059]">·</span>
              <span>HACCP 인증 위생 제조</span>
            </div>
          </div>

          {/* Right Column: Auto-Rotating Dynamic Hero Showcase Carousel */}
          <div
            className="lg:col-span-6 relative min-h-[300px] sm:min-h-[390px] lg:min-h-[460px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="relative h-full w-full overflow-hidden rounded-sm border border-[#C5A059]/25 bg-[#1E110B]">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setAdminPanelOpen(true)}
                  className="absolute top-3 right-3 z-[4] inline-flex items-center gap-1.5 bg-[#1E110B]/85 hover:bg-[#2C1A12] border border-[#C5A059]/60 px-3 py-1.5 text-[11px] font-medium text-[#FAF6F0] rounded-sm transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>미디어·전환시간 설정 ({siteConfig.heroTransitionSec}초)</span>
                </button>
              )}

              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;

                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                      isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <MediaRenderer
                      mediaType={slide.mediaType}
                      src={slide.src}
                      mediaAssetId={slide.mediaAssetId}
                      alt={slide.alt}
                      caption={slide.caption}
                      objectFit="cover"
                      autoPlay
                      isActive={isActive}
                    />
                  </div>
                );
              })}

              {/* Contrast Scrim for Bottom Caption */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#1E110B]/80 via-[#1E110B]/15 to-transparent"
              />

              {/* Bottom Controls & Slide Caption */}
              <div className="absolute bottom-3.5 left-4 right-4 z-[3] flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-[13px] font-medium text-[#FAF6F0]">
                    {currentSlide?.caption || ''}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5" role="tablist" aria-label="메인 쇼케이스 선택">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeIndex}
                        aria-label={`${idx + 1}번째 쇼케이스 보기`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 rounded-none transition-all cursor-pointer ${
                          idx === activeIndex
                            ? 'w-6 bg-[#C5A059]'
                            : 'w-2.5 bg-[#FAF6F0]/35 hover:bg-[#FAF6F0]/60'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-medium text-[#E6DDD1] tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="이전 미디어"
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#FAF6F0]/25 bg-[#1E110B]/60 text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="다음 미디어"
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#FAF6F0]/25 bg-[#1E110B]/60 text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
