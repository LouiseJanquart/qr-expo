// Libère une pièce (erreur d'encodage, acquisition annulée).
export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = parsePieceId(event);
  const sql = useDb();
  const [piece] = await sql`
    UPDATE pieces
    SET is_taken = FALSE, adopter_name = NULL, city = NULL, adopted_at = NULL
    WHERE id = ${id}
    RETURNING id, is_taken, adopter_name, city`;
  return piece;
});
