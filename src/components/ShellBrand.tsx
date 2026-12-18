import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

type ShellBrandProps = {
  compact?: boolean;
  onNavigate?: () => void;
};

const ShellBrand = ({ compact = false, onNavigate }: ShellBrandProps) => (
  <Link
    to="/"
    onClick={onNavigate}
    className="flex items-center gap-3 min-w-0"
    aria-label={`${BRAND_NAME} Audio Library home`}
  >
    <BrandLogo className="size-10 shrink-0 rounded-full object-cover" />
    {compact ? null : (
      <span className={cn("shell-brand-text min-w-0 leading-tight")}>
        <span className="block text-base font-extrabold tracking-wide text-cream">{BRAND_NAME}</span>
        <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Audio Library
        </span>
      </span>
    )}
  </Link>
);

export default ShellBrand;
