import { useState, type ReactNode } from "react";
import { mediaUrl } from "@/lib/media";

interface CoverImageProps {
  coverKey: string | null | undefined;
  alt?: string;
  className?: string;
  fallback?: ReactNode;
}

/** Cover art from MEGA via /api/media — hides broken-image icons on failure. */
const CoverImage = ({ coverKey, alt = "", className = "", fallback }: CoverImageProps) => {
  const src = mediaUrl(coverKey);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <>{fallback ?? null}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};

export default CoverImage;
