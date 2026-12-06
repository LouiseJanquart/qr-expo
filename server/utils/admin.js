import { timingSafeEqual } from "node:crypto";

// Session d'administration : un cookie chiffré (h3 useSession), valable 30 jours.
// SESSION_SECRET (32 caractères minimum) et ADMIN_PASSWORD sont dans les variables Netlify.
const sessionConfig = () => {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) {
    throw createError({ statusCode: 500, statusMessage: "SESSION_SECRET manquante ou trop courte." });
  }
  return {
    name: "qr-expo-admin",
    password,
    maxAge: 60 * 60 * 24 * 30,
    cookie: { httpOnly: true, secure: !import.meta.dev, sameSite: "lax" },
  };
};

export const useAdminSession = (event) => useSession(event, sessionConfig());

export const checkAdminPassword = (candidate) => {
  const expected = process.env.ADMIN_PASSWORD || "";
  const a = Buffer.from(String(candidate ?? ""));
  const b = Buffer.from(expected);
  return expected.length > 0 && a.length === b.length && timingSafeEqual(a, b);
};

// À appeler en tête de chaque route admin : refuse la requête si on n'est pas connecté.
export const requireAdmin = async (event) => {
  const session = await useAdminSession(event);
  if (!session.data?.admin) {
    throw createError({ statusCode: 401, statusMessage: "Connexion requise." });
  }
};

export const parsePieceId = (event) => {
  const id = Number(getRouterParam(event, "id"));
  if (!Number.isInteger(id) || id < 1 || id > 100) {
    throw createError({ statusCode: 400, statusMessage: "Le numéro doit aller de 1 à 100." });
  }
  return id;
};
