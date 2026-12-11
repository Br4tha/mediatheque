# TP final « Médiathèque » — Réponses

**Étudiant : LOGOLOGOFOLAU Manaïa**

Dépôt git : https://github.com/Br4tha/mediatheque

Rendu : archive zip du projet (sans `node_modules`, à réinstaller avec `npm install`).

Lancer le projet (Node ≥ 22.12) :

```bash
npm install
npm run db:reset      # crée db.json à partir de db.seed.json
npm run api           # terminal 1 : API sur http://localhost:3001
npm run dev           # terminal 2 : http://localhost:5173
npm run test:run      # tests (sans API)
```

> Pour les expérimentations (E…), j'indique ce qu'on observe et pourquoi. Les messages de TypeScript, du linter et des tests (E1.x, E2.1, E3.4, E4.6, E14.x) ont été relevés en rejouant réellement l'expérience. Elles ont été remises
> dans leur état nominal : le code rendu est l'état final de l'étape 14.

---

## Étape 0 : Créer le projet

**E0.1** La page s'affiche quand même en `npm run dev` : Vite ne fait que *retirer* les types (il ne vérifie rien). `npm run typecheck` signale `TS2322: Type 'string' is not assignable to type 'number'`, et `npm run build` échoue car il commence par `tsc -b`.

**E0.2** `import.meta.env.API_URL` vaut `undefined`, avant comme après la relance de Vite : seules les variables préfixées `VITE_` sont exposées au code du navigateur (les autres peuvent contenir des secrets). Les variables sont lues au démarrage du serveur : un changement du `.env` n'est pris en compte qu'après un redémarrage (Vite redémarre parfois tout seul en détectant la modification). Après relance, `VITE_API_URL` n'existe plus non plus : les appels partent vers `undefined/books`.

**E0.3** Avec `strictPort: true`, le second serveur s'arrête : « Port 5173 is already in use ». Sans, il démarre sur 5174 — et le proxy, les URL notées, les favoris pointent alors vers la mauvaise instance sans qu'on s'en rende compte.

**E0.4** `localhost:3001/users` et `/api/users` renvoient 403 (règle de `server.mjs`). Le `POST /api/login` renvoie 200 et l'utilisateur **sans** son mot de passe.

**E0.5** La durée se lit dans l'onglet Réseau, colonne « Temps » (ou le détail « Timing » de la requête) : ≈ 2 s.

**Q0.1** Le navigateur appelle la même origine (`localhost:5173`) : pas de problème de CORS, et le code ne connaît qu'une URL relative (`/api`). En production, il faudra que le serveur web (nginx, la plateforme d'hébergement…) relaie `/api` vers le backend, ou que l'API autorise l'origine du front (en-têtes CORS) et que `VITE_API_URL` contienne son URL complète.

**Q0.2** Ce sont deux outils différents : Vite *résout* les imports au moment de construire le bundle, TypeScript *vérifie* les types. Sans l'alias dans Vite : tsc est content mais l'application plante (« Failed to resolve import "@/…" »). Sans l'alias dans le tsconfig : l'application marche mais tsc et l'éditeur signalent « Cannot find module '@/…' » (et plus d'autocomplétion).

**Q0.3** Critère : le code est-il utilisé **dans le navigateur, à l'exécution** ? `react` et `zod` → `dependencies`. `json-server` (serveur de dev) et `tailwindcss` (outil de build qui génère du CSS) → `devDependencies`.

**Q0.4** `tsc -b` vérifie les types ; `vite build` ne fait que les effacer. `vite build` seul produirait un bundle à partir du code de E0.1, alors qu'il contient une erreur de type.

**Q0.5** Non : tout ce qui commence par `VITE_` est **copié en clair dans le JavaScript envoyé au navigateur**. N'importe qui peut lire la clé. L'appel au service payant doit passer par un backend qui garde la clé secrète.

---

## Étape 1 : Le domaine, typé et validé

**E1.1** L'erreur est signalée sur `GENRE_LABELS` (et `GENRE_COLORS`) : `TS2741: Property 'poesie' is missing in type …`, grâce à `satisfies Record<Genre, string>`. Les lignes qui indexent ces objets avec un genre signalent aussi l'oubli.

**E1.2** `TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled`. Un `enum` génère du JavaScript : ce n'est pas un simple type qu'on peut effacer.

**E1.3** Sans `as const`, `GENRES` est un `string[]`, donc `Genre` devient `string`. Les erreurs apparaissent là où on indexe les objets de libellés ou de couleurs avec un genre : `TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ roman: string; … }'` (dans `GenreBadge`, `CatalogFilters`, `BookForm`). Les `satisfies Record<Genre, string>` ne détectent plus aucun oubli, et le type `Book["genre"]` devient un simple `string`.

**E1.4** Dans `db-corrompu.json`, l'année du livre n°2 est la **chaîne** `"1857"`. `z.number("Année obligatoire")` refuse tout ce qui n'est pas un nombre : le message personnalisé est celui de l'erreur de type.

**E1.5** À Paris (UTC+1), `new Date(2026, 0, 1, 0, 30)` est le 31 décembre 2025 à 23 h 30 en UTC : `toISOString()` renvoie `"2025-12-31"`. Il faut les composantes **locales** (`getFullYear`, `getMonth`, `getDate`).

**E1.6** `parse({})` **lève** une `ZodError` ; `safeParse({})` renvoie `{ success: false, error }`. `parse` quand une donnée invalide est un bug (on veut que ça casse), `safeParse` quand l'échec est un cas normal à traiter (formulaire, réponse d'API, localStorage).

**Q1.1** `Book` est **inféré** du schéma par `z.infer<typeof BookSchema>`. Au module 2, on écrivait le type `Card` *et* le prédicat `isCard` à la main : deux descriptions à garder synchronisées. Ici, la forme n'est écrite qu'une fois (le schéma), qui donne à la fois le type et la validation.

**Q1.2** Le formulaire saisit ce que l'utilisateur connaît (`BookInputSchema`) ; l'API renvoie en plus ce que le serveur gère (`BookSchema`). Le formulaire ne doit jamais envoyer `id`, `borrowedBy`, `dueDate` : c'est le serveur qui les attribue.

**Q1.3** JSON n'a pas de type « date » : un `Date` est sérialisé en chaîne de toute façon. Une date ISO `"2026-12-09"` est lisible, triable comme du texte, et sans fuseau horaire (une date de retour est un jour, pas un instant).

**Q1.4** Créer un `Intl.DateTimeFormat` est coûteux (chargement des données de langue) : on le fait une fois, pas à chaque appel/rendu. `"2026-12-09"` est interprété comme **minuit UTC** ; formaté dans le fuseau local d'un utilisateur en Amérique (UTC-5), ce serait le 8 décembre à 19 h. Formater en UTC garantit le même jour partout.

**Q1.5** Avec `: Record<string, string>`, l'oubli d'un genre n'est plus détecté (n'importe quelle clé convient). On perd aussi le type précis : `GENRE_LABELS.xyz` compile, et les clés ne sont plus connues de l'autocomplétion.

---

## Étape 2 : Composants et listes

**E2.1** La console affiche « Each child in a list should have a unique "key" prop » ; le linter signale `react/jsx-key`.

**E2.2** Avec `[]`, `[].length && …` vaut `0`, et React **affiche** le nombre `0`. Il faut écrire `books.length > 0 && …`.

**E2.3** On voit deux astérisques (ou plus) : en développement, `StrictMode` rend chaque composant deux fois pour révéler les rendus impurs. Muter une prop est interdit : un composant doit être une fonction pure.

**E2.4** TypeScript : « Property 'bookCard' does not exist on type 'JSX.IntrinsicElements' ». En JavaScript (module 1), le navigateur créait un élément HTML inconnu `<bookcard>` vide, avec seulement un avertissement.

**E2.5** TypeScript refuse : `children` est obligatoire dans `PanelProps`. C'est voulu : un panneau sans contenu n'a pas de sens.

**Q2.1** Composants : `App` (puis les pages), `Panel`, `BookGrid`, `BookCard`, `GenreBadge`, `Availability` (6 *types* de composants). Éléments : chaque balise JSX (`<article>`, `<h2>`, `<p>`…) produit un élément à chaque rendu. Instances de `BookCard` : une par livre affiché (6 à l'étape 2, 8 par page ensuite).

**Q2.2** `Availability` n'a besoin que de deux champs : il se contente du minimum. On peut alors l'appeler avec un objet qui n'est pas un livre complet, par exemple `<Availability book={{ borrowedBy: "u2", dueDate: "2026-12-09" }} />` (dans un test ou un aperçu).

**Q2.3** La `key` identifie *l'instance* : avec l'index, après un tri, la première instance (et son state) reçoit un autre livre. Avec `book.id`, le state suit le livre (vérifié en E3.3).

**Q2.4** Ce sont des *breakpoints* : 2 colonnes à partir de 640 px (`sm`), 4 à partir de 1024 px (`lg`), 1 colonne en dessous (mobile d'abord).

---

## Étape 3 : State, événements, valeurs dérivées

**E3.1** Rien ne change à l'écran : (1) modifier une variable locale ne déclenche pas de nouveau rendu ; (2) même s'il y en avait un, la variable serait recréée à `false` à chaque appel de la fonction.

**E3.2** L'ancienne valeur : `filters` est la valeur *de ce rendu* (une photo). La nouvelle ne sera visible qu'au rendu suivant.

**E3.3** C'est la carte en **première position** qui est ouverte (un autre livre). Avec `key={index}`, React garde l'instance n°0 et son state `showDetails`, et lui donne simplement un autre livre.

**E3.4** Le linter signale `react(set-state-in-effect)` : « Calling setState synchronously within an effect can trigger cascading renders ». Refus : (1) un rendu de trop à chaque changement (rendu avec l'ancienne liste, puis l'effet, puis un nouveau rendu) ; (2) deux sources de vérité qui peuvent se désynchroniser. Une valeur dérivée se **calcule pendant le rendu**.

**E3.5** L'affichage semble identique, mais `BookCard` n'est plus un composant : ses hooks appartiennent à `BookGrid`. Quand le nombre de livres change, le nombre de hooks change : « Rendered fewer hooks than expected ».

**E3.6** Avec le Compiler, les composants portent un badge « Memo » (mémoïsation automatique). Sans le plugin, le badge disparaît.

**Q3.1** `App` affiche à la fois les filtres et la grille : le state doit vivre dans le plus proche parent commun (*lifting state up*). Dans `CatalogFilters`, la grille n'y aurait pas accès.

**Q3.2** Seule la carte s'en sert : le garder local évite de re-rendre toute l'application, et chaque carte a son propre état.

**Q3.3** La forme fonctionnelle part de la **dernière** valeur, pas de celle de la photo du rendu. `setFilters({ ...filters, ...changes })` est faux quand deux mises à jour ont lieu dans le même événement (ou dans un callback asynchrone) : la seconde écrase la première.

**Q3.4** `as Genre` *ment* au compilateur : la valeur inconnue passerait comme un `Genre`, `GENRE_LABELS[genre]` vaudrait `undefined`, et le bug apparaîtrait loin de sa cause. `parseGenre` vérifie et retombe sur `"tous"`.

---

## Étape 4 : Charger à la main

**E4.1** Deux requêtes : `StrictMode` monte, démonte et remonte les composants en développement, donc l'effet s'exécute deux fois. Ce n'est pas un bug (il n'y a qu'une exécution en production) : c'est un test que l'effet sait se nettoyer. Le drapeau `ignore` fait ignorer la réponse du premier montage.

**E4.2** TypeScript refuse : une fonction `async` renvoie une `Promise`, alors qu'un effet doit renvoyer rien ou une fonction de nettoyage. On écrit une fonction async *dans* l'effet.

**E4.3** Sans `ignore`, les réponses arrivent dans le désordre : la dernière arrivée gagne, et le `<select>` peut afficher « essai » avec des livres de science-fiction (*race condition*). Avec `ignore`, seule la réponse de l'effet courant est prise en compte.

**E4.4** « Erreur 404 ». Sans le test `!response.ok`, `fetch` ne lève **pas** d'erreur sur un 404 : on validerait le corps d'erreur et on obtiendrait « Réponse inattendue du serveur ».

**E4.5** L'écran affiche « Réponse inattendue du serveur ». La console affiche le `prettifyError` avec les mêmes 3 problèmes que `check-db.ts` (année en chaîne, genre `poesie`, auteur absent).

**E4.6** Le linter signale `react-hooks/exhaustive-deps` (genre manquant). Changer de genre ne recharge plus rien : la liste reste celle du premier genre.

**Q4.1** Avec trois states, on peut représenter des états absurdes : `isLoading: true` *et* une `error`, ou des `books` *et* une erreur. L'union discriminée garantit un seul état à la fois, et TypeScript n'autorise `state.books` que si `status === "success"`.

**Q4.2** Appeler `setState` de façon synchrone dans un effet provoque un rendu en cascade (rendu → effet → nouveau rendu). Le linter suggère que ce state devrait être dérivé ou mis à jour dans un événement.

**Q4.3** Oui, la requête repart et « Chargement… » réapparaît : rien n'est mis en cache. Il manque : un cache par clé, la déduplication des requêtes identiques, les nouvelles tentatives, l'annulation, le rechargement en arrière-plan (*stale-while-revalidate*), le rechargement au retour sur l'onglet, l'invalidation après une mutation.

**Q4.4** Pour décider quoi afficher : la fiche (404 → « Ce livre n'existe pas. »), la connexion (401 → « E-mail ou mot de passe incorrect »), l'emprunt (409 `already_borrowed` / `loan_limit`), l'ajout de livre (409 `isbn_taken` sur le champ ISBN).

---

## Étape 5 : TanStack Query

**E5.1** Sans `genre` dans la clé, tous les genres partagent la même entrée de cache : changer de genre affiche les livres déjà en cache (une seule entrée dans les devtools) et ne recharge pas.

**E5.2** 4 requêtes (1 + 3 nouvelles tentatives), avec des délais croissants (1 s, 2 s, 4 s) : ≈ 7 s avant le message. Option `retry` (et `retryDelay`).

**E5.3** Non : « sf » est affiché tout de suite depuis le cache. Une requête repart en arrière-plan (l'entrée était `stale`), visible dans l'onglet Réseau et comme `fetching` dans les devtools.

**E5.4** Au retour sur l'onglet, les requêtes `stale` sont relancées (`refetchOnWindowFocus`). Avec `staleTime: 10_000`, aucune requête dans les 10 s : la donnée est encore « fraîche ». (Ce réglage est gardé dans le code final.)

**E5.5** Une seule requête « tous » : `BookTotal` et le catalogue utilisent la même clé, TanStack Query **déduplique**.

**E5.6** Non : chaque genre a sa propre clé, et l'écran affiche toujours l'entrée de la clé courante. Une réponse en retard remplit sa propre entrée sans écraser l'affichage.

**Q5.1** Ils ont disparu du code : TanStack Query gère l'état (`isPending`, `isError`, `data`), ignore les réponses obsolètes (clé), et `refetch` remplace le compteur `attempt`.

**Q5.2** `isPending` : aucune donnée encore. `isFetching` : une requête est en cours (même avec des données en cache). Au retour sur « sf » : `isPending` faux, `isFetching` vrai.

**Q5.3** `staleTime` : durée pendant laquelle une donnée est considérée fraîche (pas de rechargement). `gcTime` : durée de conservation d'une entrée qui n'est plus utilisée avant suppression (5 min par défaut). Danger d'un long `staleTime` : la disponibilité d'un livre, un stock, un solde — on afficherait « Disponible » alors qu'il vient d'être emprunté.

**Q5.4** La clé et la fonction de chargement sont écrites une seule fois : pas de clé mal recopiée, typage automatique de `data`, et la même définition sert à `useQuery`, `prefetchQuery`, `ensureQueryData`, `setQueryData`, `invalidateQueries`.

---

## Étape 6 : React Router

**E6.1** Le `<a href>` recharge toute la page (une requête « Doc » part) : l'application redémarre, le cache de Query est vidé (les devtools sont vides).

**E6.2** Le layout s'affiche (en-tête) mais pas la page : `<Outlet />` est l'endroit où la route enfant est rendue.

**E6.3** `string | undefined` : React Router ne peut pas savoir statiquement quelle route a rendu ce composant (le composant pourrait être utilisé ailleurs que sous `:bookId`).

**E6.4** Le lien « Retour » ramène à « Tous les genres » : le filtre était dans un `useState`, perdu quand la page est démontée. Le bouton précédent aussi, pour la même raison.

**E6.5** Non : la fiche est dans le cache de Query (rafraîchie en arrière-plan si elle est `stale`).

**Q6.1** La route `/` (affiche `RootLayout`) puis son enfant `catalogue/:bookId` (affiche `BookPage` dans l'`<Outlet />`).

**Q6.2** Le routeur contient l'état de navigation : recréé à chaque rendu, on perdrait cet état, on relancerait les loaders et on démonterait toute l'application.

**Q6.3** `NavLink` est un `Link` qui sait s'il est actif (classe, `aria-current="page"`) : pour les menus. `Link` est une navigation déclenchée par un clic (c'est un vrai lien : accessible, ouvrable dans un nouvel onglet) ; `useNavigate` est une navigation **programmée** (après une connexion, une création…).

**Q6.4** `replace` remplace l'entrée `/` dans l'historique au lieu d'en ajouter une. Sans lui, « précédent » depuis `/catalogue` revient sur `/`, qui redirige aussitôt vers `/catalogue` : l'utilisateur est bloqué.

---

## Étape 7 : L'URL est un état

**E7.1** Oui : le nouvel onglet affiche les mêmes filtres, et « Retour au catalogue » / « précédent » retrouvent le genre (le défaut de E6.4 est corrigé pour « précédent » ; le lien « Retour » va sur `/catalogue` sans filtre).

**E7.2** Valeurs invalides → valeurs par défaut (tous les genres, page 1, tri par titre). Sans `.catch` sur `genre`, `parse` lève une `ZodError` pendant le rendu : c'est le `RouteError` (`errorElement`) qui s'affiche.

**E7.3** Avec `replace: true`, « précédent » quitte la recherche d'un coup. Avec `replace: false`, chaque lettre est une entrée d'historique : il faut faire « précédent » 4 fois. La première version est préférable : une frappe n'est pas une navigation.

**E7.4** Avec `keepPreviousData`, l'ancienne page reste affichée (en transparence) puis est remplacée. Sans, la grille disparaît au profit de « Chargement… » à chaque page : l'écran saute.

**E7.5** Toutes les listes partagent une entrée : changer de genre, de page ou de recherche n'affiche pas les bons livres. Plus grave qu'à l'étape 5, car il y a ici beaucoup plus de combinaisons (genre × tri × page × recherche) et la pagination affiche des résultats faux.

**E7.6** Une requête par lettre (8 pour « fondation ») ; seule la dernière est utile. (Bonus B1 : *debounce* ou `useDeferredValue`.)

**Q7.1** L'URL est une entrée externe : l'utilisateur peut la modifier, une ancienne version de l'application a pu écrire d'autres valeurs, un lien partagé peut être tronqué. Ce qu'on écrit n'est pas forcément ce qu'on relit.

**Q7.2** La page 3 de « tous » n'existe peut-être pas pour « sf » (1 seule page) : on afficherait une page vide.

**Q7.3** Client : instantané, pas de réseau à chaque frappe, fonctionne hors ligne. Serveur : on ne télécharge que ce qu'on affiche, ça passe à l'échelle. Côté client, ça devient lourd à partir de quelques centaines/milliers d'éléments (taille du téléchargement, mémoire, temps de rendu).

**Q7.4** Chaque frappe change la clé : `useSuspenseQuery` suspendrait le composant, et le `<Suspense>` remplacerait toute la page (filtres compris) par le spinner — le champ de recherche perdrait même le focus.

---

## Étape 8 : Ranger par feature

**E8.1** `no-restricted-imports` : « shared/ ne dépend d'aucune feature ».

**E8.2** Erreur « Importer une autre feature par son index.ts ». Correction : `import { bookQueries } from "@/features/books"`.

**E8.3** Non, il est refusé : le motif `@/features/*/**` vise aussi la feature elle-même. À l'intérieur d'une feature, on impose les chemins relatifs pour qu'elle reste autonome (on peut la déplacer ou la renommer sans toucher ses imports internes) et pour distinguer d'un coup d'œil un import interne d'un import vers une autre feature (qui, lui, passe forcément par l'`index.ts`).

> Remarque : avec la version d'oxlint installée (1.94), le motif de l'énoncé `@/features/*/*` ne bloquait
> que les chemins à exactement deux segments (`@/features/books/api`) et laissait passer
> `@/features/books/api/queries`. Les motifs ont été élargis en `@/features/*/**`, `@/features/**` et `@/app/**`.

**Q8.1** Tout ce qui concerne une fonctionnalité est au même endroit : on la comprend, la modifie, la supprime (`rm -r features/loans` + quelques lignes du routeur) sans chercher dans `components/`, `hooks/`, `api/`.

**Q8.2** `shared/` est réutilisé par toutes les features. S'il dépendait d'une feature, on aurait des dépendances circulaires, et `shared/` deviendrait un fourre-tout qu'on ne peut plus réutiliser ni tester isolément.

**Q8.3** Le linter : les autres features ne peuvent importer que l'`index.ts`. Tant que l'API publique ne change pas, les fichiers internes peuvent être modifiés librement.

---

## Étape 9 : Loaders, Suspense, erreurs

**E9.1** À l'étape 6, la page s'affichait puis montrait « Chargement du livre… » : la requête partait **après** le rendu. Avec le loader, la requête part **au clic** ; pendant l'attente, l'ancienne page reste affichée avec la barre de progression en haut, puis la fiche apparaît complète.

**E9.2** Le survol lance `GET /books/12`. Un clic dans la seconde n'en relance pas (donnée fraîche). 20 s plus tard, la donnée est `stale` : une requête repart. C'est le `staleTime: 10_000` du `QueryClient`.

**E9.3** L'erreur « boom » s'affiche sous l'en-tête (`errorElement` de la route sans path). Sans cet `errorElement`, c'est celui de la route `/` qui l'attrape : l'en-tête disparaît.

**E9.4** Oui, la page fonctionne : c'est le `<Suspense>` de `RootLayout` qui affiche le spinner. On a perdu le démarrage au clic (cascade rendu → requête) et la gestion du 404 par le routeur (l'erreur est levée au rendu).

**Q9.1** `useEffect` : après le premier rendu *et* l'affichage. `useQuery` : au rendu du composant (un peu plus tôt, mais toujours après la navigation). Loader : dès le début de la navigation, avant tout rendu de la page.

**Q9.2** Le cache est partagé : l'invalidation après un emprunt rafraîchit la fiche automatiquement, la même donnée sert au préchargement, au rafraîchissement en arrière-plan, au retour sur l'onglet. Avec `useLoaderData`, la donnée serait figée jusqu'à la prochaine navigation.

**Q9.3** `Book` (jamais `undefined`) : le composant ne s'affiche **que** quand la donnée est là ; sinon il suspend (Suspense) ou lève l'erreur (errorElement).

**Q9.4** Le catalogue change de clé à chaque filtre : on veut garder la page affichée (`keepPreviousData`) plutôt que de tout suspendre (Q7.4). La fiche a une donnée unique, chargée avant d'arriver : Suspense simplifie le composant (pas d'états de chargement/erreur).

---

## Étape 10 : Session et thème

**E10.1** « The result of getSnapshot should be cached to avoid an infinite loop » / « Maximum update depth exceeded » : le sélecteur renvoie un **nouvel objet** à chaque appel, Zustand croit que l'état a changé et re-rend en boucle. `useShallow((s) => ({ user: s.user }))` compare les propriétés une à une. (Plus simple : `useAuthStore((s) => s.user)`.)

**E10.2** `{"state":{"user":{…,"role":"member"}},"version":0}`. Avec `"admin"`, le lien « Administration » apparaît et `/admin` s'ouvre. C'est **l'API** qui doit vérifier les droits à chaque requête (jeton signé, session côté serveur) : le front n'est qu'une interface, il ne protège rien.

**E10.3** La session est perdue (déconnecté) : `merge` valide avec `PersistedAuthSchema`, `"superadmin"` n'est pas dans l'enum, la valeur est ignorée.

**E10.4** L'e-mail disparaît : après une Action, React **réinitialise** le formulaire (champs non contrôlés). `defaultValue={state.email}` le remet.

**E10.5** Non : `useFormStatus` lit le `<form>` **parent** du composant qui l'appelle. Dans `LoginPage`, le formulaire est un enfant : `pending` reste `false`.

**E10.6** On arrive sur `/catalogue`. Le test évite une *open redirect* : un lien piégé `…/login?redirect=https://site-pirate` enverrait la victime, après une vraie connexion, sur un faux site.

**Q10.1** De l'état **client global** (pas des données serveur, partagées par plusieurs écrans). Zustand : pas de Provider, des sélecteurs qui ne re-rendent que les composants concernés (un Context re-rend tous ses consommateurs), accessible hors React (tests, `setState`), et `persist` intégré.

**Q10.2** N'importe qui : l'utilisateur (devtools), une extension, un script injecté (XSS), une ancienne version de l'application avec un autre format. C'est une donnée externe.

**Q10.3** Cookie `httpOnly` (+ `Secure`, `SameSite`) : JavaScript ne peut pas le lire, donc une faille XSS ne peut pas voler le jeton. Le `localStorage` est lisible par tout script de la page.

**Q10.4** Deux champs, pas de validation complexe, pas d'erreur par champ : les Actions suffisent (formulaire natif, `pending`, fonctionne avec un `FormData`). React Hook Form serait surdimensionné.

**Q10.5** Oui : l'effet synchronise React avec un système **externe** (la classe de `<html>`, hors de l'arbre React). En E3.4, l'effet servait à calculer une donnée dérivée, ce qui se fait pendant le rendu.

---

## Étape 11 : Mutations

**E11.1** Sans `onSuccess`, la fiche affiche encore « Disponible » et le compteur ne bouge pas, jusqu'à ce que les données deviennent `stale` et soient rechargées (retour sur l'onglet après 10 s, nouvelle navigation…).

**E11.2** « Quelqu'un vient d'emprunter ce livre. », mais la fiche affiche toujours « Disponible » et le bouton : `onSuccess` n'invalide pas en cas d'erreur. Avec `onSettled` (succès **ou** échec), la fiche est rechargée et affiche « Emprunté, retour prévu le… ».

**E11.3** Avec `--delay 2000`, le livre disparaît **immédiatement** (optimiste). API arrêtée : il disparaît puis revient, avec le message d'échec.

**E11.4** Le livre ne revient pas tout de suite : `onSettled` invalide, mais l'API est arrêtée, donc le rechargement échoue et le cache garde la liste optimiste (fausse). `onError` remet la photo **immédiatement** et sans dépendre du réseau.

**E11.5** `splice` modifie le tableau en place : la « photo » `previous` est **le même tableau**, elle a aussi perdu le livre. Le retour arrière ne restaure rien. Principe : l'immutabilité (ne pas muter un état, en créer un nouveau).

**E11.6** Deux `PATCH` partent. Le premier réussit, le second reçoit 409 `already_borrowed` : on affiche « Quelqu'un vient d'emprunter ce livre. » alors que c'est nous.

**Q11.1** C'est une donnée **serveur** : elle doit rester synchronisée avec la base (un autre onglet, un autre appareil peuvent la changer). Le cache de Query la recharge et l'invalide ; dans Zustand, il faudrait le faire à la main (deux sources de vérité).

**Q11.2** Toutes les entrées dont la clé commence par `["books"]` : listes, fiches, emprunts. Elles sont marquées `stale` ; seules celles **utilisées par un composant affiché** (actives) sont rechargées tout de suite, les autres le seront à leur prochaine utilisation.

**Q11.3** Rendre ne peut pratiquement pas échouer et l'utilisateur veut un retour immédiat. Emprunter peut être refusé par le serveur (déjà emprunté, limite de 3) : un affichage optimiste montrerait un succès qui serait ensuite démenti.

**Q11.4** Une requête de la liste déjà en cours (rechargement en arrière-plan) pourrait arriver **après** la mise à jour optimiste et réafficher le livre rendu. `cancelQueries` l'annule.

**Q11.5** Le serveur reste indépendant de la langue et de l'interface ; le client choisit le message (traduction, ton, contexte : sur un champ, en toast…). Le code est stable et testable, le texte peut changer sans toucher l'API.

---

## Étape 12 : Formulaire d'administration

**E12.1** « Année obligatoire » : sans `valueAsNumber`, un `<input>` donne toujours une **chaîne** (`"1991"`), refusée par `z.number` — exactement comme le livre corrompu de E1.4.

**E12.2** ISBN existant : « Cet ISBN est déjà au catalogue », produit par le **serveur** (409 `isbn_taken`), placé sur le champ par `setError`. `9782253063338` : « Clé de contrôle invalide », produit par le **client** (Zod), sans aucune requête.

**E12.3** Non : `mutate` ne renvoie pas de promesse, `onSubmit` se termine tout de suite et `isSubmitting` repasse à `false`. On peut cliquer plusieurs fois et créer des doublons (ou recevoir `isbn_taken` sur son propre livre).

**E12.4** Dans le formulaire, seul le champ se met à jour : React Hook Form utilise des champs **non contrôlés** (lus via des refs). Dans la recherche, chaque frappe change l'URL et re-rend `CatalogPage`, les filtres et la grille (champ contrôlé + nouvelle requête).

**E12.5** Un fichier `AdminPage-xxxx.js` est téléchargé à la première ouverture de `/admin`. Il n'est jamais téléchargé pour Léa (redirigée avant d'afficher la page).

**E12.6** Le focus va dans le champ « Titre » (le `label` est relié par `htmlFor`/`id`). Après une erreur, l'input porte `aria-invalid="true"` et `aria-describedby="…-error"` : un lecteur d'écran annonce le champ comme invalide et lit le message.

**Q12.1** Un seul : `schemas.ts` (`min(1500, …)`). Le type, le formulaire, la réponse de l'API et le script `check-db.ts` suivent.

**Q12.2** La validation client se contourne (devtools, `fetch` dans la console, autre client) : elle sert le confort, le serveur garantit l'intégrité. L'unicité dépend de **toute la base**, que seul le serveur connaît, et doit être vérifiée au moment de l'écriture (deux personnes peuvent ajouter le même ISBN en même temps).

**Q12.3** Connexion : 2 champs, pas de validation par champ, une seule erreur globale → les Actions natives de React 19 suffisent. Ajout de livre : 5 champs, validation Zod partagée, erreurs par champ (client et serveur), champs numériques → React Hook Form + `zodResolver`.

---

## Étape 13 : Tailwind et shadcn/ui

**E13.1** Le contenu de la modale est rendu à la fin de `<body>` (un *portail*), hors de `#root`. Le contexte React suit l'**arbre des composants**, pas l'arbre du DOM : `BookForm` reste un descendant de `QueryClientProvider` dans l'arbre React.

**E13.2** Le focus reste **piégé** dans la modale (il boucle sur ses éléments). À la fermeture (Échap), il revient sur le bouton « Nouveau livre » qui l'avait ouverte.

**E13.3** La fausse modale est coupée et positionnée par rapport au parent : `transform` crée un nouveau bloc conteneur pour `fixed`, et `overflow-hidden` la rogne. Avec `createPortal(…, document.body)`, elle couvre tout l'écran.

**E13.4** `cn("px-2 text-sm", "px-4")` donne `"text-sm px-4"` : le conflit est résolu. Avec la concaténation, les deux classes sont présentes et c'est **l'ordre dans la feuille CSS** (pas dans la chaîne) qui décide : on ne peut pas prévoir laquelle gagne.

**E13.5** Exemple relevé et corrigé : bouton de thème sans nom explicite → ajout d'un `aria-label` (« Passer au thème sombre »). Les champs ont tous un label associé (composant `Field`).

**Q13.1** Avantage : le code est à nous, on le modifie librement (pas de surcouche de surcharge de styles), pas de dépendance à une version. Inconvénient : pas de mise à jour automatique — les correctifs de shadcn doivent être reportés à la main.

**Q13.2** Headless (Radix) : comportement et accessibilité (focus, clavier, ARIA) **sans style** ; on fournit le design. Kit complet (MUI) : composants déjà stylés selon un design system ; rapide, mais personnaliser profondément est difficile.

**Q13.3** Le CSS-in-JS au runtime calcule et injecte des styles **pendant le rendu** dans le navigateur : coût à chaque rendu, incompatible avec le streaming/Server Components. Tailwind génère un fichier CSS **statique au build** : aucun coût à l'exécution.

---

## Étape 14 : Tests

**E14.1** Le test « affiche une erreur 500 » échoue (timeout) : avec 3 nouvelles tentatives (1 s, 2 s, 4 s), l'alerte arrive après le délai par défaut de `findBy` (1 s).

**E14.2** `getByRole` cherche **immédiatement** : la donnée n'est pas encore arrivée, le test échoue (« Unable to find role… »). `findBy` attend (et réessaie) jusqu'à 1 s.

**E14.3** « filtre par genre et écrit le filtre dans l'URL » échoue (la liste ne change pas). Ce test vérifie le comportement visible, pas l'implémentation : il attrape un vrai bug.

**E14.4** MSW affiche `[MSW] Error: intercepted a request without a matching request handler` avec `POST …/api/login`, et la requête échoue (erreur réseau) : la page affiche « La connexion a échoué, réessayez. » et les tests de connexion échouent. C'est l'option `onUnhandledFrame: "error"` de `server.listen` qui transforme une requête non prévue en erreur.

**E14.5** Avec `toISOString`, deux tests échouent : « toIsoDate à 0 h 30 » (`"2025-12-31"` au lieu de `"2026-01-01"`) et « addDays » (`"2027-01-14"` au lieu de `"2027-01-15"` : minuit à Paris est encore la veille en UTC). Sans `TZ: "Europe/Paris"` dans la configuration et lancés avec `TZ=UTC`, les 31 tests **passent** : le bug n'apparaît que dans certains fuseaux. Fixer `TZ` garantit que les tests donnent le même résultat sur tous les postes (et révèlent ce bug partout).

**E14.6** Ici, les 31 tests passent encore : mon handler « erreur 500 » est déclaré avec `{ once: true }` (il ne sert qu'une fois), et dans `LoansPage.test.tsx` chaque test ajoute son propre handler, qui passe devant l'ancien. Mais c'est fragile : sans `once`, le handler 500 resterait actif après son test, et les tests suivants du fichier recevraient des 500 et échoueraient pour une raison qui n'est pas la leur. Les résultats dépendraient alors de l'ordre des tests. `resetHandlers()` remet les handlers d'origine après chaque test.

**Q14.1** MSW intercepte au niveau **réseau** : tout notre code est exécuté (`http.ts`, `fetch`, les en-têtes, `URLSearchParams`, le parsing, la validation Zod, `HttpError`). Avec `vi.mock`, toute cette couche serait remplacée et non testée, et le test dépendrait du découpage interne des fichiers.

**Q14.2** C'est ainsi que l'utilisateur (et les technologies d'assistance) trouvent les éléments : le test vérifie aussi l'accessibilité, et ne casse pas quand on change le style. Un `data-testid` n'a aucun sens pour l'utilisateur.

**Q14.3** Pour qu'aucun test ne voie le cache d'un autre (données d'un test précédent → faux positifs, résultats dépendant de l'ordre).

**Q14.4** Unitaires : `format.test.ts`, `schemas.test.ts`, `search.test.ts` (fonctions pures). Intégration : `CatalogPage`, `LoginPage`, `AdminPage`, `LoansPage` (toute l'application montée, réseau simulé). Reste pour un test de bout en bout : le vrai navigateur (CSS, portails, focus réel), le vrai serveur et ses règles, le proxy Vite, le `localStorage` réel entre deux rechargements, le build de production.

---

## Notes sur l'implémentation

- **Recherche et `trim`** : le schéma de l'URL « trim » la recherche ; si on réinjectait cette valeur dans le champ, on ne pourrait pas taper d'espace (« le petit »). `CatalogPage` passe donc la saisie brute (`params.get("q")`) au champ, et la valeur validée à la requête.
- **Tests et `react-router/dom`** : sous Vitest, `react-router/dom` chargeait un autre exemplaire de `react-router` que notre code (« useRouteError must be used within a data router »). Un alias **limité aux tests** (`test.alias`) fait pointer `react-router/dom` vers `react-router`.
- **Déconnexion depuis une page privée** : `logout()` faisait réagir `RequireAuth` (redirection vers `/login`) avant la navigation. `UserMenu` navigue d'abord vers le catalogue (`flushSync: true`), puis vide la session.
- **Règles d'import** : motifs `**` dans `.oxlintrc.json` (voir E8.3).
- **`formatCount`** (bonus B5) : `Intl.PluralRules("fr").select(0)` vaut `"one"` (« 0 livre »), alors qu'en anglais `select(0)` vaut `"other"` (« 0 books »).
