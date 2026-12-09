/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** "off" makes the browser call Supabase directly instead of through /supabase on our own site. */
  readonly VITE_SUPABASE_PROXY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
