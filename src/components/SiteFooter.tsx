interface SiteFooterProps {
  visible: boolean;
}

const SiteFooter = ({ visible }: SiteFooterProps) => {
  if (!visible) return null;

  return (
    <footer
      className="fixed left-0 right-0 z-40 h-11 flex items-center justify-between px-4 md:px-6 chrome-surface-strong border-t bottom-14 md:bottom-0"
    >
      <p className="text-[11px] tracking-wide text-muted-foreground">
        iSites by <span className="text-cream/80">Simtech X</span>
      </p>
      <span className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground/70">
        iAnasheed
      </span>
    </footer>
  );
};

export default SiteFooter;
