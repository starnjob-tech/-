import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, SlidersHorizontal } from 'lucide-react';
import heroAtmosphereImg from '../assets/images/hero_pave_flat_bars_wide_1797034250378.jpg';
import { useSite } from '../contexts/SiteContext';
import { MediaRenderer } from './MediaRenderer';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const { siteConfig, isAdmin, openAdminPanel } = useSite();
  const slides = siteConfig.heroSlides;
  const intervalSec = Math.min(30, Math.max(1, siteConfig.heroTransitionSec || 6));
  const intervalMs = intervalSec * 1000;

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
      className="relative overflow-hidden bg-[#140A06] text-[#FAF6F0] border-b border-[#C5A059]/20"
    >
      {/* Atmospheric Chiaroscuro Cocoa-Velvet Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={heroAtmosphereImg}
          alt=""
          className="h-full w-full object-cover object-center opacity-58 scale-x-[-1.02] scale-y-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140A06]/70 via-[#140A06]/34 to-[#140A06]/42" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140A06]/75 via-transparent to-[#140A06]/35" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 min-h-[78vh] lg:min-h-[84vh] flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Poetic Chocolatier Editorial Manifesto */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C5A059]" aria-hidden="true" />
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.22em] text-[#C5A059] drop-shadow-[0_1px_6px_rgba(12,5,2,0.6)]">
                SUWON ATELIER · SINCE 2020
              </p>
            </div>

            <h1 className="mt-5 font-[family-name:var(--font-display)] text-[2.15rem] sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.2] tracking-[-0.02em] text-[#FAF6F0] drop-shadow-[0_2px_12px_rgba(12,5,2,0.55)]">
              혀끝의 온도 32℃,
              <br />
              천천히 녹아내리는
              <br />
              <span className="italic text-[#E9D19C] font-normal">100%</span> 카카오버터의 여운
            </h1>

            <p className="mt-6 text-[15px] sm:text-base leading-[1.82] text-[#F2EAE0] max-w-lg font-light drop-shadow-[0_1px_8px_rgba(12,5,2,0.55)]">
              팜유와 경화유, 보존제를 단 1%도 허락하지 않은 정직한 수제 가나슈.
              벨기에·프랑스산 원재료의 순수한 밸런스로 빚어낸 프리미엄 생초콜릿 메종, 파베도씨입니다.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('#collection')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#C5A059] px-7 py-3 text-sm font-semibold text-[#140A06] rounded-sm transition-all duration-200 hover:bg-[#D5B574] hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
              >
                <span>컬렉션 감상하기</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#guide')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#FAF6F0]/25 bg-[#1E110B]/40 backdrop-blur-sm px-6 py-3 text-sm font-medium text-[#FAF6F0] rounded-sm transition-colors hover:border-[#C5A059] hover:bg-[#FAF6F0]/10 whitespace-nowrap cursor-pointer"
              >
                <span>32℃ 테이스팅 리추얼</span>
              </button>
            </div>

            {/* Architectural Craft Provenance Row */}
            <div className="mt-12 pt-6 border-t border-[#FAF6F0]/12 grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
              <div>
                <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#C5A059] tabular-nums">
                  100%
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[#D7C9B8]">유럽산 순수 카카오버터</p>
              </div>
              <div className="border-l border-[#FAF6F0]/12 pl-4 sm:pl-6">
                <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#C5A059] tabular-nums">
                  0%
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[#D7C9B8]">팜유·경화유·보존제</p>
              </div>
              <div className="border-l border-[#FAF6F0]/12 pl-4 sm:pl-6">
                <p className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#C5A059] tabular-nums">
                  20 pcs
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-[#D7C9B8]">정교한 수제 가나슈 커팅</p>
              </div>
            </div>
          </div>

          {/* Right Column: Aspect-Matched Floating Gallery Showcase */}
          <div
            className="lg:col-span-6 flex justify-center lg:justify-end"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="w-full max-w-[520px]">
              <div className="relative aspect-square w-full overflow-hidden rounded-sm border border-[#C5A059]/35 bg-[#1E110B] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]">
                {/* Subtle Inner Architectural Mat Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 z-[3] border border-[#FAF6F0]/12"
                />

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openAdminPanel('hero')}
                    className="absolute top-4 right-4 z-[5] inline-flex items-center gap-1.5 bg-[#140A06]/85 hover:bg-[#2C1A12] border border-[#C5A059]/65 px-3 py-1.5 text-[11px] font-medium text-[#FAF6F0] rounded-sm transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>미디어·전환시간 ({intervalSec}초)</span>
                  </button>
                )}

                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  const isImageSlide = !slide.mediaType || slide.mediaType === 'image';

                  return (
                    <div
                      key={slide.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                        isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      <div className={`h-full w-full ${isActive && isImageSlide ? 'animate-ken-burns' : ''}`}>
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
                    </div>
                  );
                })}

                {/* Measured Gradient Scrim for Editorial Caption */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#140A06]/90 via-[#140A06]/20 to-transparent"
                />

                {/* Caption & Integrated Progress Rail */}
                <div className="absolute bottom-4 left-5 right-5 z-[4]">
                  <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-[0.2em] text-[#C5A059] uppercase">
                        Atelier Showcase
                      </p>
                      <p className="mt-0.5 truncate text-xs sm:text-sm font-medium text-[#FAF6F0]">
                        {currentSlide?.caption || ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsPaused((p) => !p)}
                        aria-label={isPaused ? '자동 전환 재생' : '자동 전환 일시정지'}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#FAF6F0]/25 bg-[#140A06]/65 text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors cursor-pointer"
                      >
                        {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="이전 미디어"
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#FAF6F0]/25 bg-[#140A06]/65 text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="다음 미디어"
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#FAF6F0]/25 bg-[#140A06]/65 text-[#FAF6F0] rounded-sm hover:border-[#C5A059] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Live Slide Progress Bar & Index */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-[2px] flex-1 bg-[#FAF6F0]/20 overflow-hidden">
                      {!isPaused && slides.length > 1 && (
                        <div
                          key={`${activeIndex}-${intervalSec}`}
                          style={{ animationDuration: `${intervalSec}s` }}
                          className="h-full w-full bg-[#C5A059] animate-slide-progress"
                        />
                      )}
                      {isPaused && (
                        <div className="h-full w-full bg-[#C5A059]/60" />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#E6DDD1] tabular-nums shrink-0">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Thumbnail Index Strip Below Showcase */}
              {slides.length > 1 && (
                <div
                  className="mt-3 flex items-center justify-between gap-2"
                  role="tablist"
                  aria-label="쇼케이스 슬라이드 선택"
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeIndex}
                        aria-label={`${idx + 1}번째 쇼케이스 보기`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 transition-all duration-200 cursor-pointer ${
                          idx === activeIndex
                            ? 'w-7 bg-[#C5A059]'
                            : 'w-2.5 bg-[#FAF6F0]/25 hover:bg-[#FAF6F0]/55'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#B6A596] hidden sm:inline">
                    마우스를 올리면 감상이 멈춥니다
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
