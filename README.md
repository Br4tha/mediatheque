# Médiathèque — TP final React

Auteur : LOGOLOGOFOLAU Manaïa

Catalogue de livres avec emprunts, connexion et administration.
Stack : Vite, React 19, TypeScript, Zod, TanStack Query, React Router 7, Zustand,
React Hook Form, Tailwind CSS 4, shadcn/ui, Vitest + Testing Library + MSW.

## Lancer

Node ≥ 22.12.

```bash
npm install
npm run db:reset   # crée db.json à partir de db.seed.json
npm run api        # terminal 1 : API json-server sur le port 3001
npm run dev        # terminal 2 : http://localhost:5173
```

Comptes : `lea@mediatheque.fr` / `lea`, `tom@mediatheque.fr` / `tom`, `admin@mediatheque.fr` / `admin`.

## Vérifier

```bash
npm run typecheck
npm run lint
npm run build
npm run test:run
node scripts/check-db.ts db-corrompu.json
```

## Organisation

```
src/
├─ main.tsx            point d'entrée : crée le QueryClient et le routeur
├─ app/                App, routeur, layout, page d'erreur
├─ features/
│  ├─ books/           catalogue, fiche, emprunt, administration (index.ts = API publique)
│  ├─ auth/            connexion, session (Zustand), routes protégées
│  ├─ loans/           « Mes emprunts »
│  └─ theme/           thème clair / sombre
├─ shared/             http.ts, format.ts, composants d'interface (shadcn/ui)
└─ test/               MSW (mini API en mémoire), renderApp
```

Les réponses aux questions du TP sont dans [REPONSES.md](REPONSES.md).
