import { useState } from 'react';
import { Compass } from 'lucide-react';
import { TourScenicArtwork } from './TourScenicArtwork';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({ src, alt, title, className = '' }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src.startsWith('art:')) {
    return (
      <TourScenicArtwork
        variant={src.slice(4)}
        alt={alt}
        className={className}
      />
    );
  }

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-7 h-7 text-[#0F766E] mb-3 stroke-[1.5]" />
        <p className="font-display text-xl text-slate-800">{title ?? alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
