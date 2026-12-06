export enum ProductCategory {
  CLASSIC = 'CLASSIC',
  HWASEONG = 'HWASEONG',
  GIFT_ACCESSORY = 'GIFT_ACCESSORY',
}

export type CategoryFilter = 'ALL' | ProductCategory;

export type VisualVariant = 'photo' | 'ribbon-vector' | 'icepack-vector';

export interface Product {
  id: string;
  sku: string;
  category: ProductCategory;
  categoryLabel: string;
  editionLabel: string;
  name: string;
  englishName: string;
  packageSpec: string;
  shortDescription: string;
  fullDescription: string;
  ingredientsSummary: string;
  originDetails: string[];
  storageTip: string;
  tastingTip: string;
  pairingNote: string;
  imageUrl?: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  visualVariant: VisualVariant;
  isHwaseongEdition: boolean;
  flavorTone: 'dark' | 'milk' | 'matcha' | 'accessory';
  // Reserved fields for future online checkout & admin inventory management
  inquiryOnly: boolean;
  priceKRW?: number;
  showPrice?: boolean;
  isFeatured?: boolean;
}

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: '/assets/aistudio/_____a27445fd.jpg',
    alt: '파베도씨 화성 밀크 에디션과 전용 보냉 쇼핑백 기프트 세트',
    caption: '파베도씨 화성 에디션 · 전용 보냉 쇼핑백',
  },
  {
    src: '/assets/aistudio/__________5d806eb1.jpg',
    alt: '파베도씨 화성 다크·밀크·말차 3종 컬렉션',
    caption: '파베도씨 화성 컬렉션 3종 (다크 · 밀크 · 말차)',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_xjbmr0xjbmr0xjbm-Photoroom_9e8d485e.png',
    alt: '수원화성의 야경과 함께 연출된 파베도씨 화성 다크 20구',
    caption: '수원화성의 미학을 담은 시그니처 기프트',
  },
  {
    src: '/assets/aistudio/______871f9b82.png',
    alt: '제주·보성 유기농 말차로 만든 파베도씨 말차 파베초콜릿',
    caption: '제주·보성 유기농 말차 가나슈',
  },
  {
    src: '/assets/aistudio/______48761c0d.png',
    alt: '따뜻한 아메리카노와 페어링한 파베도씨 수제 생초콜릿',
    caption: '커피·홍차·위스키와 어울리는 멜팅 포인트',
  },
  {
    src: '/assets/aistudio/______2e6af6c6.png',
    alt: '100% 카카오버터 파베도씨 다크 가나슈 단면',
    caption: '100% 카카오버터 · 팜유 및 경화유 0%',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_66v7pr66v7pr66v7_no-watermark_b276e220.png',
    alt: '파베도씨 클래식 밀크 20구 박스와 전용 보냉 쇼핑백',
    caption: '파베도씨 클래식 밀크 · 기프트 패키지',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_i68cv4i68cv4i68c_no-watermark_6badb398.png',
    alt: '파베도씨 클래식 말차 20구 박스와 전용 보냉 쇼핑백',
    caption: '파베도씨 클래식 말차 · 기프트 패키지',
  },
  {
    src: '/assets/aistudio/Generated_Image_March_24__2026_-_7_03PM_7362dab5.jpg',
    alt: '정갈하게 커팅된 파베도씨 다크 파베초콜릿 20구 트레이',
    caption: '정교하게 수제 커팅된 20구 생초콜릿',
  },
];

export const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'ALL', label: '전체보기' },
  { id: ProductCategory.CLASSIC, label: '파베도씨 클래식' },
  { id: ProductCategory.HWASEONG, label: '파베도씨 화성' },
  { id: ProductCategory.GIFT_ACCESSORY, label: '기프트 용품' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'pave-classic-dark',
    sku: 'PVD-CL-001',
    category: ProductCategory.CLASSIC,
    categoryLabel: '파베도씨 클래식',
    editionLabel: '20구 · 다크 카카오',
    name: '파베도씨 다크 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Classic Dark Pavé',
    packageSpec: '박스당 20구 (개별 커팅 가나슈) · 전용 픽 동봉',
    shortDescription:
      '벨기에산 다크 커버춰와 프랑스산 유기농 코코아 파우더가 어우러진 깊고 묵직한 카카오 본연의 풍미.',
    fullDescription:
      '100% 순수 카카오버터 기반의 벨기에산 다크 커버춰에 프랑스산 동물성 유크림을 황금 비율로 유화시켜 입안에서 천천히 녹아내리는 정통 다크 가나슈입니다. 겉면을 감싼 프랑스산 유기농 코코아 파우더가 첫 맛의 쌉싸름한 여운을 선명하게 열어줍니다.',
    ingredientsSummary: '벨기에산 다크 커버춰(카카오버터 100%), 프랑스산 동물성 생크림, 프랑스산 유기농 코코아 파우더',
    originDetails: [
      '벨기에산 다크 커버춰 (팜유·경화유·보존제 0%)',
      '프랑스산 동물성 유크림 100%',
      '프랑스산 유기농 코코아 파우더 마감',
    ],
    storageTip: '수령 즉시 0~5℃ 냉장 보관 (제조일로부터 냉장 14일 이내 섭취 권장)',
    tastingTip: '냉장고에서 꺼낸 후 실온에서 10~15분 휴지시키면 가나슈가 가장 부드럽게 녹아내립니다.',
    pairingNote: '따뜻한 아메리카노, 에스프레소, 싱글몰트 위스키',
    imageUrl: '/assets/aistudio/Generated_Image_January_14__2026_-_9_33AM_a51d8d1f.png',
    imageAlt: '파베도씨 다크 파베초콜릿 20구 기프트 박스',
    imageFit: 'contain',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'dark',
    inquiryOnly: true,
    priceKRW: 25000,
    showPrice: true,
    isFeatured: true,
  },
  {
    id: 'pave-classic-milk',
    sku: 'PVD-CL-002',
    category: ProductCategory.CLASSIC,
    categoryLabel: '파베도씨 클래식',
    editionLabel: '20구 · 크리미 밀크',
    name: '파베도씨 밀크 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Classic Milk Pavé',
    packageSpec: '박스당 20구 (개별 커팅 가나슈) · 전용 픽 동봉',
    shortDescription:
      '프랑스산 밀크 커버춰와 생크림의 황금 비율로 부드럽고 크리미한 달콤함을 구현한 클래식 라인.',
    fullDescription:
      '프랑스산 프리미엄 밀크 커버춰의 고소한 카라멜 노트와 신선한 유크림이 조화를 이루어 남녀노소 누구나 편안하게 즐길 수 있는 시그니처 밀크 파베입니다. 인위적인 단맛 없이 깨끗하게 떨어지는 뒷맛이 특징입니다.',
    ingredientsSummary: '프랑스산 밀크 커버춰(카카오버터 100%), 프랑스산 동물성 생크림, 코코아 파우더',
    originDetails: [
      '프랑스산 밀크 커버춰 (식물성 크림·쇼트닝 무첨가)',
      '프랑스산 동물성 유크림 100%',
      '벨벳 질감의 부드러운 코코아 파우더',
    ],
    storageTip: '수령 즉시 0~5℃ 냉장 보관 (밀폐 보관 시 풍미 유지)',
    tastingTip: '섭취 10분 전 실온에 두면 생크림과 밀크 카카오버터의 크리미함이 극대화됩니다.',
    pairingNote: '얼그레이·다즐링 홍차, 부드러운 카페라떼',
    imageUrl: '/assets/aistudio/Generated_Image_January_14__2026_-_9_10AM_11def0bf.png',
    imageAlt: '파베도씨 밀크 파베초콜릿 20구 기프트 박스',
    imageFit: 'contain',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'milk',
    inquiryOnly: true,
    priceKRW: 25000,
    showPrice: true,
    isFeatured: true,
  },
  {
    id: 'pave-classic-matcha',
    sku: 'PVD-CL-003',
    category: ProductCategory.CLASSIC,
    categoryLabel: '파베도씨 클래식',
    editionLabel: '20구 · 유기농 말차',
    name: '파베도씨 말차 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Classic Matcha Pavé',
    packageSpec: '박스당 20구 (개별 커팅 가나슈) · 전용 픽 동봉',
    shortDescription:
      '이탈리아산 화이트 커버춰 베이스에 제주·보성 유기농 말차를 더해 쌉싸름하고 향긋한 여운이 돋보이는 라인.',
    fullDescription:
      '향료를 일절 쓰지 않고 제주 및 보성 다원에서 수확한 최고급 국내산 유기농 말차를 듬뿍 블렌딩했습니다. 이탈리아산 100% 카카오버터 화이트 커버춰가 말차 특유의 깊은 감칠맛과 청량한 쌉싸름함을 감싸 안습니다.',
    ingredientsSummary: '이탈리아산 화이트 커버춰(카카오버터 100%), 제주·보성산 유기농 말차, 프랑스산 유크림',
    originDetails: [
      '이탈리아산 100% 카카오버터 화이트 커버춰',
      '제주·보성 국내산 유기농 말차 (합성 향료·색소 0%)',
      '프랑스산 동물성 생크림 배합',
    ],
    storageTip: '빛과 열을 피해 0~5℃ 냉장 보관 (말차의 선명한 색감 유지)',
    tastingTip: '차갑게 즐기면 깔끔한 찻잎의 풍미가, 10분 실온 휴지 후에는 깊은 멜팅 식감이 살아납니다.',
    pairingNote: '따뜻한 호지차, 우롱차, 깔끔한 드립 커피',
    imageUrl: '/assets/aistudio/Generated_Image_January_14__2026_-_9_39AM_7d0cf2a1.png',
    imageAlt: '파베도씨 말차 파베초콜릿 20구 기프트 박스',
    imageFit: 'contain',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'matcha',
    inquiryOnly: true,
    priceKRW: 26000,
    showPrice: true,
    isFeatured: true,
  },
  {
    id: 'pave-hwaseong-dark',
    sku: 'PVD-HS-001',
    category: ProductCategory.HWASEONG,
    categoryLabel: '파베도씨 화성',
    editionLabel: '20구 · 화성 헤리티지 다크',
    name: '파베도씨 화성 다크 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Hwaseong Dark Edition',
    packageSpec: '화성 시그니처 패키지 · 박스당 20구 · 스토리 리플릿 포함',
    shortDescription:
      '벨기에산 다크 커버춰와 프랑스산 유기농 코코아 파우더가 어우러진 깊고 묵직한 카카오 본연의 풍미.',
    fullDescription:
      '2026 수원문화재단 창제작 지원사업 선정작인 ‘파베도씨 화성’ 컬렉션의 대표 다크 에디션입니다. 수원화성의 유려한 벽돌 축조미와 정조대왕·의빈 성씨의 서사를 담은 전용 금박 패키지에 벨기에산 다크 커버춰 가나슈 20구를 정갈하게 담았습니다.',
    ingredientsSummary: '벨기에산 다크 커버춰(카카오버터 100%), 프랑스산 동물성 생크림, 프랑스산 유기농 코코아 파우더',
    originDetails: [
      '2026 수원문화재단 창제작 지원사업 선정 디자인 패키지',
      '벨기에산 다크 커버춰 100% 카카오버터',
      '프랑스산 동물성 유크림 & 유기농 코코아 파우더',
    ],
    storageTip: '0~5℃ 냉장 보관 (귀빈 선물·기업 답례품 시 보냉백 병행 권장)',
    tastingTip: '섭취 10~15분 전 실온 휴지 후 전용 픽으로 천천히 음미하시기 바랍니다.',
    pairingNote: '깊은 바디감의 아메리카노, 아쌈 홍차, 숙성 위스키',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_8lftf48lftf48lft-Photoroom_f67dbfcb.png',
    imageAlt: '파베도씨 화성 다크 파베초콜릿 20구 기프트 박스',
    imageFit: 'cover',
    visualVariant: 'photo',
    isHwaseongEdition: true,
    flavorTone: 'dark',
    inquiryOnly: true,
    priceKRW: 29000,
    showPrice: true,
    isFeatured: true,
  },
  {
    id: 'pave-hwaseong-milk',
    sku: 'PVD-HS-002',
    category: ProductCategory.HWASEONG,
    categoryLabel: '파베도씨 화성',
    editionLabel: '20구 · 화성 헤리티지 밀크',
    name: '파베도씨 화성 밀크 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Hwaseong Milk Edition',
    packageSpec: '화성 시그니처 패키지 · 박스당 20구 · 스토리 리플릿 포함',
    shortDescription:
      '벨기에산 밀크 커버춰와 생크림의 황금 비율로 부드럽고 크리미한 달콤함을 구현한 클래식 라인.',
    fullDescription:
      '정조대왕의 지극한 효심과 따뜻한 서사를 부드러운 밀크 가나슈로 표현한 화성 에디션입니다. 벨기에산 밀크 커버춰와 프랑스산 유크림이 만들어내는 포근하고 깊은 풍미를 수원화성 헤리티지 기프트 박스에 담아 전합니다.',
    ingredientsSummary: '벨기에산 밀크 커버춰(카카오버터 100%), 프랑스산 동물성 생크림, 코코아 파우더',
    originDetails: [
      '수원화성 전돌 축조 문양 시그니처 기프트 패키지',
      '벨기에산 프리미엄 밀크 커버춰 100%',
      '프랑스산 동물성 유크림 배합 (보존제 0%)',
    ],
    storageTip: '0~5℃ 냉장 보관 (실온 장시간 노출 주의)',
    tastingTip: '실온에서 10분 정도 두어 표면이 촉촉해질 때 가장 부드럽게 녹습니다.',
    pairingNote: '밀크티, 카푸치노, 로스티드 우롱차',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_ljc2vrljc2vrljc2__1_-Photoroom_42dfce2c.png',
    imageAlt: '파베도씨 화성 밀크 파베초콜릿 20구 기프트 박스',
    imageFit: 'cover',
    visualVariant: 'photo',
    isHwaseongEdition: true,
    flavorTone: 'milk',
    inquiryOnly: true,
    priceKRW: 29000,
    showPrice: true,
    isFeatured: false,
  },
  {
    id: 'pave-hwaseong-matcha',
    sku: 'PVD-HS-003',
    category: ProductCategory.HWASEONG,
    categoryLabel: '파베도씨 화성',
    editionLabel: '20구 · 화성 헤리티지 말차',
    name: '파베도씨 화성 말차 파베초콜릿 (20구)',
    englishName: 'PAVEDOSSI Hwaseong Matcha Edition',
    packageSpec: '화성 시그니처 패키지 · 박스당 20구 · 스토리 리플릿 포함',
    shortDescription:
      '이탈리아산 화이트 커버춰 베이스에 제주·보성 유기농 말차를 더해 쌉싸름하고 향긋한 여운이 돋보이는 라인.',
    fullDescription:
      '한국 고유의 찻잎 향과 유러피안 가나슈 기법이 만난 ‘파베도씨 화성’ 말차 에디션입니다. 제주·보성 유기농 말차의 고결한 녹빛과 이탈리아산 화이트 커버춰의 깊은 여운을 전통미가 깃든 선물 상자에 담았습니다.',
    ingredientsSummary: '이탈리아산 화이트 커버춰(카카오버터 100%), 제주·보성산 유기농 말차, 프랑스산 유크림',
    originDetails: [
      '수원화성 시그니처 패키지 & 브랜드 스토리 카드 동봉',
      '이탈리아산 화이트 커버춰 100% 카카오버터',
      '국내산 제주·보성 유기농 말차 블렌딩',
    ],
    storageTip: '직사광선을 피하고 0~5℃ 냉장 보관',
    tastingTip: '식후 다과나 VIP 티타임 시 차가운 상태 또는 10분 휴지 후 서빙을 추천합니다.',
    pairingNote: '한국 전통 녹차, 백차, 깔끔한 블랙 커피',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_1zoioa1zoioa1zoi-Photoroom_6fc8dde0.png',
    imageAlt: '파베도씨 화성 말차 파베초콜릿 20구 기프트 박스',
    imageFit: 'cover',
    visualVariant: 'photo',
    isHwaseongEdition: true,
    flavorTone: 'matcha',
    inquiryOnly: true,
    priceKRW: 30000,
    showPrice: true,
    isFeatured: false,
  },
  {
    id: 'gift-cooler-bag',
    sku: 'PVD-GF-001',
    category: ProductCategory.GIFT_ACCESSORY,
    categoryLabel: '기프트 용품',
    editionLabel: '보냉 3~4시간 · 전용 패키지',
    name: '파베도씨 보냉 쇼핑백',
    englishName: 'PAVEDOSSI Insulated Gift Cooler Bag',
    packageSpec: '보냉 지속 3~4시간 · 고급 화이트 단열 보냉 소재',
    shortDescription: '보냉 효과 3~4시간. 고급 소재로 제작.',
    fullDescription:
      '생초콜릿의 적정 온도를 이동 중에도 안정적으로 지켜주는 파베도씨 전용 프리미엄 보냉 쇼핑백입니다. 화사한 화이트 단열 원단 위에 골드 로고 포인트를 더해 격식 있는 선물 및 기업 행사 전달용으로 손색이 없습니다.',
    ingredientsSummary: '고밀도 단열 외피 원단 + 고효율 내부 보냉 라이닝',
    originDetails: [
      '이동 시 약 3~4시간 안정적인 보냉 효과 유지',
      '파베도씨 20구 박스 다수 수납 가능한 여유 있는 규격',
      '구김이 적고 품격 있는 화이트 & 골드 로고 마감',
    ],
    storageTip: '재사용 가능한 다회용 보냉 백으로 사용 후 건조하여 보관해 주세요.',
    tastingTip: '장거리 이동 선물 시 아이스팩과 함께 사용하시면 보냉 지속 시간이 더욱 늘어납니다.',
    pairingNote: '기업 임원 선물, 명절 기프트, 외빈 의전용 전달 패키지',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_68nkhw68nkhw68nk_65a68f96.png',
    imageAlt: '파베도씨 전용 화이트 골드 로고 보냉 쇼핑백',
    imageFit: 'contain',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'accessory',
    inquiryOnly: true,
    priceKRW: 3500,
    showPrice: true,
    isFeatured: false,
  },
  {
    id: 'gift-large-ribbon',
    sku: 'PVD-GF-002',
    category: ProductCategory.GIFT_ACCESSORY,
    categoryLabel: '기프트 용품',
    editionLabel: '스페셜 기프트 데코레이션',
    name: '쇼핑백용 대형 리본',
    englishName: 'Signature Velvet Ribbon Decoration',
    packageSpec: '보냉 쇼핑백 전용 와이드 새틴 리본 마감',
    shortDescription: '선물의 가치를 더욱 높입니다.',
    fullDescription:
      '보냉 쇼핑백 상단 손잡이에 품격 있는 포인트로 연출하는 파베도씨 시그니처 대형 리본입니다. 단정한 화이트·골드 보냉 쇼핑백에 선명한 버건디 새틴 리본으로 포인트를 더해 선물을 건네는 순간의 감동을 완성합니다.',
    ingredientsSummary: '고밀도 양면 새틴 리본 (시그니처 버건디 톤)',
    originDetails: [
      '보냉 쇼핑백과 완벽하게 어우러지는 입체 보우 디자인',
      '은은한 광택의 고급 버건디 새틴 소재',
      '답례품·기념일·VIP 증정용 맞춤 포장 연출',
    ],
    storageTip: '습기와 구김이 없는 평평한 곳에 보관해 주세요.',
    tastingTip: '보냉 쇼핑백 및 파베도씨 클래식·화성 에디션과 함께 주문 시 가장 높은 선물 만족도를 제공합니다.',
    pairingNote: '웨딩 답례품, 기업 창립기념품, VIP 명절 선물',
    imageUrl: '/assets/aistudio/____03-Photoroom_0d33a924.png',
    imageAlt: '쇼핑백용 대형 리본이 장식된 파베도씨 보냉 쇼핑백과 기프트 박스',
    imageFit: 'contain',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'accessory',
    inquiryOnly: true,
    priceKRW: 2000,
    showPrice: true,
    isFeatured: false,
  },
  {
    id: 'gift-ice-pack',
    sku: 'PVD-GF-003',
    category: ProductCategory.GIFT_ACCESSORY,
    categoryLabel: '기프트 용품',
    editionLabel: '콜드체인 온도 유지',
    name: '아이스팩',
    englishName: 'Cold-Chain Thermal Ice Pack',
    packageSpec: '전용 보냉 쇼핑백 및 스티로폼 박스 동봉용 (10×15.5cm)',
    shortDescription: '파베도씨 초콜릿과 함께 쇼핑백에 넣어 냉장효과 유지',
    fullDescription:
      '100% 카카오버터로 만든 파베초콜릿은 열에 민감한 생초콜릿입니다. 이동 중이나 배송 과정에서 가나슈의 형태와 부드러운 식감이 손상되지 않도록 전용 쇼핑백 및 보냉 박스에 함께 동봉하는 고효율 겔 아이스팩입니다.',
    ingredientsSummary: '고흡수성 보냉 겔 수지 · 나일론/폴리에틸렌 파우치 (10×15.5cm)',
    originDetails: [
      '0~5℃ 적정 냉장 온도 유지를 위한 맞춤형 규격',
      '초콜릿 박스에 직접 습기가 닿지 않도록 완충 포장 병행',
      '하절기 및 장거리 이동 시 필수 선택 권장',
    ],
    storageTip: '사용 전 냉동실(-18℃ 이하)에서 충분히 동결하여 사용하세요.',
    tastingTip: '선물 전달 후 상대방이 즉시 냉장 보관할 수 있도록 안내 리플릿과 함께 전달됩니다.',
    pairingNote: '파베도씨 보냉 쇼핑백과 함께 구성 시 최적의 3~4시간 이동 보냉',
    imageUrl: '/assets/aistudio/KakaoTalk_20260212_185106871_05_87b45cb7.jpg',
    imageAlt: '파베도씨 초콜릿 보냉 유지용 아이스팩',
    imageFit: 'cover',
    visualVariant: 'photo',
    isHwaseongEdition: false,
    flavorTone: 'accessory',
    inquiryOnly: true,
    priceKRW: 1000,
    showPrice: true,
    isFeatured: false,
  },
];

export interface BrandPrinciple {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export const BRAND_PRINCIPLES: BrandPrinciple[] = [
  {
    number: '01',
    title: '100% 카카오버터 커버춰',
    subtitle: 'Pure Cocoa Butter',
    description:
      '벨기에·프랑스·이탈리아산 프리미엄 커버춰만을 사용합니다. 팜유, 경화유, 쇼트닝, 식물성 크림, 보존제는 단 0%도 허용하지 않습니다.',
  },
  {
    number: '02',
    title: '100% 프랑스산 유크림',
    subtitle: 'French Dairy Cream',
    description:
      '초콜릿의 깊은 풍미와 깔끔한 목넘김을 결정짓는 핵심 원료로, 진하고 순수한 프랑스산 동물성 생크림만을 정직하게 배합합니다.',
  },
  {
    number: '03',
    title: '국내산 유기농 말차',
    subtitle: 'Jeju & Boseong Matcha',
    description:
      '인위적인 녹차 향료나 색소 대신 제주 및 보성 다원에서 자란 최고급 유기농 말차를 사용하여 찻잎 본연의 쌉싸름하고 향긋한 여운을 전합니다.',
  },
  {
    number: '04',
    title: 'HACCP 인증 위생 제조',
    subtitle: 'Certified Craftsmanship',
    description:
      '엄선된 원료의 배합부터 저온 숙성, 정밀한 수제 커팅과 밀봉 포장까지 HACCP 인증 위생 관리 공정 아래 안전하게 생산합니다.',
  },
];

export interface TastingStep {
  step: string;
  title: string;
  metric: string;
  description: string;
}

export const TASTING_STEPS: TastingStep[] = [
  {
    step: 'STEP 01',
    title: '신선한 냉장 보관',
    metric: '-18℃ 냉동 · 섭취 전 냉장',
    description:
      '보존제와 경화유를 넣지 않은 생초콜릿이므로 수령 즉시 냉동(-18℃ 내외) 보관하시다 섭취 전 냉장 보관하시어 가나슈 본연의 탄력과 풍미를 유지해 주세요.',
  },
  {
    step: 'STEP 02',
    title: '섭취 전 실온 휴지',
    metric: '10 ~ 15분 휴지',
    description:
      '드시기 10~15분 전 냉장고에서 꺼내 실온에 잠시 두시면, 100% 카카오버터가 입안 체온에 맞춰 가장 부드럽게 녹아내리는 멜팅 포인트에 도달합니다.',
  },
  {
    step: 'STEP 03',
    title: '아티장 페어링',
    metric: '커피 · 홍차 · 위스키',
    description:
      '따뜻한 아메리카노는 다크 카카오의 묵직함을, 깊게 우린 홍차는 밀크·말차의 향미를, 싱글몰트 위스키는 가나슈의 여운을 한층 풍성하게 이끌어 줍니다.',
  },
];

export interface OfficialStoreLink {
  id: 'naver' | 'coupang';
  name: string;
  shortName: string;
  description: string;
  url: string;
}

export const OFFICIAL_STORES: OfficialStoreLink[] = [
  {
    id: 'naver',
    name: '네이버 스마트스토어',
    shortName: '네이버쇼핑 구매',
    description: '파베도씨 공식 스마트스토어에서 바로 주문',
    url: 'https://smartstore.naver.com/pavedossi',
  },
  {
    id: 'coupang',
    name: '쿠팡 공식 브랜드샵',
    shortName: '쿠팡에서 구매',
    description: '쿠팡 파베도씨 공식 입점 스토어 바로가기',
    url: 'https://shop.coupang.com/A01549327?category=190560&platform=p&brandId=0&source=brandstore_sdp_atf&pid=8665835880&viid=94065491059&ocid=23713007',
  },
];

export const COMPANY_INFO = {
  companyName: '파도인터내셔널 (PADO INTERNATIONAL)',
  businessRegNumber: '161-42-01435',
  mailOrderRegNumber: '2025-수원팔달-0934',
  brandNames: 'PAVEDOSSI (파베도씨 / 파베도씨 화성)',
  businessScope: '프리미엄 수제 파베초콜릿 제조·유통, 기업 답례품 및 시즌 기프트 기획',
  address: '경기도 수원시 팔달구 권광로175번길 100, 수원시새마을회관 2층 201호',
  phoneMain: '031-225-7785',
  phoneMobile: '010-9802-8880',
  bankName: '우리은행',
  bankAccount: '1005-704-881840',
  copyright: '© 2026 PADO INTERNATIONAL. All Rights Reserved.',
};
