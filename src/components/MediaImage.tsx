import { useState } from 'react'
import { siteImages } from '../config/media'

type ImageName = keyof typeof siteImages

export function MediaImage({ image, alt, className = '' }: { image: ImageName; alt: string; className?: string }) {
  const asset = siteImages[image]
  const [failed, setFailed] = useState(false)

  if (failed) return <span className={`media-fallback ${className}`} aria-hidden="true"><span>{asset.label}<small>IMAGE COMING SOON</small></span></span>

  return <img className={className} src={asset.src} alt={alt} width={asset.width} height={asset.height} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}
