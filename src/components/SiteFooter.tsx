import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";

interface SiteFooterProps {
  visible: boolean;
}

const SiteFooter = ({ visible }: SiteFooterProps) => (
  <footer
    className={`fixed inset-x-0 z-40 h-11 flex items-center justify-between px-4 lg:px-6 chrome-surface-strong border-t bottom-[calc(3.75rem+env(safe-area-inset-bottom))] lg:bottom-0 transition-[opacity,transform] duration-300 ease-out ${
      visible
        ? "opacity-100 translate-y-0"
        : "opacity-0 translate-y-2 pointer-events-none"
    }`}
    aria-hidden={!visible}
  >
    <p className="text-[11px] tracking-wide text-muted-foreground">
      iSites by <span className="text-cream/80">Simtech Sounds</span>
    </p>
    <Link
      to="/"
      className="flex items-center gap-2 text-muted-foreground/80 hover:text-cream transition-colors"
      title="Home"
      tabIndex={visible ? 0 : -1}
    >
      <BrandLogo className="w-6 h-6 rounded-full object-cover opacity-90" />
      <span className="text-[10px] uppercase tracking-[1.5px]">iAnasheed</span>
    </Link>
  </footer>
);

export default SiteFooter;
