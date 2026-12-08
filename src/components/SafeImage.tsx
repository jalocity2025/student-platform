import { useState } from 'react';
import { Monitor } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assetUrl';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0F2942] via-slate-900 to-sky-900 text-white p-6 text-center"
        role="img"
        aria-label={alt}
      >
        <Monitor className="w-10 h-10 text-sky-300" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-sm font-semibold text-sky-100">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolveAssetUrl(src)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
