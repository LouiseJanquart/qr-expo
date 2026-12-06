export default defineEventHandler(async (event) => {
  // On récupère les données envoyées par le formulaire (nom, ville, id de la pièce)
  const body = await readBody(event);
  const id = Number(body?.id);
  const adopter_name = String(body?.adopter_name ?? "").trim().slice(0, 100);
  const city = String(body?.city ?? "").trim().slice(0, 100);

  if (!Number.isInteger(id) || id < 1 || id > 100 || !adopter_name || !city) {
    throw createError({ statusCode: 400, statusMessage: "Tous les champs sont obligatoires !" });
  }

  const sql = useDb();

  // Une seule requête : la pièce n'est mise à jour que si elle est encore libre.
  // Deux visiteurs qui valident en même temps ne peuvent donc pas l'adopter tous les deux.
  const updated = await sql`
    UPDATE pieces
    SET is_taken = TRUE, adopter_name = ${adopter_name}, city = ${city}, adopted_at = now()
    WHERE id = ${id} AND is_taken = FALSE
    RETURNING id`;

  if (updated.length === 0) {
    throw createError({ statusCode: 400, statusMessage: "Cette pièce a déjà été adoptée !" });
  }

  return { success: true, message: `La pièce N°${id} a été adoptée avec succès !` };
});
