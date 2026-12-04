# Coach Environ

Plateforme éducative multi-coachs : chaque coach dispose de son espace de formation, de ses apprenants et de ses contenus.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL, Storage et Row Level Security
- Déploiement Vercel

## Configuration
1. Copier `.env.example` vers `.env.local`.
2. Renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (clé publishable).
3. Installer les dépendances avec `npm install` puis lancer `npm run dev`.

Ne jamais exposer une clé `service_role` ou une clé secrète dans le navigateur.

## État
Socle applicatif initial : pages d'accueil, connexion, inscription et tableau de bord. Les opérations sensibles et les droits d'accès doivent rester contrôlés par Supabase RLS et des fonctions serveur de confiance.
