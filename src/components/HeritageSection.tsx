import atelierCraftImg from '../assets/images/atelier_tempering_craft_wide_1796577411509.jpg';
import { BRAND_PRINCIPLES } from '../data/products';

function HwaseongMasonryMotif() {
  return (
    <svg
      viewBox="0 0 240 64"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[200px] h-auto text-[#C5A059]"
    >
      <path
        d="M12 52 H228 M12 38 H228 M12 24 H84 M156 24 H228"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M42 52 V38 M92 52 V38 M148 52 V38 M198 52 V38 M66 38 V24 M174 38 V24 M28 38 V24 M212 38 V24"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <path
        d="M84 24 C96 14, 108 12, 120 12 C132 12, 144 14, 156 24"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M98 38 V24 M142 38 V24 M104 20 H136"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

export function HeritageSection() {
  return (
    <section
      id="heritage"
      className="bg-[#FAF6F0] py-18 sm:py-24 lg:py-28 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2C1A12]/12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#87662A]">
              ATELIER ORIGIN &amp; PHILOSOPHY
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-4xl lg:text-[2.65rem] font-medium leading-[1.25] tracking-[-0.015em] text-[#2C1A12]">
              타협 없는 원재료와 느린 기다림으로 빚어낸
              <br className="hidden sm:inline" /> 파베도씨의 시작
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4438] max-w-sm leading-relaxed">
            단 한 구의 생초콜릿을 위해 100% 카카오버터와 프랑스산 유크림을 저온 유화하고 정교하게 수제 커팅합니다.
          </p>
        </div>

        {/* Act 1: Asymmetric Editorial Spread (Widescreen Atelier Craft + Chapter 01) */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <figure className="overflow-hidden rounded-sm bg-[#1E110B] border border-[#2C1A12]/12">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={atelierCraftImg}
                  alt="쇼콜라티에가 대리석 작업대에서 수제 가나슈 위에 코코아 파우더를 체로 치고 있는 모습"
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <figcaption className="px-4 sm:px-5 py-3 bg-[#F3ECE2] border-t border-[#2C1A12]/10 flex items-center justify-between text-xs text-[#4A3429]">
                <span>18℃ 저온 숙성실에서 수제 커팅 및 유기농 코코아 파우더 마감</span>
                <span className="hidden sm:inline text-[#87662A] font-medium">Artisan Craft</span>
              </figcaption>
            </figure>
          </div>

          <article className="lg:col-span-5 flex flex-col justify-center">
            <span className="text-xs font-semibold tracking-[0.16em] text-[#87662A]">
              CHAPTER 01 · 파베도씨의 유래
            </span>
            <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium leading-snug text-[#2C1A12]">
              2020년 수원 인계동에서
              <br />
              시작된 정직한 가나슈
            </h3>
            <p className="mt-4 text-[15px] leading-[1.82] text-[#3F2B21]">
              파베도씨는 2020년 수원 인계동의 작은 디저트 카페에서 직접 연구하고 개발한 수제 가나슈 레시피에서 출발했습니다.
              식물성 경화유나 보존제에 기대지 않고, 오직 초콜릿 본연의 깊고 매끄러운 풍미 하나에만 집중하기 위해 탄생한 프리미엄 파베초콜릿 전문 브랜드입니다.
            </p>

            <dl className="mt-7 pt-5 border-t border-[#2C1A12]/12 space-y-2.5 text-xs sm:text-[13px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6E5649]">브랜드 출발</dt>
                <dd className="font-medium text-[#2C1A12]">2020년 수원 인계동 수제 레시피 개발</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6E5649]">핵심 원료</dt>
                <dd className="font-medium text-[#2C1A12]">유럽산 커버춰 &amp; 프랑스산 유크림 100%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6E5649]">무첨가 기준</dt>
                <dd className="font-medium text-[#2C1A12]">팜유·경화유·쇼트닝·합성보존제 0%</dd>
              </div>
            </dl>
          </article>
        </div>

        {/* Act 2: Four Uncompromising Principles as Typographic Hairline Ledger */}
        <div className="mt-16 sm:mt-20 pt-12 border-t border-[#2C1A12]/12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#87662A]">
                FOUR PRINCIPLES
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-[1.75rem] font-medium text-[#2C1A12]">
                타협 없는 4가지 원재료 및 제조 원칙
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5C4438]">
              원료 선정부터 커팅·포장까지 단 하나의 편법도 허용하지 않습니다.
            </p>
          </div>

          <div className="mt-8 border-y border-[#2C1A12]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2C1A12]/12">
            {BRAND_PRINCIPLES.map((principle) => (
              <div
                key={principle.number}
                className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#C5A059] tabular-nums">
                      {principle.number}
                    </span>
                    <span className="text-[11px] font-medium tracking-wider text-[#6E5649]">
                      {principle.subtitle}
                    </span>
                  </div>
                  <h4 className="mt-4 text-base sm:text-[17px] font-semibold text-[#2C1A12]">
                    {principle.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.72] text-[#4A3429]">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Act 3: Nocturnal Suwon Hwaseong Heritage Stage */}
        <article className="mt-16 sm:mt-20 bg-[#140A06] text-[#FAF6F0] border border-[#C5A059]/30 rounded-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-semibold tracking-[0.16em] text-[#C5A059]">
                    CHAPTER 02 · 파베도씨 화성 에디션
                  </span>
                  <span aria-hidden="true" className="text-[#C5A059]/60">·</span>
                  <span className="text-[#D7C9B8]">2026 수원문화재단 창제작 지원사업 선정작</span>
                </div>

                <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-[2.1rem] font-medium leading-[1.3] text-[#FAF6F0]">
                  수원화성의 전돌 축조미와
                  <br />
                  정조대왕의 서사를 한 상자에 담다
                </h3>

                <p className="mt-5 text-[15px] leading-[1.82] text-[#E6DDD1]/90 max-w-xl font-light">
                  ‘파베도씨 화성’은 유네스코 세계문화유산 수원화성의 유려한 벽돌 축조미와 정조대왕·의빈 성씨의 애틋한 서사에서 영감을 받아 탄생했습니다.
                  한국 고유의 건축 미학과 정교한 유러피안 가나슈 기법을 결합해 귀빈 선물 및 문화 기프트의 품격을 높인 시그니처 컬렉션입니다.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#FAF6F0]/12 flex flex-wrap items-center justify-between gap-4">
                <HwaseongMasonryMotif />
                <span className="text-xs tracking-[0.16em] text-[#C5A059] uppercase whitespace-nowrap shrink-0">
                  Suwon Heritage Edition
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#1E110B] relative min-h-[280px] sm:min-h-[340px] lg:min-h-full">
              <img
                src="/assets/aistudio/__________5d806eb1.jpg"
                alt="파베도씨 화성 다크·밀크·말차 3종 컬렉션 패키지"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140A06]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#140A06]/55 lg:via-transparent lg:to-transparent"
              />
              <p className="absolute bottom-4 left-5 right-5 text-xs text-[#E6DDD1]">
                파베도씨 화성 컬렉션 3종 (다크 · 밀크 · 말차)
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
