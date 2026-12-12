# Land Travel Agency

Next.js site for an education, tourism, and Omra travel agency.

## Project Structure

- `app/` - App Router pages, layout, and global CSS.
- `components/` - Shared UI components.
- `components/home/` - Homepage-only sections and animation helpers.
- `lib/site-data.ts` - Navigation, services, destinations, testimonials, and stats data.
- `public/assets/` - Runtime assets served by Next.js.
- `assets/source/` - Raw/source media kept out of the app root.
- `public/fonts/` - Local font files used by `app/globals.css`.

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Notes

- Keep visual assets referenced by the app in `public/assets/`.
- Keep raw or unused media in `assets/source/` so the project root stays clean.

## Catalogue d’offres modifiable

Le catalogue Tourisme local, Tourisme international et Omra utilise `public.travel_packages` dans Supabase. Dans **Administration → Offres de voyage**, créez, modifiez ou archivez une offre. Les brouillons et archives restent dans l’administration. Les offres publiées apparaissent dans `/offers`, dans leur catégorie et, pour les premières formules Omra, sur l’accueil. Un devis lié à l’offre rejoint les demandes de l’agence.

### Installation d’une nouvelle copie

1. Créez un projet Supabase pour cette agence. Renseignez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans l’environnement de déploiement. La clé publique peut aussi être une clé Supabase de type publishable. Gardez les clés privées côté serveur.
2. Appliquez les migrations du répertoire `supabase/migrations` dans l’ordre, sur le projet de cette copie. La migration du catalogue importe les formules existantes, conserve les enregistrements qui partagent déjà un identifiant et crée le stockage des images dans le bucket `assets`.
3. Créez le compte du responsable de cette agence dans Supabase Auth. Depuis l’éditeur SQL de ce projet, attribuez le rôle `admin` à **son UUID Auth exact** avec `update public.profiles set role = 'admin' where id = '<uuid-auth>';`. L’ancien compte fourni par le script initial est désactivé par la migration du catalogue.
4. Déployez cette copie de Next.js, puis ouvrez `/admin` et vérifiez le catalogue depuis une fenêtre privée. Le déploiement Next.js doit exécuter les routes serveur.

Chaque client conserve son propre projet Supabase et son propre compte administrateur.

## Administration du site

- **Offres de voyage** — l’éditeur couvre le tarif, le calendrier d’ouverture, les documents à préparer, les FAQ, la galerie, la mise en avant et la fiche publique. Une offre peut rester publiée pendant que les demandes sont fermées. L’archivage masque la fiche au public et garde son historique.
- **Éditeur du site** — gérez la bannière et l’ordre des sections de l’accueil, les principaux titres et introductions, les textes SEO, les blocs de page, les guides, les offres d’études, la FAQ, les menus et l’identité de l’agence. Le brouillon est privé. Enregistrez-le pour pouvoir ouvrir son aperçu, puis publiez-le lorsque l’ensemble est prêt.
- **Demandes reçues** — filtrez par décision ou priorité. Les demandes de voyage et les candidatures d’études conservent leur lien avec l’offre. Les notes et l’historique restent accessibles à l’équipe. L’export CSV sert à reprendre le suivi dans un tableur.
- Les rôles, le catalogue et les brouillons sont isolés par base. Sur une instance existante, appliquez les migrations manquantes dans l’ordre avant de mettre à jour l’application.
