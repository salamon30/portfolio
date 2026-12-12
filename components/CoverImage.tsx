import Image from "next/image";
import { COVER_SIZES } from "@/lib/coverSizes";

/** PNG/JPG go through Next's optimizer (AVIF/WebP, sized per screen); SVG and GIF are served as-is. */
const isRaster = (src: string) => /\.(png|jpe?g|webp)$/i.test(src);

/** Screenshots of white app UIs: dimmed a little in dark mode so they don't glare next to dark covers. */
const LIGHT_COVERS = new Set([
  "/projects/predictive-maintenance.png",
  "/projects/medical-ai-paper-qa.png",
  "/projects/sensor-anomaly-detection.png",
]);

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Tells the browser how wide the image is drawn, so phones download a small file. */
  sizes: string;
  /** Fill a sized parent box (cards) instead of keeping the image's own height (detail page). */
  fill?: boolean;
  /** Load first: for the image that is the biggest thing on screen. */
  priority?: boolean;
};

export default function CoverImage({ src, alt, className: cls, sizes, fill, priority }: Props) {
  const [width, height] = COVER_SIZES[src] ?? [1600, 900];
  const className = LIGHT_COVERS.has(src) ? `${cls ?? ""} cover-dim` : cls;
  if (!isRaster(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        className={className}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }
  if (fill) {
    return <Image src={src} alt={alt} fill sizes={sizes} className={className} priority={priority} />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      priority={priority}
    />
  );
}
