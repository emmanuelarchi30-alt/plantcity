import { useEffect, useState } from 'react';

interface SafeImageProps {
  src: string | undefined;
  alt: string;
  className?: string;
  fallback?: string;
}

export function SafeImage({ src, alt, className = '', fallback = '/placeholder.svg' }: SafeImageProps) {
  const [imageSrc, setImageSrc] = useState(src || fallback);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    setImageSrc(src || fallback);
  }, [src, fallback]);

  const handleError = () => {
    if (!hasError && imageSrc !== fallback) {
      setHasError(true);
      setImageSrc(fallback);
    }
  };

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onError={handleError}
      loading="lazy"
    />
  );
}