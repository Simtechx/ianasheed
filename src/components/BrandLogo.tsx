import { BRAND_LOGO_SRC, BRAND_NAME } from "@/lib/brand";

interface BrandLogoProps {
  className?: string;
  title?: string;
}

const BrandLogo = ({ className = "", title }: BrandLogoProps) => (
  <img
    src={BRAND_LOGO_SRC}
    alt={BRAND_NAME}
    title={title ?? `${BRAND_NAME} — home`}
    className={className}
    width={36}
    height={36}
    decoding="async"
  />
);

export default BrandLogo;