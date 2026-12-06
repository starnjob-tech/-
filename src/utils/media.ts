export type MediaType = 'image' | 'video' | 'youtube';

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const SAFE_DATA_VIDEO_REGEX = /^data:video\/(mp4|webm);base64,[A-Za-z0-9+/=]+$/;

export function sanitizeMediaUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/assets/')) {
    return trimmed;
  }

  if (trimmed.startsWith('asset://')) {
    const assetId = trimmed.slice('asset://'.length);
    return /^[a-zA-Z0-9_\-]+$/.test(assetId) ? trimmed : null;
  }

  if (SAFE_DATA_IMAGE_REGEX.test(trimmed) || SAFE_DATA_VIDEO_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_\-]{6,20}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v') || '';
        return /^[a-zA-Z0-9_\-]{6,20}$/.test(v) ? v : null;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts') && parts[1]) {
        return /^[a-zA-Z0-9_\-]{6,20}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function buildYouTubeEmbedUrl(rawUrl: string, autoplay = true): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    ...(autoplay
      ? {
          autoplay: '1',
          mute: '1',
          loop: '1',
          playlist: id,
        }
      : {}),
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function inferMediaTypeFromUrl(url: string): MediaType {
  const lower = url.trim().toLowerCase();
  if (extractYouTubeVideoId(url)) return 'youtube';
  if (
    lower.startsWith('data:video/') ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(lower)
  ) {
    return 'video';
  }
  return 'image';
}

export function formatKRW(amount?: number | null): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return '';
  }
  return `${new Intl.NumberFormat('ko-KR').format(Math.round(amount))}원`;
}

export async function compressImageFile(file: File): Promise<{
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg';
  fileName: string;
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일(JPG, PNG, WebP)만 업로드할 수 있습니다.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
      element.src = objectUrl;
    });

    const maxEdge = 1280;
    let width = img.naturalWidth || 800;
    let height = img.naturalHeight || 600;
    if (width > maxEdge || height > maxEdge) {
      const ratio = Math.min(maxEdge / width, maxEdge / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('브라우저 캔버스 초기화에 실패했습니다.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.84, 0.72, 0.58, 0.45];
    for (const q of qualities) {
      const webpUrl = canvas.toDataURL('image/webp', q);
      if (webpUrl.startsWith('data:image/webp;base64,') && webpUrl.length <= 480000) {
        return {
          dataUrl: webpUrl,
          mimeType: 'image/webp',
          fileName: file.name.slice(0, 120) || 'uploaded-image.webp',
        };
      }
      const jpegUrl = canvas.toDataURL('image/jpeg', q);
      if (jpegUrl.startsWith('data:image/jpeg;base64,') && jpegUrl.length <= 480000) {
        return {
          dataUrl: jpegUrl,
          mimeType: 'image/jpeg',
          fileName: file.name.slice(0, 120) || 'uploaded-image.jpg',
        };
      }
    }

    throw new Error('이미지 용량이 너무 큽니다. 3MB 이하의 이미지를 선택해 주세요.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function readVideoFileAsDataUrl(file: File): Promise<{
  dataUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  fileName: string;
}> {
  if (file.type !== 'video/mp4' && file.type !== 'video/webm') {
    throw new Error(
      '직접 업로드는 MP4 또는 WebM 동영상 파일만 지원합니다. 큰 용량의 영상은 YouTube 링크 또는 MP4 URL을 입력해 주세요.'
    );
  }

  // Base64 overhead ~1.34x; 620KB raw file fits safely inside 900KB Firestore limit
  const MAX_BYTES = 620 * 1024;
  if (file.size > MAX_BYTES) {
    throw new Error(
      '직접 파일 업로드는 600KB 이하 짧은 루프 영상(MP4/WebM)만 지원합니다. 고화질 긴 동영상은 외부 MP4 URL 또는 YouTube 주소를 입력해 주세요.'
    );
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('동영상 파일을 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('동영상 파일 읽기에 실패했습니다.'));
    reader.readAsDataURL(file);
  });

  if (dataUrl.length > 895000) {
    throw new Error('동영상 용량이 허용 한도를 초과했습니다. YouTube 링크 또는 MP4 URL을 사용해 주세요.');
  }

  return {
    dataUrl,
    mimeType: file.type as 'video/mp4' | 'video/webm',
    fileName: file.name.slice(0, 120) || 'uploaded-video.mp4',
  };
}
