import Image from 'next/image';
import { apiOrigin, projectMediaUrl } from '@/lib/api';

// Fills its positioned parent. Only images from our own API go through the optimizer.
export default function ProjectImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const url = projectMediaUrl(src);
  const origin = apiOrigin();
  const canOptimize = url.startsWith(`${origin}/`) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(origin);
  return <Image src={url} alt={alt} fill sizes={sizes} className={className} unoptimized={!canOptimize} />;
}
