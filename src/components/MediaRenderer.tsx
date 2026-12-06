import { useEffect, useState } from 'react';
import { resolveMediaSrc } from '../services/siteConfigService';
import { buildYouTubeEmbedUrl, sanitizeMediaUrl, type MediaType } from '../utils/media';

interface MediaRendererProps {
  mediaType?: MediaType;
  src: string;
  mediaAssetId?: string;
  alt: string;
  caption?: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
  autoPlay?: boolean;
  controls?: boolean;
  isActive?: boolean;
}

export function MediaRenderer({
  mediaType = 'image',
  src,
  mediaAssetId,
  alt,
  caption,
  className = '',
  objectFit = 'cover',
  autoPlay = true,
  controls = false,
  isActive = true,
}: MediaRendererProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    src.startsWith('asset://') || mediaAssetId ? '' : src
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);

    if (!src.startsWith('asset://') && !mediaAssetId) {
      setResolvedUrl(sanitizeMediaUrl(src) || '');
      return;
    }

    void resolveMediaSrc(src, mediaAssetId)
      .then((url) => {
        if (!cancelled) {
          setResolvedUrl(url);
          if (!url) setFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [src, mediaAssetId]);

  if (failed || !resolvedUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2C1A12] via-[#3A2419] to-[#1E110B] p-6 text-center">
        <span className="font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#C5A059]">
          PAVEDOSSI
        </span>
        {caption && <p className="mt-2 text-xs text-[#E6DDD1]">{caption}</p>}
      </div>
    );
  }

  if (mediaType === 'youtube') {
    const embedUrl = buildYouTubeEmbedUrl(resolvedUrl, autoPlay && isActive);
    if (!embedUrl) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#1E110B] text-xs text-[#E6DDD1]">
          유효하지 않은 YouTube 주소입니다
        </div>
      );
    }
    return (
      <iframe
        src={embedUrl}
        title={alt || '파베도씨 영상'}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={`h-full w-full border-0 ${className}`}
      />
    );
  }

  if (mediaType === 'video') {
    return (
      <video
        src={resolvedUrl}
        aria-label={alt}
        autoPlay={autoPlay}
        muted={!controls}
        loop
        playsInline
        controls={controls}
        onError={() => setFailed(true)}
        className={`h-full w-full ${
          objectFit === 'contain' ? 'object-contain' : 'object-cover object-center'
        } ${className}`}
      />
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full ${
        objectFit === 'contain' ? 'object-contain p-2 sm:p-3' : 'object-cover object-center'
      } ${className}`}
    />
  );
}
