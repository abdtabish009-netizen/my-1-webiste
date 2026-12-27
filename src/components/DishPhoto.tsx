import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishPhotoProps {
  src: string;
  alt: string;
  crop?: 'full' | 'left-half' | 'right-half';
  fallbackAccent?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function DishPhoto({
  src,
  alt,
  crop = 'full',
  fallbackAccent = '#C8232C',
  className = '',
  loading = 'lazy',
}: DishPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center w-full h-full overflow-hidden bg-[#2B1810] text-[#F6EFE2] ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 25%, ${fallbackAccent}55, transparent 60%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-8 h-8 opacity-75 mb-2" />
        <span className="font-display text-lg tracking-wide text-center px-4">{alt}</span>
      </div>
    );
  }

  if (crop === 'left-half' || crop === 'right-half') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#22140F] ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`absolute top-0 h-full w-[200%] max-w-none object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
            crop === 'left-half' ? 'left-0' : '-left-[100%]'
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#22140F] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
      />
    </div>
  );
}
