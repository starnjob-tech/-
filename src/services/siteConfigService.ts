import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { HERO_SLIDES } from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { sanitizeMediaUrl, type MediaType } from '../utils/media';
import { generateSafeId } from '../utils/moderation';

export interface HeroSlideConfig {
  id: string;
  mediaType: MediaType;
  src: string;
  alt: string;
  caption: string;
  mediaAssetId?: string;
}

export interface ProductOverride {
  name?: string;
  shortDescription?: string;
  priceKRW?: number | null;
  showPrice?: boolean;
  mediaType?: MediaType;
  mediaUrl?: string;
  mediaAssetId?: string;
}

export interface SiteConfigData {
  heroTransitionSec: number;
  heroSlides: HeroSlideConfig[];
  productOverrides: Record<string, ProductOverride>;
}

const SITE_CONFIG_PATH = 'siteConfig/main';
const mediaAssetCache = new Map<string, string>();

export function getDefaultSiteConfig(): SiteConfigData {
  return {
    heroTransitionSec: 3,
    heroSlides: HERO_SLIDES.map((slide, idx) => ({
      id: `default_slide_${idx + 1}`,
      mediaType: 'image',
      src: slide.src,
      alt: slide.alt,
      caption: slide.caption,
    })),
    productOverrides: {},
  };
}

export async function fetchSiteConfig(): Promise<SiteConfigData> {
  const defaults = getDefaultSiteConfig();
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (!snap.exists()) {
      return defaults;
    }
    const data = snap.data();

    const rawSec = Number(data.heroTransitionSec);
    const heroTransitionSec =
      Number.isFinite(rawSec) && rawSec >= 1 && rawSec <= 30 ? Math.round(rawSec) : 3;

    const rawSlides = Array.isArray(data.heroSlides) ? data.heroSlides : [];
    const heroSlides: HeroSlideConfig[] = rawSlides
      .slice(0, 20)
      .map((item, idx): HeroSlideConfig | null => {
        if (!item || typeof item !== 'object') return null;
        const record = item as Record<string, unknown>;
        const safeSrc = sanitizeMediaUrl(String(record.src ?? ''));
        if (!safeSrc) return null;
        const rawType = String(record.mediaType ?? 'image');
        const mediaType: MediaType =
          rawType === 'video' || rawType === 'youtube' ? rawType : 'image';
        const slide: HeroSlideConfig = {
          id: String(record.id ?? `slide_${idx + 1}`).slice(0, 80),
          mediaType,
          src: safeSrc,
          alt: String(record.alt ?? '').slice(0, 200),
          caption: String(record.caption ?? '').slice(0, 200),
        };
        if (typeof record.mediaAssetId === 'string' && record.mediaAssetId.trim()) {
          slide.mediaAssetId = record.mediaAssetId.trim().slice(0, 128);
        }
        return slide;
      })
      .filter((s): s is HeroSlideConfig => s !== null);

    const rawOverrides =
      data.productOverrides && typeof data.productOverrides === 'object'
        ? (data.productOverrides as Record<string, Record<string, unknown>>)
        : {};

    const productOverrides: Record<string, ProductOverride> = {};
    for (const [productId, ov] of Object.entries(rawOverrides).slice(0, 30)) {
      if (!ov || typeof ov !== 'object') continue;
      const cleanOverride: ProductOverride = {};
      if (typeof ov.name === 'string' && ov.name.trim()) {
        cleanOverride.name = ov.name.trim().slice(0, 120);
      }
      if (typeof ov.shortDescription === 'string' && ov.shortDescription.trim()) {
        cleanOverride.shortDescription = ov.shortDescription.trim().slice(0, 400);
      }
      if (typeof ov.priceKRW === 'number' && Number.isFinite(ov.priceKRW) && ov.priceKRW >= 0) {
        cleanOverride.priceKRW = Math.round(ov.priceKRW);
      } else if (ov.priceKRW === null) {
        cleanOverride.priceKRW = null;
      }
      if (typeof ov.showPrice === 'boolean') {
        cleanOverride.showPrice = ov.showPrice;
      }
      if (typeof ov.mediaUrl === 'string' && ov.mediaUrl.trim()) {
        const safeUrl = sanitizeMediaUrl(ov.mediaUrl);
        if (safeUrl) {
          cleanOverride.mediaUrl = safeUrl;
        }
      }
      if (ov.mediaType === 'image' || ov.mediaType === 'video' || ov.mediaType === 'youtube') {
        cleanOverride.mediaType = ov.mediaType;
      }
      if (typeof ov.mediaAssetId === 'string' && ov.mediaAssetId.trim()) {
        cleanOverride.mediaAssetId = ov.mediaAssetId.trim().slice(0, 128);
      }
      productOverrides[productId] = cleanOverride;
    }

    return {
      heroTransitionSec,
      heroSlides: heroSlides.length > 0 ? heroSlides : defaults.heroSlides,
      productOverrides,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, SITE_CONFIG_PATH);
  }
}

export async function saveSiteConfig(config: SiteConfigData, adminUid: string): Promise<void> {
  const clampedSec = Math.min(30, Math.max(1, Math.round(config.heroTransitionSec || 3)));
  const cleanedSlides = config.heroSlides
    .slice(0, 20)
    .map((slide, idx) => {
      const clean: Record<string, string> = {
        id: (slide.id || `slide_${idx + 1}`).replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80),
        mediaType: slide.mediaType || 'image',
        src: slide.src.trim().slice(0, 1000),
        alt: (slide.alt || slide.caption || '파베도씨 쇼케이스').trim().slice(0, 200),
        caption: (slide.caption || '').trim().slice(0, 200),
      };
      if (slide.mediaAssetId && /^[a-zA-Z0-9_\-]+$/.test(slide.mediaAssetId)) {
        clean.mediaAssetId = slide.mediaAssetId;
      }
      return clean;
    })
    .filter((s) => s.src.length > 0);

  if (cleanedSlides.length === 0) {
    throw new Error('메인 화면 슬라이드는 최소 1개 이상 등록되어 있어야 합니다.');
  }

  const cleanedOverrides: Record<string, ProductOverride> = {};
  for (const [productId, ov] of Object.entries(config.productOverrides).slice(0, 30)) {
    const entry: ProductOverride = {};
    if (ov.name && ov.name.trim()) entry.name = ov.name.trim().slice(0, 120);
    if (ov.shortDescription && ov.shortDescription.trim()) {
      entry.shortDescription = ov.shortDescription.trim().slice(0, 400);
    }
    if (typeof ov.priceKRW === 'number' && Number.isFinite(ov.priceKRW) && ov.priceKRW >= 0) {
      entry.priceKRW = Math.round(ov.priceKRW);
    }
    if (typeof ov.showPrice === 'boolean') entry.showPrice = ov.showPrice;
    if (ov.mediaUrl && ov.mediaUrl.trim()) entry.mediaUrl = ov.mediaUrl.trim().slice(0, 1000);
    if (ov.mediaType) entry.mediaType = ov.mediaType;
    if (ov.mediaAssetId && /^[a-zA-Z0-9_\-]+$/.test(ov.mediaAssetId)) {
      entry.mediaAssetId = ov.mediaAssetId;
    }
    if (Object.keys(entry).length > 0) {
      cleanedOverrides[productId] = entry;
    }
  }

  try {
    await setDoc(doc(db, 'siteConfig', 'main'), {
      id: 'main',
      heroTransitionSec: clampedSec,
      heroSlides: cleanedSlides,
      productOverrides: cleanedOverrides,
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SITE_CONFIG_PATH);
  }
}

export async function uploadMediaAsset(
  params: {
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | 'video/mp4' | 'video/webm';
    dataUrl: string;
    fileName: string;
  },
  adminUid: string
): Promise<string> {
  const assetId = generateSafeId('asset');
  const assetPath = `mediaAssets/${assetId}`;
  try {
    await setDoc(doc(db, 'mediaAssets', assetId), {
      id: assetId,
      mimeType: params.mimeType,
      dataUrl: params.dataUrl,
      fileName: params.fileName.trim().slice(0, 120) || 'media-asset',
      createdBy: adminUid,
      createdAt: serverTimestamp(),
    });
    mediaAssetCache.set(assetId, params.dataUrl);
    return assetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, assetPath);
  }
}

export async function resolveMediaSrc(src: string, mediaAssetId?: string): Promise<string> {
  const targetId =
    mediaAssetId || (src.startsWith('asset://') ? src.slice('asset://'.length) : '');
  if (!targetId) {
    return src;
  }

  const cached = mediaAssetCache.get(targetId);
  if (cached) {
    return cached;
  }

  const assetPath = `mediaAssets/${targetId}`;
  try {
    const snap = await getDoc(doc(db, 'mediaAssets', targetId));
    if (!snap.exists()) return '';
    const dataUrl = String(snap.data().dataUrl ?? '');
    const safe = sanitizeMediaUrl(dataUrl);
    if (!safe) return '';
    mediaAssetCache.set(targetId, safe);
    return safe;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, assetPath);
  }
}
