// Les 100 morceaux pour l'encodage, les derniers encodés d'abord.
export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const sql = useDb();
  return await sql`
    SELECT id, is_taken, adopter_name, city FROM pieces
    ORDER BY adopted_at DESC NULLS LAST, id ASC`;
});
