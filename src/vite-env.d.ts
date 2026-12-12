/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEGA_S4_PUBLIC_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
