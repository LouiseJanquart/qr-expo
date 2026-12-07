// Encode (ou corrige) l'acquisition d'une pièce : prénom + ville.
export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = parsePieceId(event);
  const body = await readBody(event);
  const firstName = String(body?.first_name ?? "").trim().slice(0, 60);
  const city = String(body?.city ?? "").trim().slice(0, 80);
  if (!firstName || !city) {
    throw createError({ statusCode: 400, statusMessage: "Le prénom et la ville sont obligatoires." });
  }
  const sql = useDb();
  const [piece] = await sql`
    UPDATE pieces
    SET is_taken = TRUE, adopter_name = ${firstName}, city = ${city},
        adopted_at = COALESCE(adopted_at, now())
    WHERE id = ${id}
    RETURNING id, is_taken, adopter_name, city`;
  return piece;
});
