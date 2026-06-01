export default defineEventHandler(async (event) => {
  // On récupère les données envoyées par le formulaire (nom, ville, id de la pièce)
  const body = await readBody(event);
  const id = parseInt(body.id);
  const { adopter_name, city } = body;

  // Petite vérification de sécurité
  if (!id || id < 1 || id > 100 || !adopter_name || !city) {
    throw createError({
      statusCode: 400,
      statusMessage: "Tous les champs sont obligatoires !",
    });
  }

  const { db } = useNitroApp();

  // On vérifie d'abord si la pièce n'est pas déjà prise
  const piece = db.prepare("SELECT is_taken FROM pieces WHERE id = ?").get(id);

  if (!piece) {
    throw createError({ statusCode: 404, statusMessage: "Pièce introuvable." });
  }

  if (piece.is_taken === 1) {
    throw createError({
      statusCode: 400,
      statusMessage: "Cette pièce a déjà été adoptée !",
    });
  }

  // Si tout est bon, on met à jour la pièce avec les infos de l'adoptant
  const stmt = db.prepare(`
    UPDATE pieces 
    SET is_taken = 1, adopter_name = ?, city = ? 
    WHERE id = ?
  `);

  stmt.run(adopter_name, city, id);

  return {
    success: true,
    message: `La pièce N°${id} a été adoptée avec succès !`,
  };
});
