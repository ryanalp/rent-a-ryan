'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  sizes?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'object-cover',
  containerClassName = 'relative w-full h-full',
  priority = false,
  sizes = '(max-width: 768px) 100vw, 480px',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${containerClassName} flex flex-col items-center justify-center gap-2 bg-light-surface-container-low text-light-on-surface-variant p-4 text-center`}
      >
        <ImageOff className="w-7 h-7 text-light-primary" aria-hidden="true" />
        <span className="font-mono text-mono-sm">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        referrerPolicy="no-referrer"
        className={className}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
