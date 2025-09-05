/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
}

const ProgressiveImage: React.FC<ProgressiveImageProps> = ({ src, alt, className }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!src) return;
    const img = new Image();
    img.src = src;
    img.onload = () => {
      // Add a small delay to make the transition smoother on fast connections
      setTimeout(() => setIsLoaded(true), 100); 
    };
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-gray-900 ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 shimmer-wrapper"></div>
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full h-full object-cover transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
};

export default ProgressiveImage;
