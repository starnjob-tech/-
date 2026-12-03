import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Download, X } from 'lucide-react';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ColorPresetId = 'brand' | 'classic';

interface ColorPreset {
  id: ColorPresetId;
  label: string;
  dark: string;
  light: string;
}

const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'brand',
    label: '파베도씨 브라운',
    dark: '#2C1A12',
    light: '#FAF6F0',
  },
  {
    id: 'classic',
    label: '인쇄용 블랙',
    dark: '#111111',
    light: '#FFFFFF',
  },
];

const URL_PRESETS = [
  { label: '공식 홈페이지', url: 'https://pavedossi.co.kr' },
  { label: '컬렉션 바로가기', url: 'https://pavedossi.co.kr/#collection' },
];

export function QrCodeModal({ isOpen, onClose }: QrCodeModalProps) {
  const [targetUrl, setTargetUrl] = useState('https://pavedossi.co.kr');
  const [colorPresetId, setColorPresetId] = useState<ColorPresetId>('brand');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloadedLabel, setDownloadedLabel] = useState<string | null>(null);

  const activePreset =
    COLOR_PRESETS.find((preset) => preset.id === colorPresetId) ?? COLOR_PRESETS[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const cleanUrl = targetUrl.trim() || 'https://pavedossi.co.kr';

    QRCode.toDataURL(cleanUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 1024,
      color: {
        dark: activePreset.dark,
        light: activePreset.light,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, targetUrl, activePreset]);

  if (!isOpen) return null;

  const triggerDownloadFeedback = (label: string) => {
    setDownloadedLabel(label);
    window.setTimeout(() => setDownloadedLabel(null), 2200);
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `pavedossi-qr-${colorPresetId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerDownloadFeedback('PNG 저장됨');
  };

  const handleDownloadSvg = async () => {
    try {
      const cleanUrl = targetUrl.trim() || 'https://pavedossi.co.kr';
      const svgString = await QRCode.toString(cleanUrl, {
        type: 'svg',
        errorCorrectionLevel: 'H',
        margin: 2,
        color: {
          dark: activePreset.dark,
          light: activePreset.light,
        },
      });
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pavedossi-qr-${colorPresetId}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerDownloadFeedback('SVG 저장됨');
    } catch {
      // Ignore generation failure gracefully
    }
  };

  const handleDownloadFramedCardPng = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1220;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgColor = activePreset.light;
    const fgColor = activePreset.dark;
    const goldColor = '#C5A059';

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = fgColor;
    ctx.textAlign = 'center';
    ctx.font = '600 44px Georgia, serif';
    ctx.fillText('PAVEDOSSI', canvas.width / 2, 130);

    ctx.fillStyle = '#87662A';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('파베도씨 공식 브랜드 안내', canvas.width / 2, 174);

    const qrImage = new Image();
    qrImage.onload = () => {
      const qrSize = 720;
      const qrX = (canvas.width - qrSize) / 2;
      const qrY = 230;
      ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

      ctx.fillStyle = fgColor;
      ctx.font = '600 28px sans-serif';
      ctx.fillText(targetUrl.trim() || 'https://pavedossi.co.kr', canvas.width / 2, 1045);

      ctx.fillStyle = '#6E5649';
      ctx.font = '400 22px sans-serif';
      ctx.fillText('스마트폰 카메라로 스캔해 주세요', canvas.width / 2, 1098);

      const framedUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = framedUrl;
      link.download = `pavedossi-qr-card-${colorPresetId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerDownloadFeedback('카드형 이미지 저장됨');
    };
    qrImage.src = qrDataUrl;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E110B]/75 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF6F0] text-[#2C1A12] border border-[#C5A059]/40 rounded-t-md sm:rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#2C1A12]/10 px-5 sm:px-7 py-3.5">
          <span className="text-xs font-semibold tracking-[0.12em] text-[#87662A]">
            PRINT & BUSINESS CARD QR
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="QR 코드 창 닫기"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#2C1A12] hover:bg-[#2C1A12]/8 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left: Live Scannable QR Preview Card */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div
              className="w-full max-w-[260px] border border-[#C5A059]/50 rounded-sm p-5 flex flex-col items-center text-center"
              style={{ backgroundColor: activePreset.light, color: activePreset.dark }}
            >
              <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[0.14em]">
                PAVEDOSSI
              </span>
              <span className="mt-0.5 text-[11px] opacity-75">파베도씨 공식 홈페이지</span>

              <div className="mt-3 w-full aspect-square overflow-hidden">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`${targetUrl} 접속용 QR 코드`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs opacity-60">
                    QR 생성 중...
                  </div>
                )}
              </div>

              <span className="mt-2.5 text-[11px] font-medium break-all opacity-90">
                {targetUrl.trim() || 'https://pavedossi.co.kr'}
              </span>
            </div>
            <p className="mt-2.5 text-[11px] text-[#5C4438] text-center">
              지금 휴대폰 카메라로 비추어 바로 스캔 테스트를 해 보세요.
            </p>
          </div>

          {/* Right: Options & Print Download Actions */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <h2
                id="qr-modal-title"
                className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#2C1A12]"
              >
                명함 · 리플릿용 QR 코드
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A3429]">
                명함, 제품 박스 안내지, 오프라인 매장 POP에 바로 인쇄해 사용할 수 있는 고해상도 QR 코드입니다.
              </p>
            </div>

            {/* Destination URL Selector */}
            <div>
              <label
                htmlFor="qr-target-url"
                className="block text-xs font-semibold text-[#87662A]"
              >
                연결 주소 선택
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {URL_PRESETS.map((preset) => {
                  const selected = targetUrl === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setTargetUrl(preset.url)}
                      className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FFFFFF] text-[#4A3429] border-[#2C1A12]/15 hover:border-[#C5A059]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <input
                id="qr-target-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://pavedossi.co.kr"
                className="mt-2.5 w-full min-h-[42px] bg-[#FFFFFF] border border-[#2C1A12]/20 rounded-sm px-3 py-2 text-xs sm:text-sm text-[#2C1A12]"
              />
            </div>

            {/* Color Theme Selector */}
            <div>
              <span className="block text-xs font-semibold text-[#87662A]">
                인쇄 색상 스타일
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const selected = colorPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setColorPresetId(preset.id)}
                      className={`min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-[#2C1A12] text-[#FAF6F0] border-[#2C1A12]'
                          : 'bg-[#FFFFFF] text-[#4A3429] border-[#2C1A12]/15 hover:border-[#C5A059]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 border border-black/20"
                        style={{ backgroundColor: preset.dark }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Download Buttons */}
            <div className="pt-2 border-t border-[#2C1A12]/10 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#2C1A12] px-4 py-2.5 text-xs font-medium text-[#FAF6F0] rounded-sm hover:bg-[#3D251A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#C5A059]" />
                  <span>QR 원본 PNG 저장</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#2C1A12]/25 bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#2C1A12] rounded-sm hover:bg-[#F3ECE2] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#87662A]" />
                  <span>인쇄소용 SVG 벡터</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadFramedCardPng}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#C5A059]/60 bg-[#F3ECE2] px-4 py-2.5 text-xs font-semibold text-[#2C1A12] rounded-sm hover:bg-[#C5A059]/20 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#87662A]" />
                <span>로고·도메인 포함 안내 카드 이미지 저장 (PNG)</span>
              </button>

              {downloadedLabel && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#87662A]">
                  <Check className="h-3.5 w-3.5" />
                  <span>{downloadedLabel} — 다운로드 폴더를 확인해 주세요.</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
