/// <reference types="vite/client" />

// Les variables d'environnement lues par l'application (fichier .env).
// Vite ne les expose au navigateur que si elles commencent par VITE_.
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_PAGE_SIZE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
