import { BRAND_PRINCIPLES } from '../data/products';

function HwaseongMasonryMotif() {
  return (
    <svg
      viewBox="0 0 240 64"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[220px] h-auto text-[#C5A059]"
    >
      {/* Subtle architectural brick masonry & gate roof contour inspired by Suwon Hwaseong */}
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
    <section id="heritage" className="bg-[#FAF6F0] py-16 sm:py-20 lg:py-24 border-b border-[#2C1A12]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#87662A]">
            BRAND STORY & HERITAGE
          </p>
          <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold leading-snug text-[#2C1A12]">
            타협 없는 원재료로 빚어낸
            <br className="sm:hidden" />{' '}
            파베도씨의 시작과 철학
          </h2>
        </div>

        {/* Two-part Brand Origin & Hwaseong Edition Narrative */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <article className="lg:col-span-6 bg-[#F3ECE2] border border-[#2C1A12]/10 rounded-sm p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold tracking-[0.12em] text-[#87662A]">
                01 · 파베도씨의 유래
              </span>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#2C1A12]">
                2020년 수원 인계동에서
                <br className="sm:hidden" />{' '}
                시작된 수제 가나슈
              </h3>
              <p className="mt-4 text-[15px] leading-[1.75] text-[#3F2B21]">
                파베도씨는 2020년 수원 인계동의 작은 디저트 카페에서 직접 연구하고 개발한 수제 가나슈 레시피에서 출발했습니다. 화려한 기교나 첨가물에 기대지 않고, 오직 초콜릿 본연의 깊고 매끄러운 풍미 하나에만 집중하기 위해 탄생한 프리미엄 파베초콜릿 전문 브랜드입니다.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#2C1A12]/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C4438]">
              <span>2020년 레시피 개발</span>
              <span aria-hidden="true">·</span>
              <span>수제 생초콜릿 전문</span>
              <span aria-hidden="true">·</span>
              <span>첨가물 무첨가 원칙</span>
            </div>
          </article>

          <article className="lg:col-span-6 bg-[#2C1A12] text-[#FAF6F0] border border-[#C5A059]/30 rounded-sm p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-[0.12em] text-[#C5A059]">
                  02 · 파베도씨 화성 에디션
                </span>
                <span className="text-xs text-[#E6DDD1]/85">
                  2026 수원문화재단 창제작 지원사업 선정작
                </span>
              </div>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#FAF6F0]">
                수원화성의 축조미와
                <br className="sm:hidden" />{' '}
                정조대왕의 서사를 담다
              </h3>
              <p className="mt-4 text-[15px] leading-[1.75] text-[#E6DDD1]">
                ‘파베도씨 화성’은 유네스코 세계문화유산 수원화성의 유려한 벽돌 축조미와 정조대왕·의빈 성씨의 애틋한 서사에서 영감을 받아 탄생했습니다. 한국 고유의 미학과 정교한 유러피안 가나슈 기법을 결합해 귀빈 선물 및 문화 기프트의 품격을 높인 시그니처 컬렉션입니다.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#FAF6F0]/12 flex items-center justify-between gap-4">
              <HwaseongMasonryMotif />
              <span className="text-xs text-[#C5A059] whitespace-nowrap shrink-0">
                Heritage Edition
              </span>
            </div>
          </article>
        </div>

        {/* Four Uncompromising Ingredient & Hygiene Principles */}
        <div className="mt-14 sm:mt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-[#2C1A12]/12">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#87662A]">
                FOUR PRINCIPLES
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#2C1A12]">
                타협 없는 4가지 원재료 및 제조 원칙
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5C4438]">
              원료 선정부터 커팅·포장까지 단 하나의 편법도 허용하지 않습니다.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {BRAND_PRINCIPLES.map((principle) => (
              <div
                key={principle.number}
                className="bg-[#FFFFFF] border border-[#2C1A12]/10 rounded-sm p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#C5A059] tabular-nums">
                      {principle.number}
                    </span>
                    <span className="text-[11px] font-medium tracking-wider text-[#6E5649]">
                      {principle.subtitle}
                    </span>
                  </div>
                  <h4 className="mt-4 text-base sm:text-[17px] font-semibold text-[#2C1A12]">
                    {principle.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.68] text-[#4A3429]">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
