import { neon } from "@neondatabase/serverless";

// Connexion à PostgreSQL (Neon) par HTTP : adaptée aux fonctions serverless
// de Netlify, qui ne gardent pas de connexion ouverte entre deux requêtes.
// L'adresse vient de la variable d'environnement DATABASE_URL (voir .env.example).
let sql;
export const useDb = () => {
  if (!sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw createError({ statusCode: 500, statusMessage: "DATABASE_URL manquante." });
    sql = neon(url);
  }
  return sql;
};
