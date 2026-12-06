import { useState } from 'react';
import { Check, Coffee, ShoppingBag, Snowflake, Sparkles, ThermometerSun } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useSite } from '../contexts/SiteContext';
import { formatKRW } from '../utils/media';

interface ThermalStage {
  id: string;
  temp: string;
  stepLabel: string;
  title: string;
  textureNote: string;
  description: string;
  fillPercent: number;
  iconType: 'cold' | 'rest' | 'melt';
}

const THERMAL_STAGES: ThermalStage[] = [
  {
    id: 'cold',
    temp: '-18℃ ~ 4℃',
    stepLabel: 'STAGE 01 · 보관 상태',
    title: '보존제 없는 순수 생초콜릿의 맑은 결정',
    textureNote: '탄력 있는 밀도와 선명한 커팅 엣지',
    description:
      '보존제와 경화유를 넣지 않은 생초콜릿이므로 수령 즉시 냉동(-18℃ 내외) 보관하시다, 드시기 하루 전 냉장(0~5℃)으로 옮겨 천천히 해동하시면 본연의 풍미가 가장 안정적으로 유지됩니다.',
    fillPercent: 28,
    iconType: 'cold',
  },
  {
    id: 'rest',
    temp: '18℃ · 10~15분',
    stepLabel: 'STAGE 02 · 실온 휴지',
    title: '가나슈 표면이 숨 쉬기 시작하는 기다림의 시간',
    textureNote: '촉촉하게 풀리는 생크림과 카카오버터의 밸런스',
    description:
      '드시기 10~15분 전 냉장고에서 꺼내 실온에 잠시 두세요. 차갑게 응고되어 있던 프랑스산 동물성 유크림과 카카오버터가 부드럽게 풀리며 손끝의 포크가 매끄럽게 들어가는 상태가 됩니다.',
    fillPercent: 64,
    iconType: 'rest',
  },
  {
    id: 'melt',
    temp: '32℃ · 멜팅 포인트',
    stepLabel: 'STAGE 03 · 혀끝의 완성',
    title: '체온과 맞닿는 순간 실크처럼 녹아내리는 100% 카카오버터',
    textureNote: '끈적임이나 미끌거림 없이 맑게 사라지는 여운',
    description:
      '사람의 체온(36.5℃)보다 살짝 낮은 32~34℃에서 녹는 순수 카카오버터의 특성 덕분에, 씹지 않고 혀 위에서 천천히 굴려 음미하시면 진한 카카오·우유·말차의 향이 겹겹이 피어오릅니다.',
    fillPercent: 100,
    iconType: 'melt',
  },
];

interface FlavorProfile {
  id: 'dark' | 'milk' | 'matcha';
  productId: string;
  label: string;
  englishLabel: string;
  origin: string;
  image: string;
  imageAlt: string;
  openingNote: string;
  midNote: string;
  finishNote: string;
  pairing: string;
  swatchHex: string;
}

const FLAVOR_PROFILES: FlavorProfile[] = [
  {
    id: 'dark',
    productId: 'pave-classic-dark',
    label: '다크 카카오',
    englishLabel: 'Classic & Hwaseong Dark',
    origin: '벨기에산 다크 커버춰 · 프랑스산 유기농 코코아 파우더',
    image: '/assets/aistudio/______2e6af6c6.png',
    imageAlt: '벨기에산 다크 가나슈 단면 클로즈업',
    openingNote: '유기농 코코아 파우더의 드라이하고 맑은 쌉싸름함',
    midNote: '벨벳처럼 묵직하게 퍼지는 다크 가나슈의 깊은 바디감',
    finishNote: '입안을 조이지 않고 산뜻하게 떨어지는 100% 카카오버터 여운',
    pairing: '따뜻한 아메리카노 · 에스프레소 · 피트 향 적은 싱글몰트 위스키',
    swatchHex: '#3B2318',
  },
  {
    id: 'milk',
    productId: 'pave-classic-milk',
    label: '크리미 밀크',
    englishLabel: 'Classic & Hwaseong Milk',
    origin: '프랑스산·벨기에산 밀크 커버춰 · 프랑스산 생크림 100%',
    image: '/assets/aistudio/______48761c0d.png',
    imageAlt: '따뜻한 커피와 페어링된 파베도씨 생초콜릿',
    openingNote: '프랑스산 유크림이 전하는 고소하고 은은한 카라멜 노트의 첫인상',
    midNote: '설탕의 자극적인 단맛 없이 입안을 포근하게 감싸는 크리미한 결',
    finishNote: '밀크티와 마셨을 때 더욱 화사해지는 깨끗하고 부드러운 뒷맛',
    pairing: '얼그레이 · 다즐링 홍차 · 로스팅 강도가 부드러운 카페라떼',
    swatchHex: '#7A5238',
  },
  {
    id: 'matcha',
    productId: 'pave-classic-matcha',
    label: '유기농 말차',
    englishLabel: 'Classic & Hwaseong Matcha',
    origin: '이탈리아산 화이트 커버춰 · 제주·보성 유기농 말차',
    image: '/assets/aistudio/______871f9b82.png',
    imageAlt: '제주·보성 유기농 말차 파베초콜릿 단면',
    openingNote: '향료 없이 다원 찻잎 그대로 낸 신선하고 푸른 첫 향기',
    midNote: '화이트 카카오버터와 말차의 감칠맛이 어우러지는 진한 밀도',
    finishNote: '차갑게 즐겨도 실온 휴지 후에도 선명하게 남는 찻잎의 청량함',
    pairing: '구수한 호지차 · 우롱차 · 깔끔한 산미의 핸드드립 커피',
    swatchHex: '#4E6B42',
  },
];

const COLD_CHAIN_STAGES = [
  {
    code: '01',
    title: '수제 생산 및 저온 숙성',
    detail: '100% 카카오버터 가나슈를 저온에서 안정화한 뒤 정교하게 수제 커팅 및 파우더 마감합니다.',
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
  const { managedProducts } = useSite();
  const { addToCart } = useCart();

  const [activeStageId, setActiveStageId] = useState<string>('melt');
  const [activeFlavorId, setActiveFlavorId] = useState<'dark' | 'milk' | 'matcha'>('dark');
  const [addedFlavorId, setAddedFlavorId] = useState<string | null>(null);

  const activeStage =
    THERMAL_STAGES.find((s) => s.id === activeStageId) ?? THERMAL_STAGES[2];
  const activeFlavor =
    FLAVOR_PROFILES.find((f) => f.id === activeFlavorId) ?? FLAVOR_PROFILES[0];

  const linkedProduct = managedProducts.find((p) => p.id === activeFlavor.productId);

  const handleQuickAddFlavor = () => {
    if (!linkedProduct) return;
    addToCart(linkedProduct.id, 1);
    setAddedFlavorId(linkedProduct.id);
    setTimeout(() => {
      setAddedFlavorId((curr) => (curr === linkedProduct.id ? null : curr));
    }, 1500);
  };

  return (
    <section
      id="guide"
      className="bg-[#FAF6F0] py-18 sm:py-24 lg:py-28 border-b border-[#2C1A12]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2C1A12]/12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#87662A]">
              THE 32℃ MELTING RITUAL
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-medium leading-[1.25] text-[#2C1A12]">
              온도에 따라 피어나는 생초콜릿의 결
            </h2>
          </div>
          <p className="text-sm text-[#4A3429] max-w-md leading-relaxed">
            경화유가 들어있지 않아 온도에 섬세하게 반응합니다. 아래 단계와 풍미 노트를 눌러 가장 이상적인 파베도씨의 순간을 미리 살펴보세요.
          </p>
        </div>

        {/* Part 1: Interactive 3-Stage Temperature & Melting Journey */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Temperature Selector Steps */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-[#2C1A12]/12 border-y border-[#2C1A12]/12">
            {THERMAL_STAGES.map((stage) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  aria-pressed={isSelected}
                  className={`group text-left py-5 px-4 transition-colors duration-200 cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected ? 'bg-[#F3ECE2]' : 'hover:bg-[#F3ECE2]/55'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#87662A]">
                      <span>{stage.stepLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums text-[#2C1A12]">{stage.temp}</span>
                    </div>
                    <p
                      className={`mt-1.5 text-base font-semibold transition-colors ${
                        isSelected ? 'text-[#2C1A12]' : 'text-[#4A3429] group-hover:text-[#2C1A12]'
                      }`}
                    >
                      {stage.title}
                    </p>
                    <p className="mt-1 text-xs text-[#6E5649]">{stage.textureNote}</p>
                  </div>
                  <span
                    className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 transition-colors ${
                      isSelected ? 'bg-[#C5A059]' : 'bg-[#2C1A12]/15'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Interactive Melting Detail Card */}
          <div className="lg:col-span-7 bg-[#140A06] text-[#FAF6F0] border border-[#C5A059]/30 rounded-sm p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#FAF6F0]/12">
                <span className="text-xs font-semibold tracking-[0.16em] text-[#C5A059]">
                  {activeStage.stepLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FAF6F0] tabular-nums">
                  {activeStage.iconType === 'cold' && <Snowflake className="h-4 w-4 text-[#C5A059]" />}
                  {activeStage.iconType === 'rest' && <ThermometerSun className="h-4 w-4 text-[#C5A059]" />}
                  {activeStage.iconType === 'melt' && <Sparkles className="h-4 w-4 text-[#C5A059]" />}
                  <span>{activeStage.temp}</span>
                </span>
              </div>

              <h3 className="mt-6 font-[family-name:var(--font-display)] text-2xl sm:text-[1.75rem] font-medium leading-snug text-[#FAF6F0]">
                {activeStage.title}
              </h3>

              <p className="mt-4 text-sm sm:text-[15px] leading-[1.82] text-[#E6DDD1]/90 font-light">
                {activeStage.description}
              </p>
            </div>

            {/* Melting Texture Meter */}
            <div className="mt-8 pt-6 border-t border-[#FAF6F0]/12">
              <div className="flex items-center justify-between text-xs text-[#D7C9B8] mb-2">
                <span>가나슈 멜팅 지수</span>
                <span className="text-[#C5A059] font-medium">{activeStage.textureNote}</span>
              </div>
              <div className="h-1.5 w-full bg-[#FAF6F0]/12 overflow-hidden">
                <div
                  className="h-full bg-[#C5A059] transition-all duration-500 ease-out"
                  style={{ width: `${activeStage.fillPercent}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-[#B6A596] tabular-nums">
                <span>-18℃ 냉동 보관</span>
                <span>0~5℃ 냉장</span>
                <span>18℃ 실온 10분</span>
                <span>32℃ 멜팅</span>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Interactive Flavor Profile & Pairing Sommelier */}
        <div className="mt-14 sm:mt-16 bg-[#F3ECE2] border border-[#2C1A12]/12 rounded-sm p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#2C1A12]/10">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#87662A]">
                TASTING SOMMELIER
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#2C1A12]">
                플레이버별 테이스팅 노트 &amp; 추천 페어링
              </h3>
            </div>

            {/* Segmented Flavor Tabs */}
            <div
              role="tablist"
              aria-label="테이스팅 플레이버 선택"
              className="flex flex-wrap items-center gap-1.5 bg-[#FAF6F0] p-1 border border-[#2C1A12]/10 rounded-sm self-start md:self-auto"
            >
              {FLAVOR_PROFILES.map((flavor) => {
                const isSelected = flavor.id === activeFlavor.id;
                return (
                  <button
                    key={flavor.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFlavorId(flavor.id)}
                    className={`inline-flex min-h-[38px] items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#2C1A12] text-[#FAF6F0]'
                        : 'text-[#4A3429] hover:text-[#2C1A12] hover:bg-[#2C1A12]/5'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-[#FAF6F0]/40"
                      style={{ backgroundColor: flavor.swatchHex }}
                      aria-hidden="true"
                    />
                    <span>{flavor.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#2C1A12]/12 bg-[#1E110B]">
                <img
                  src={activeFlavor.image}
                  alt={activeFlavor.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div>
                <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.14em] text-[#87662A]">
                  {activeFlavor.englishLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#2C1A12]">{activeFlavor.origin}</p>
              </div>

              <dl className="divide-y divide-[#2C1A12]/10 border-y border-[#2C1A12]/10 text-xs sm:text-[13px]">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                  <dt className="font-semibold text-[#87662A]">첫맛 (Top)</dt>
                  <dd className="sm:col-span-3 text-[#2C1A12]">{activeFlavor.openingNote}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                  <dt className="font-semibold text-[#87662A]">중반 (Heart)</dt>
                  <dd className="sm:col-span-3 text-[#2C1A12]">{activeFlavor.midNote}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                  <dt className="font-semibold text-[#87662A]">여운 (Finish)</dt>
                  <dd className="sm:col-span-3 text-[#2C1A12]">{activeFlavor.finishNote}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                  <dt className="font-semibold text-[#87662A] flex items-center gap-1.5">
                    <Coffee className="h-3.5 w-3.5" />
                    <span>추천 페어링</span>
                  </dt>
                  <dd className="sm:col-span-3 font-medium text-[#2C1A12]">{activeFlavor.pairing}</dd>
                </div>
              </dl>

              {linkedProduct && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div>
                    <p className="text-xs font-semibold text-[#2C1A12]">{linkedProduct.name}</p>
                    {linkedProduct.showPrice && linkedProduct.priceKRW && (
                      <p className="text-xs text-[#87662A] font-semibold tabular-nums">
                        {formatKRW(linkedProduct.priceKRW)} · 20구
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickAddFlavor}
                    className="inline-flex min-h-[42px] items-center gap-2 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] px-5 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {addedFlavorId === linkedProduct.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>장바구니에 담겼습니다</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>이 플레이버 장바구니 담기</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Part 3: Cold-Chain Delivery Process */}
        <div className="mt-12 bg-[#1E110B] text-[#FAF6F0] border border-[#C5A059]/30 rounded-sm p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#FAF6F0]/12">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059]">
                COLD-CHAIN LOGISTICS
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-medium text-[#FAF6F0]">
                신선 콜드체인 배송 프로세스
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#E6DDD1] max-w-md">
              출고 시 전용 스티로폼 박스에 아이스팩을 동봉하여 녹음 없이 신선한 상태로 전달합니다.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#FAF6F0]/12">
            {COLD_CHAIN_STAGES.map((stage) => (
              <div
                key={stage.code}
                className="pt-5 first:pt-0 md:pt-0 md:pl-6 first:md:pl-0 flex flex-col"
              >
                <span className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#C5A059] tabular-nums">
                  {stage.code}
                </span>
                <h4 className="mt-2 text-base font-semibold text-[#FAF6F0]">
                  {stage.title}
                </h4>
                <p className="mt-2 text-sm leading-[1.7] text-[#D7C9B8]">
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
