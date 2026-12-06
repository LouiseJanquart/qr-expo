export default defineEventHandler((event) => {
  const id = parseInt(getRouterParam(event, "id"));
  if (!id || id < 1 || id > 100) {
    throw createError({ statusCode: 404, statusMessage: "Pièce introuvable." });
  }
  const { db } = useNitroApp();
  const piece = db.prepare("SELECT * FROM pieces WHERE id = ?").get(id);
  if (!piece) {
    throw createError({ statusCode: 404, statusMessage: "Pièce introuvable." });
  }
  return piece;
});
