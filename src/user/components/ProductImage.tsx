import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-center justify-center overflow-hidden bg-[#fffaf0] ${className}`}
      >
        <img src="/assets/aistudio/lorena-logo-placeholder.svg" alt="" aria-hidden="true" className="h-[82%] w-[82%] object-contain" />
      </div>
    );
  }

  return (
    <span className={`relative block overflow-hidden bg-[#fffaf0] ${className}`}>
      {!isLoaded && <img src="/assets/aistudio/lorena-logo-placeholder.svg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain p-[8%]" />}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`relative z-10 h-full w-full object-cover transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </span>
  );
}
