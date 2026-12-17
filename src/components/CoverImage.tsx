import { useEffect, useState, type ReactNode } from "react";
import { getCachedMediaUrl, mediaUrl, resolveMediaUrl } from "@/lib/media";

interface CoverImageProps {
  coverKey: string | null | undefined;
  alt?: string;
  className?: string;
  fallback?: ReactNode;
  /** Eager + high fetch priority for above-the-fold covers. */
  priority?: boolean;
}

/** Cover art from MEGA — prefers a direct signed URL, falls back to /api/media. */
const CoverImage = ({
  coverKey,
  alt = "",
  className = "",
  fallback,
  priority = false,
}: CoverImageProps) => {
  const fallbackSrc = mediaUrl(coverKey);
  const [src, setSrc] = useState<string | undefined>(
    () => getCachedMediaUrl(coverKey) ?? fallbackSrc,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const cached = getCachedMediaUrl(coverKey);
    setSrc(cached ?? mediaUrl(coverKey));

    let cancelled = false;
    void resolveMediaUrl(coverKey).then((url) => {
      if (cancelled || !url) return;
      setSrc((prev) => (prev === url ? prev : url));
    });
    return () => {
      cancelled = true;
    };
  }, [coverKey]);

  if (!src || failed) {
    return (
      <span className={`block w-full h-full ${className}`} aria-hidden={!alt}>
        {fallback ?? null}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={300}
      height={300}
      className={className}
      style={{ aspectRatio: "1 / 1" }}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        // If direct signed URL fails, retry once via same-origin redirect.
        if (src !== fallbackSrc && fallbackSrc) {
          setSrc(fallbackSrc);
          return;
        }
        setFailed(true);
      }}
    />
  );
};

export default CoverImage;
