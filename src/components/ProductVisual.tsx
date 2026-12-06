import type { ManagedProduct } from '../contexts/SiteContext';
import { MediaRenderer } from './MediaRenderer';

interface ProductVisualProps {
  product: ManagedProduct;
  className?: string;
  hoverZoom?: boolean;
  controls?: boolean;
}

export function ProductVisual({
  product,
  className = '',
  hoverZoom = false,
  controls = false,
}: ProductVisualProps) {
  if (product.visualVariant === 'ribbon-vector') {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#F7F1E8] via-[#EFE5D6] to-[#E7DAC5] flex flex-col items-center justify-center p-6 ${className}`}
      >
        <div className="pointer-events-none absolute inset-3 border border-[#C5A059]/35" />
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-label={product.imageAlt}
          className={`w-44 sm:w-48 h-auto drop-shadow-sm ${hoverZoom ? 'transition-transform duration-300 group-hover:scale-105' : ''}`}
        >
          {/* Left satin loop */}
          <path
            d="M110 68 C82 36, 36 32, 34 62 C32 88, 76 84, 110 72 Z"
            fill="#C5A059"
            fillOpacity="0.22"
            stroke="#87662A"
            strokeWidth="1.5"
          />
          <path
            d="M104 68 C80 46, 48 46, 46 62 C44 76, 74 75, 104 70"
            stroke="#C5A059"
            strokeWidth="1"
          />
          {/* Right satin loop */}
          <path
            d="M110 68 C138 36, 184 32, 186 62 C188 88, 144 84, 110 72 Z"
            fill="#C5A059"
            fillOpacity="0.22"
            stroke="#87662A"
            strokeWidth="1.5"
          />
          <path
            d="M116 68 C140 46, 172 46, 174 62 C176 76, 146 75, 116 70"
            stroke="#C5A059"
            strokeWidth="1"
          />
          {/* Flowing ribbon tails */}
          <path
            d="M102 74 L68 128 L88 122 L95 136 L110 80"
            fill="#C5A059"
            fillOpacity="0.18"
            stroke="#87662A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M118 74 L152 128 L132 122 L125 136 L110 80"
            fill="#C5A059"
            fillOpacity="0.18"
            stroke="#87662A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Center knot */}
          <rect
            x="99"
            y="60"
            width="22"
            height="18"
            rx="4"
            fill="#2C1A12"
            stroke="#C5A059"
            strokeWidth="1.5"
          />
        </svg>
        <p className="mt-2 font-[family-name:var(--font-display)] text-xs tracking-[0.18em] text-[#5C4438]">
          SIGNATURE SATIN RIBBON
        </p>
      </div>
    );
  }

  if (product.visualVariant === 'icepack-vector') {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#F4F1EC] via-[#EAE5DD] to-[#E0D9CE] flex flex-col items-center justify-center p-6 ${className}`}
      >
        <div className="pointer-events-none absolute inset-3 border border-[#2C1A12]/12" />
        <svg
          viewBox="0 0 220 150"
          fill="none"
          aria-label={product.imageAlt}
          className={`w-40 sm:w-44 h-auto ${hoverZoom ? 'transition-transform duration-300 group-hover:scale-105' : ''}`}
        >
          {/* Outer sealed pouch */}
          <rect
            x="48"
            y="20"
            width="124"
            height="108"
            rx="8"
            fill="#FAF6F0"
            stroke="#2C1A12"
            strokeWidth="1.5"
          />
          {/* Inner thermal cushion seal */}
          <rect
            x="58"
            y="30"
            width="104"
            height="88"
            rx="4"
            fill="#2C1A12"
            fillOpacity="0.04"
            stroke="#C5A059"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Minimalist snowflake / cold-chain crystal */}
          <path
            d="M110 48 V92 M91 59 L129 81 M129 59 L91 81"
            stroke="#2C1A12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="110" cy="70" r="5" fill="#FAF6F0" stroke="#C5A059" strokeWidth="1.5" />
          <text
            x="110"
            y="108"
            textAnchor="middle"
            fill="#5C4438"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.6"
          >
            0–5°C COLD CHAIN
          </text>
        </svg>
        <p className="mt-1 font-[family-name:var(--font-display)] text-xs tracking-[0.18em] text-[#5C4438]">
          THERMAL ICE PACK
        </p>
      </div>
    );
  }

  const isContain = product.imageFit === 'contain' && (!product.mediaType || product.mediaType === 'image');

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden ${
        isContain ? 'bg-[#FFFFFF]' : 'bg-[#EFE8DC]'
      } ${className}`}
    >
      {product.imageUrl ? (
        <MediaRenderer
          mediaType={product.mediaType || 'image'}
          src={product.imageUrl}
          mediaAssetId={product.mediaAssetId}
          alt={product.imageAlt}
          caption={product.name}
          objectFit={isContain ? 'contain' : 'cover'}
          autoPlay={!controls}
          controls={controls}
          className={
            hoverZoom && (!product.mediaType || product.mediaType === 'image')
              ? 'transition-transform duration-300 ease-out group-hover:scale-[1.03]'
              : ''
          }
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#3A2419] to-[#2C1A12] p-6 text-center">
          <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.16em] text-[#C5A059]">
            PAVEDOSSI
          </span>
          <span className="mt-1.5 text-xs text-[#E6DDD1]">{product.name}</span>
        </div>
      )}
    </div>
  );
}
