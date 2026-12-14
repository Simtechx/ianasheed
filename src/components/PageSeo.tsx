import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { seoForPath, setDocumentMeta } from "@/lib/seo";

/** Per-route title, description, canonical, and robots for client-side navigation. */
const PageSeo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const config = seoForPath(pathname);
    setDocumentMeta(config);
  }, [pathname]);

  return null;
};

export default PageSeo;