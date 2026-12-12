import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Film,
  Image as ImageIcon,
  Link2,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useSite } from '../contexts/SiteContext';
import {
  getDefaultSiteConfig,
  saveSiteConfig,
  uploadMediaAsset,
  type HeroSlideConfig,
  type ProductOverride,
  type SiteConfigData,
} from '../services/siteConfigService';
import {
  compressImageFile,
  formatKRW,
  inferMediaTypeFromUrl,
  readVideoFileAsDataUrl,
  sanitizeMediaUrl,
} from '../utils/media';
import { generateSafeId } from '../utils/moderation';
import { MediaRenderer } from './MediaRenderer';

export function AdminMediaModal() {
  const {
    user,
    isAdmin,
    siteConfig,
    refreshSiteConfig,
    adminPanelOpen,
    setAdminPanelOpen,
    adminPanelTab,
    setAdminPanelTab,
  } = useSite();

  const [draft, setDraft] = useState<SiteConfigData>(() => getDefaultSiteConfig());
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0]?.id || '');
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const [newSlideCaption, setNewSlideCaption] = useState('');
  const [newSlideAlt, setNewSlideAlt] = useState('');
  const [productUrlInput, setProductUrlInput] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  useEffect(() => {
    if (!adminPanelOpen) return;
    setDraft(structuredClone(siteConfig));
    setStatusMsg('');
    setErrorMsg('');
    setConfirmResetAll(false);
    const firstId = PRODUCTS[0]?.id || '';
    setSelectedProductId(firstId);
    setProductUrlInput(siteConfig.productOverrides[firstId]?.mediaUrl || '');
  }, [adminPanelOpen, siteConfig]);

  useEffect(() => {
    if (!adminPanelOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAdminPanelOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [adminPanelOpen, setAdminPanelOpen]);

  if (!adminPanelOpen || !isAdmin || !user) return null;

  const selectedBaseProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];
  const selectedOverride: ProductOverride =
    draft.productOverrides[selectedBaseProduct.id] || {};

  const updateProductOverride = (productId: string, patch: Partial<ProductOverride>) => {
    setDraft((prev) => ({
      ...prev,
      productOverrides: {
        ...prev.productOverrides,
        [productId]: {
          ...(prev.productOverrides[productId] || {}),
          ...patch,
        },
      },
    }));
  };

  const handleHeroFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (kind === 'image') {
        const compressed = await compressImageFile(file);
        const assetId = await uploadMediaAsset(compressed, user.uid);
        const slide: HeroSlideConfig = {
          id: generateSafeId('slide'),
          mediaType: 'image',
          src: `asset://${assetId}`,
          mediaAssetId: assetId,
          alt: newSlideAlt.trim() || file.name.replace(/\.[^.]+$/, ''),
          caption: newSlideCaption.trim() || '파베도씨 프리미엄 가나슈 쇼케이스',
        };
        setDraft((prev) => ({
          ...prev,
          heroSlides: [...prev.heroSlides, slide].slice(0, 20),
        }));
      } else {
        const video = await readVideoFileAsDataUrl(file);
        const assetId = await uploadMediaAsset(video, user.uid);
        const slide: HeroSlideConfig = {
          id: generateSafeId('slide'),
          mediaType: 'video',
          src: `asset://${assetId}`,
          mediaAssetId: assetId,
          alt: newSlideAlt.trim() || file.name.replace(/\.[^.]+$/, ''),
          caption: newSlideCaption.trim() || '파베도씨 쇼케이스 영상',
        };
        setDraft((prev) => ({
          ...prev,
          heroSlides: [...prev.heroSlides, slide].slice(0, 20),
        }));
      }
      setNewSlideAlt('');
      setNewSlideCaption('');
      setStatusMsg('미디어가 목록에 추가되었습니다. 아래 [저장 및 홈페이지 반영]을 눌러 확정해 주세요.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '파일 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddHeroUrlSlide = () => {
    setErrorMsg('');
    const safeUrl = sanitizeMediaUrl(newSlideUrl);
    if (!safeUrl) {
      setErrorMsg('올바른 이미지 URL, MP4 주소 또는 YouTube 링크를 입력해 주세요.');
      return;
    }
    const inferred = inferMediaTypeFromUrl(safeUrl);
    const slide: HeroSlideConfig = {
      id: generateSafeId('slide'),
      mediaType: inferred,
      src: safeUrl,
      alt: newSlideAlt.trim() || '파베도씨 메인 쇼케이스',
      caption: newSlideCaption.trim() || '파베도씨 수제 생초콜릿 컬렉션',
    };
    setDraft((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, slide].slice(0, 20),
    }));
    setNewSlideUrl('');
    setNewSlideAlt('');
    setNewSlideCaption('');
    setStatusMsg('URL 미디어가 슬라이드에 추가되었습니다. 저장 버튼을 눌러 반영해 주세요.');
  };

  const handleMoveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.heroSlides.length) return;
    setDraft((prev) => {
      const next = [...prev.heroSlides];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, heroSlides: next };
    });
  };

  const handleRemoveSlide = (index: number) => {
    if (draft.heroSlides.length <= 1) {
      setErrorMsg('메인 화면 슬라이드는 최소 1개 이상 유지되어야 합니다.');
      return;
    }
    setErrorMsg('');
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, idx) => idx !== index),
    }));
  };

  const handleProductFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (kind === 'image') {
        const compressed = await compressImageFile(file);
        const assetId = await uploadMediaAsset(compressed, user.uid);
        updateProductOverride(selectedBaseProduct.id, {
          mediaType: 'image',
          mediaUrl: `asset://${assetId}`,
          mediaAssetId: assetId,
        });
        setProductUrlInput(`asset://${assetId}`);
      } else {
        const video = await readVideoFileAsDataUrl(file);
        const assetId = await uploadMediaAsset(video, user.uid);
        updateProductOverride(selectedBaseProduct.id, {
          mediaType: 'video',
          mediaUrl: `asset://${assetId}`,
          mediaAssetId: assetId,
        });
        setProductUrlInput(`asset://${assetId}`);
      }
      setStatusMsg(
        `[${selectedBaseProduct.name}] 미디어가 업로드되었습니다. 저장 버튼을 눌러 반영해 주세요.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '상품 미디어 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyProductUrl = () => {
    setErrorMsg('');
    if (!productUrlInput.trim()) {
      updateProductOverride(selectedBaseProduct.id, {
        mediaType: 'image',
        mediaUrl: undefined,
        mediaAssetId: undefined,
      });
      setStatusMsg('기본 상품 이미지로 초기화되었습니다.');
      return;
    }
    const safeUrl = sanitizeMediaUrl(productUrlInput);
    if (!safeUrl) {
      setErrorMsg('올바른 이미지 URL, MP4 주소 또는 YouTube 링크를 입력해 주세요.');
      return;
    }
    updateProductOverride(selectedBaseProduct.id, {
      mediaType: inferMediaTypeFromUrl(safeUrl),
      mediaUrl: safeUrl,
      mediaAssetId: undefined,
    });
    setStatusMsg('상품 미디어 URL이 적용되었습니다. 저장 버튼을 눌러 반영해 주세요.');
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await saveSiteConfig(draft, user.uid);
      await refreshSiteConfig();
      setStatusMsg('변경사항이 홈페이지에 즉시 반영되었습니다.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '설정 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (!confirmResetAll) {
      setConfirmResetAll(true);
      return;
    }
    const defaults = getDefaultSiteConfig();
    setSaving(true);
    setErrorMsg('');
    try {
      await saveSiteConfig(defaults, user.uid);
      setDraft(defaults);
      setProductUrlInput('');
      await refreshSiteConfig();
      setConfirmResetAll(false);
      setStatusMsg('모든 메인 슬라이드와 상품 설정이 초기 기본값으로 복원되었습니다.');
    } catch {
      setErrorMsg('초기화 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const previewSrc = selectedOverride.mediaUrl || selectedBaseProduct.imageUrl || '';
  const previewType = selectedOverride.mediaType || 'image';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-media-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
    >
      <div
        className="fixed inset-0 bg-[#1B100B]/75 backdrop-blur-sm"
        onClick={() => setAdminPanelOpen(false)}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col w-full max-w-5xl max-h-[92vh] bg-[#FAF6F0] border border-[#C5A059]/50 rounded-sm shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#2C1A12] text-[#FAF6F0] shrink-0">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[#C5A059]" />
            <h2
              id="admin-media-modal-title"
              className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold"
            >
              관리자 홈페이지 미디어 · 전환시간 · 상품 가격 관리
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAdminPanelOpen(false)}
            aria-label="관리 창 닫기"
            className="inline-flex h-8 w-8 items-center justify-center text-[#FAF6F0]/80 hover:text-[#FAF6F0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 border-b border-[#2C1A12]/12 bg-[#F3ECE2] text-xs sm:text-sm font-medium shrink-0">
          <button
            type="button"
            onClick={() => setAdminPanelTab('hero')}
            className={`py-3.5 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              adminPanelTab === 'hero'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            <Clock className="h-4 w-4 text-[#87662A]" />
            <span>메인 화면 미디어 &amp; 전환 시간</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminPanelTab('products')}
            className={`py-3.5 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              adminPanelTab === 'products'
                ? 'bg-[#FAF6F0] text-[#2C1A12] font-semibold border-b-2 border-[#C5A059]'
                : 'text-[#5C4438] hover:text-[#2C1A12]'
            }`}
          >
            <Tag className="h-4 w-4 text-[#87662A]" />
            <span>컬렉션 상품 미디어 &amp; 가격 설정</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {adminPanelTab === 'hero' ? (
            <>
              {/* Transition Speed Control */}
              <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#2C1A12]">
                      메인 쇼케이스 자동 전환 시간 설정
                    </h3>
                    <p className="mt-1 text-xs text-[#5C4438]">
                      메인 상단 이미지·영상이 다음 슬라이드로 넘어가는 간격을 1초~30초 사이로 설정합니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <input
                      type="range"
                      min={1}
                      max={30}
                      value={draft.heroTransitionSec}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          heroTransitionSec: Number(e.target.value),
                        }))
                      }
                      aria-label="전환 시간(초) 슬라이더"
                      className="w-36 accent-[#2C1A12] cursor-pointer"
                    />
                    <div className="flex items-center gap-1 bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-2.5 py-1.5">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={draft.heroTransitionSec}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            heroTransitionSec: Math.min(30, Math.max(1, Number(e.target.value) || 6)),
                          }))
                        }
                        aria-label="전환 시간(초)"
                        className="w-10 bg-transparent text-right text-sm font-semibold text-[#2C1A12] tabular-nums focus:outline-none"
                      />
                      <span className="text-xs text-[#5C4438]">초</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add New Hero Slide */}
              <div className="bg-[#FFFFFF] border border-[#C5A059]/45 rounded-sm p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#2C1A12] flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#87662A]" />
                  <span>새 메인 화면 이미지 · 동영상 추가 ({draft.heroSlides.length}/20)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      하단 노출 문구 (캡션)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={newSlideCaption}
                      onChange={(e) => setNewSlideCaption(e.target.value)}
                      placeholder="예: 파베도씨 화성 에디션 · 프리미엄 기프트"
                      className="w-full min-h-[38px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-xs text-[#2C1A12]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      대체 설명 (접근성/SEO용)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={newSlideAlt}
                      onChange={(e) => setNewSlideAlt(e.target.value)}
                      placeholder="예: 파베도씨 수제 생초콜릿 세트 사진"
                      className="w-full min-h-[38px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-xs text-[#2C1A12]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                  {/* Direct File Upload */}
                  <div className="border border-dashed border-[#2C1A12]/25 rounded-sm p-4 space-y-2.5 bg-[#FAF6F0]/60">
                    <p className="text-xs font-semibold text-[#2C1A12] flex items-center gap-1.5">
                      <Upload className="h-3.5 w-3.5 text-[#87662A]" />
                      <span>내 PC·스마트폰에서 직접 파일 올리기</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer">
                        <ImageIcon className="h-3.5 w-3.5 text-[#C5A059]" />
                        <span>{uploading ? '업로드 중...' : '이미지 파일 선택'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          disabled={uploading || draft.heroSlides.length >= 20}
                          onChange={(e) => void handleHeroFileUpload(e, 'image')}
                          className="sr-only"
                        />
                      </label>
                      <label className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#2C1A12]/25 bg-[#FFFFFF] hover:border-[#C5A059] text-[#2C1A12] px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer">
                        <Film className="h-3.5 w-3.5 text-[#87662A]" />
                        <span>짧은 영상 (MP4/WebM ≤600KB)</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          disabled={uploading || draft.heroSlides.length >= 20}
                          onChange={(e) => void handleHeroFileUpload(e, 'video')}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <p className="text-[11px] text-[#5C4438]">
                      사진은 자동 최적화 압축되며, 고화질 긴 동영상은 오른쪽 URL/YouTube 입력을 이용해 주세요.
                    </p>
                  </div>

                  {/* External URL / YouTube */}
                  <div className="border border-[#2C1A12]/15 rounded-sm p-4 space-y-2.5 bg-[#FAF6F0]/60">
                    <p className="text-xs font-semibold text-[#2C1A12] flex items-center gap-1.5">
                      <Link2 className="h-3.5 w-3.5 text-[#87662A]" />
                      <span>YouTube 영상 또는 외부 이미지·MP4 주소 추가</span>
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newSlideUrl}
                        onChange={(e) => setNewSlideUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=... 또는 이미지·MP4 URL"
                        className="flex-1 min-h-[38px] bg-[#FFFFFF] border border-[#2C1A12]/20 rounded-sm px-3 text-xs text-[#2C1A12]"
                      />
                      <button
                        type="button"
                        disabled={draft.heroSlides.length >= 20}
                        onClick={handleAddHeroUrlSlide}
                        className="min-h-[38px] bg-[#C5A059] hover:bg-[#D4B370] text-[#1E110B] px-4 text-xs font-semibold rounded-sm whitespace-nowrap cursor-pointer"
                      >
                        추가
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Hero Slides List */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#2C1A12]">
                  등록된 메인 쇼케이스 목록 ({draft.heroSlides.length}개)
                </h3>
                <div className="space-y-2.5">
                  {draft.heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-3.5"
                    >
                      <div className="w-full sm:w-28 h-20 rounded-sm overflow-hidden bg-[#1E110B] shrink-0 border border-[#2C1A12]/10">
                        <MediaRenderer
                          mediaType={slide.mediaType}
                          src={slide.src}
                          mediaAssetId={slide.mediaAssetId}
                          alt={slide.alt}
                          autoPlay={false}
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-[#87662A]">
                          <span className="tabular-nums">순서 {String(idx + 1).padStart(2, '0')}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {slide.mediaType === 'youtube'
                              ? 'YouTube 영상'
                              : slide.mediaType === 'video'
                              ? '동영상'
                              : '이미지'}
                          </span>
                        </div>
                        <input
                          type="text"
                          maxLength={200}
                          value={slide.caption}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              heroSlides: prev.heroSlides.map((item, i) =>
                                i === idx ? { ...item, caption: val } : item
                              ),
                            }));
                          }}
                          placeholder="하단 문구 입력"
                          className="w-full min-h-[34px] bg-[#FAF6F0] border border-[#2C1A12]/15 rounded-sm px-2.5 text-xs text-[#2C1A12]"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveSlide(idx, -1)}
                          aria-label="위로 이동"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#2C1A12]/15 rounded-sm text-[#4A3429] hover:border-[#C5A059] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.heroSlides.length - 1}
                          onClick={() => handleMoveSlide(idx, 1)}
                          aria-label="아래로 이동"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#2C1A12]/15 rounded-sm text-[#4A3429] hover:border-[#C5A059] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlide(idx)}
                          aria-label="슬라이드 삭제"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#9A2E2E]/30 rounded-sm text-[#9A2E2E] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Product Selector List */}
              <div className="lg:col-span-5 space-y-2">
                <h3 className="text-xs font-semibold tracking-wide text-[#87662A] mb-2">
                  컬렉션 상품 선택 ({PRODUCTS.length}종)
                </h3>
                <div className="bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm divide-y divide-[#2C1A12]/10 max-h-[520px] overflow-y-auto">
                  {PRODUCTS.map((item) => {
                    const ov = draft.productOverrides[item.id];
                    const isSelected = item.id === selectedBaseProduct.id;
                    const effectivePrice =
                      typeof ov?.priceKRW === 'number'
                        ? ov.priceKRW
                        : ov?.priceKRW === null
                        ? undefined
                        : item.priceKRW;
                    const effectiveShow =
                      typeof ov?.showPrice === 'boolean' ? ov.showPrice : Boolean(item.showPrice);
                    const priceText =
                      effectiveShow && effectivePrice ? formatKRW(effectivePrice) : '가격 미표시';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedProductId(item.id);
                          setProductUrlInput(ov?.mediaUrl || '');
                          setErrorMsg('');
                        }}
                        className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#2C1A12] text-[#FAF6F0]' : 'hover:bg-[#FAF6F0] text-[#2C1A12]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {ov?.name || item.name}
                          </p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              isSelected ? 'text-[#C5A059]' : 'text-[#5C4438]'
                            }`}
                          >
                            {item.categoryLabel} · {priceText}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Product Editor */}
              <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#2C1A12]/12 rounded-sm p-5 space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#2C1A12]/10">
                  <div>
                    <p className="text-[11px] font-semibold text-[#87662A]">
                      {selectedBaseProduct.categoryLabel} · {selectedBaseProduct.sku}
                    </p>
                    <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[#2C1A12]">
                      {selectedOverride.name || selectedBaseProduct.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => {
                        const nextOverrides = { ...prev.productOverrides };
                        delete nextOverrides[selectedBaseProduct.id];
                        return { ...prev, productOverrides: nextOverrides };
                      });
                      setProductUrlInput('');
                      setStatusMsg('선택한 상품 설정을 기본값으로 되돌렸습니다.');
                    }}
                    className="inline-flex items-center gap-1 border border-[#2C1A12]/20 px-2.5 py-1.5 text-[11px] text-[#5C4438] hover:text-[#2C1A12] rounded-sm cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>이 상품 초기화</span>
                  </button>
                </div>

                {/* Price Setting */}
                <div className="bg-[#FAF6F0] border border-[#C5A059]/40 rounded-sm p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2C1A12]">
                      상품 가격 설정 (원)
                    </span>
                    <label className="flex items-center gap-2 text-xs font-medium text-[#2C1A12] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          typeof selectedOverride.showPrice === 'boolean'
                            ? selectedOverride.showPrice
                            : Boolean(selectedBaseProduct.showPrice)
                        }
                        onChange={(e) =>
                          updateProductOverride(selectedBaseProduct.id, {
                            showPrice: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#2C1A12]"
                      />
                      <span>홈페이지에 가격 표시</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={
                        selectedOverride.priceKRW !== undefined
                          ? selectedOverride.priceKRW ?? ''
                          : selectedBaseProduct.priceKRW ?? ''
                      }
                      onChange={(e) => {
                        const raw = e.target.value;
                        const num = raw === '' ? null : Math.max(0, Math.round(Number(raw)));
                        updateProductOverride(selectedBaseProduct.id, {
                          priceKRW: num,
                          showPrice: num !== null && num > 0 ? true : selectedOverride.showPrice,
                        });
                      }}
                      placeholder="예: 28000"
                      className="flex-1 min-h-[40px] bg-[#FFFFFF] border border-[#2C1A12]/20 rounded-sm px-3 text-sm text-[#2C1A12] tabular-nums"
                    />
                    <span className="text-xs font-medium text-[#5C4438]">
                      {(() => {
                        const displayVal =
                          selectedOverride.priceKRW !== undefined
                            ? selectedOverride.priceKRW
                            : selectedBaseProduct.priceKRW;
                        return displayVal ? formatKRW(displayVal) : '미입력';
                      })()}
                    </span>
                  </div>
                </div>

                {/* Name & Short Description */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      상품명 (비워두면 기본값 유지)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={selectedOverride.name ?? ''}
                      onChange={(e) =>
                        updateProductOverride(selectedBaseProduct.id, {
                          name: e.target.value || undefined,
                        })
                      }
                      placeholder={selectedBaseProduct.name}
                      className="w-full min-h-[38px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-3 text-xs text-[#2C1A12]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C1A12] mb-1">
                      한 줄 설명 (비워두면 기본값 유지)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={selectedOverride.shortDescription ?? ''}
                      onChange={(e) =>
                        updateProductOverride(selectedBaseProduct.id, {
                          shortDescription: e.target.value || undefined,
                        })
                      }
                      placeholder={selectedBaseProduct.shortDescription}
                      className="w-full bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm p-2.5 text-xs text-[#2C1A12]"
                    />
                  </div>
                </div>

                {/* Product Media Preview + Upload + URL */}
                <div className="space-y-3 pt-2 border-t border-[#2C1A12]/10">
                  <span className="block text-xs font-semibold text-[#2C1A12]">
                    상품 대표 이미지 · 동영상 변경
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 aspect-[4/3] rounded-sm overflow-hidden border border-[#2C1A12]/15 bg-[#FAF6F0]">
                      <MediaRenderer
                        mediaType={previewType}
                        src={previewSrc}
                        mediaAssetId={selectedOverride.mediaAssetId}
                        alt={selectedBaseProduct.imageAlt}
                        objectFit={selectedBaseProduct.imageFit || 'cover'}
                      />
                    </div>

                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer">
                          <ImageIcon className="h-3.5 w-3.5 text-[#C5A059]" />
                          <span>{uploading ? '업로드 중...' : '새 이미지 올리기'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            disabled={uploading}
                            onChange={(e) => void handleProductFileUpload(e, 'image')}
                            className="sr-only"
                          />
                        </label>
                        <label className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#2C1A12]/25 bg-[#FAF6F0] hover:border-[#C5A059] text-[#2C1A12] px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer">
                          <Film className="h-3.5 w-3.5 text-[#87662A]" />
                          <span>짧은 영상 올리기</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm"
                            disabled={uploading}
                            onChange={(e) => void handleProductFileUpload(e, 'video')}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={productUrlInput}
                          onChange={(e) => setProductUrlInput(e.target.value)}
                          placeholder="이미지 URL, MP4 또는 YouTube 주소"
                          className="flex-1 min-h-[36px] bg-[#FAF6F0] border border-[#2C1A12]/20 rounded-sm px-2.5 text-xs text-[#2C1A12]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyProductUrl}
                          className="min-h-[36px] border border-[#C5A059]/60 bg-[#F3ECE2] hover:bg-[#C5A059]/20 px-3 text-xs font-medium text-[#2C1A12] rounded-sm cursor-pointer whitespace-nowrap"
                        >
                          적용
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Status & Save Bar */}
        <div className="px-5 sm:px-6 py-4 bg-[#FFFFFF] border-t border-[#2C1A12]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 text-xs">
            {errorMsg ? (
              <span className="font-medium text-[#9A2E2E]">{errorMsg}</span>
            ) : statusMsg ? (
              <span className="font-medium text-[#2E5A36] flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{statusMsg}</span>
              </span>
            ) : (
              <span className="text-[#5C4438]">
                수정 후 오른쪽 [저장 및 홈페이지 반영]을 누르면 즉시 라이브 사이트에 반영됩니다.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleResetAll()}
              className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer ${
                confirmResetAll
                  ? 'bg-[#9A2E2E] text-[#FFFFFF] border-[#9A2E2E]'
                  : 'border-[#2C1A12]/20 text-[#5C4438] hover:text-[#2C1A12]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{confirmResetAll ? '한 번 더 누르면 전체 초기화' : '전체 기본값 복원'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAdminPanelOpen(false)}
              className="min-h-[40px] border border-[#2C1A12]/20 px-4 py-2 text-xs font-medium text-[#4A3429] rounded-sm hover:bg-[#FAF6F0] cursor-pointer"
            >
              닫기
            </button>

            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => void handleSaveAll()}
              className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#2C1A12] hover:bg-[#3E261B] text-[#FAF6F0] px-5 py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5 text-[#C5A059]" />
              <span>{saving ? '저장 중...' : '저장 및 홈페이지 반영'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
