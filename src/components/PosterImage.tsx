'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Film, Star } from 'lucide-react';

interface PosterImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fallbackTitle?: string;
}

export const PosterImage: React.FC<PosterImageProps> = ({
  src,
  alt,
  fill = true,
  className = 'object-cover',
  priority = false,
  sizes,
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src || src === 'N/A') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#1f1f1f] to-[#121212] p-2 text-center select-none border border-[#2c2c2c]">
        <Film className="h-6 w-6 text-[#f5c518] mb-1.5 opacity-80" />
        <span className="text-[10px] font-bold text-zinc-300 line-clamp-2 leading-tight">
          {fallbackTitle || alt}
        </span>
        <div className="flex items-center gap-0.5 text-[9px] text-[#f5c518] font-bold mt-1">
          <Star className="h-2.5 w-2.5 fill-[#f5c518]" />
          <span>IMDb</span>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      unoptimized
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setHasError(true)}
    />
  );
};
