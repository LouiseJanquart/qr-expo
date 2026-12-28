# QR Code, l'exposition de Nathalie Gautier

Un grand QR code gravé, découpé en 100 morceaux. Les morceaux acquis sont à pleine encre, les autres estompés.

- `/` : ce que voient les visiteurs. On touche un morceau acquis, il se retourne et montre le prénom et la ville.
- `/admin` : l'encodage, protégé par mot de passe.
- `/?integre` : la vue visiteurs sans en-tête, pour un iframe.
- `/qr-code/` : là où mène, dans le même onglet, l'image `public/gravure/mur-vide.png` posée sur le WordPress de Nathalie (420 px de large).
  Au premier instant la page copie la sienne (`app/components/SiteNathalie.vue`), puis le mur s'étend à tout l'écran et les morceaux s'encrent. La barre finale évite une redirection.
- `/essai` : tient lieu de la page WordPress, avec des acquisitions inventées (`?exemple`). Jamais en ligne.

Nuxt, base PostgreSQL sur Neon (`db/schema.sql`), hébergement Netlify (`main` = en ligne).

## Lancer

Copier `.env.example` en `.env` et le remplir, puis :

```bash
npm install
npm run dev
```

## La gravure

`public/gravure/scan.webp` est le scan d'un vrai tirage. `app/utils/gravure.js` en découpe les briques et les repose
pour dessiner chaque morceau en grand. `encres.webp` est la planche des 100 morceaux dessinée d'avance avec la même
fonction ; `app/assets/vide.webp` est la même planche, estompée, incluse dans la page des visiteurs.
`public/fragments/` contient les 100 morceaux vectoriels d'origine.
