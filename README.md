# QR Code, l'exposition de Nathalie Gautier

Un grand QR code gravé, découpé en 100 morceaux. Les morceaux acquis sont à pleine encre, les autres estompés.

- `/` : ce que voient les visiteurs. On touche un morceau acquis, il se retourne et montre le prénom et la ville.
- `/admin` : l'encodage, protégé par mot de passe.
- `/?integre` : la vue visiteurs sans en-tête, pour un iframe.
- `/qr.svg` : le QR code du moment en une seule image, pour les sites qui refusent les iframes.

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
fonction ; `server/assets/encres.webp` en est la version sur fond blanc pour `/qr.svg`.
`public/fragments/` contient les 100 morceaux vectoriels d'origine.
