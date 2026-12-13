import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";

const NotFound = () => (
  <div className="flex min-h-[60vh] items-center justify-center px-4">
    <div className="text-center max-w-md">
      <BrandLogo className="w-16 h-16 rounded-full mx-auto mb-5 object-cover ring-2 ring-white/10" />
      <div className="text-[11px] uppercase tracking-[1.5px] text-gold font-medium mb-2">Lost path</div>
      <h1 className="text-cream text-3xl font-light mb-3">Page not found</h1>
      <p className="text-muted-foreground text-sm mb-6">
        This route isn’t part of the library. Head home and keep listening.
      </p>
      <Link
        to="/"
        className="inline-flex bg-cream text-background px-6 py-2.5 rounded-full text-sm font-medium hover:bg-cream-soft transition-colors"
      >
        Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;