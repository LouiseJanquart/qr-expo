export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, "id"));
  if (!Number.isInteger(id) || id < 1 || id > 100) {
    throw createError({ statusCode: 404, statusMessage: "Pièce introuvable." });
  }
  const sql = useDb();
  const [piece] = await sql`SELECT id, is_taken, adopter_name, city FROM pieces WHERE id = ${id}`;
  if (!piece) {
    throw createError({ statusCode: 404, statusMessage: "Pièce introuvable." });
  }
  return piece;
});
