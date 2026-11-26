import { useState } from 'react'

type RoundedMediaProps = {
  src?: string
  alt: string
  variant: 'hero' | 'wide' | 'coach' | 'testimonial' | 'directory' | 'booking' | 'booking-history'
  priority?: boolean
}

export default function RoundedMedia({ src, alt, variant, priority = false }: RoundedMediaProps) {
  const [failedSource, setFailedSource] = useState<string>()

  return (
    <div className={`media media--${variant}`}>
      {src && src !== failedSource && (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSource(src)}
        />
      )}
    </div>
  )
}
