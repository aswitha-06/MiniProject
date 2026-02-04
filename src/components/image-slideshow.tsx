'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

const FADE_DURATION = 5000; // 5 seconds per slide

const slideshowImages = PlaceHolderImages.filter(img => img.id.startsWith('hero-'));

const ImageSlideshow = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (slideshowImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slideshowImages.length);
    }, FADE_DURATION);

    return () => clearInterval(interval);
  }, []);
  
  if (slideshowImages.length === 0) return null;

  return (
    <div className="relative w-full h-full">
      {slideshowImages.map((image, index) => (
        <Image
          key={image.id}
          src={image.imageUrl}
          alt={image.description}
          data-ai-hint={image.imageHint}
          fill
          className={cn(
            'object-cover transition-opacity duration-2000 ease-in-out',
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          )}
          priority={index === 0}
        />
      ))}
    </div>
  );
};

export default ImageSlideshow;
