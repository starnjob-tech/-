import { TASTING_STEPS } from '../data/products';

const COLD_CHAIN_STAGES = [
  {
    code: '01',
    title: '수제 생산 및 저온 숙성',
    detail: '100% 카카오버터 가나슈를 저온에서 안정화한 뒤 정교하게 커팅 및 파우더 마감합니다.',
  },
  {
    code: '02',
    title: '전용 스티로폼 박스 & 아이스팩 동봉',
    detail: '출고 시 외부 열기를 차단하는 전용 스티로폼 박스에 아이스팩을 함께 동봉해 이중 밀봉합니다.',
  },
  {
    code: '03',
    title: '녹음 없는 신선 콜드체인 전달',
    detail: '생초콜릿 본연의 모양과 부드러운 식감이 유지된 상태로 고객과 거래처에 안전하게 도착합니다.',
  },
];

export function GuideSection() {
  return (
    <section
      id="guide"
      className="bg-[#FAF6F0] py-16 sm:py-20 lg:py-24 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Part 1: 3-Step Tasting Guide */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#87662A]">
            TASTING & STORAGE GUIDE
          </p>
          <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold leading-snug text-[#2C1A12]">
            가장 맛있게 즐기는 법 &amp;
            <br className="sm:hidden" />{' '}
            신선배송 안내
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#4A3429]">
            경화유와 보존제가 전혀 들어가지 않은 생초콜릿이기에 온도에 섬세하게 반응합니다. 세 가지 테이스팅 순서로 파베도씨의 가장 이상적인 멜팅 포인트를 경험해 보세요.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {TASTING_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-[#FFFFFF] border border-[#2C1A12]/10 rounded-sm p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#2C1A12]/8">
                  <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.14em] text-[#87662A] tabular-nums">
                    {item.step}
                  </span>
                  <span className="text-xs font-semibold text-[#2C1A12] tabular-nums">
                    {item.metric}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#2C1A12]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.7] text-[#4A3429]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Part 2: Cold-Chain Delivery Process */}
        <div className="mt-12 bg-[#2C1A12] text-[#FAF6F0] border border-[#C5A059]/30 rounded-sm p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#FAF6F0]/12">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C5A059]">
                COLD-CHAIN LOGISTICS
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#FAF6F0]">
                신선 콜드체인 배송 프로세스
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#E6DDD1] max-w-md">
              출고 시 전용 스티로폼 박스에 아이스팩을 동봉하여 녹음 없이 신선한 상태로 전달합니다.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {COLD_CHAIN_STAGES.map((stage) => (
              <div key={stage.code} className="flex flex-col">
                <span className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#C5A059] tabular-nums">
                  {stage.code}
                </span>
                <h4 className="mt-2 text-base font-semibold text-[#FAF6F0]">
                  {stage.title}
                </h4>
                <p className="mt-2 text-sm leading-[1.68] text-[#D7C9B8]">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
