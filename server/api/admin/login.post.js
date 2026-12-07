export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (!checkAdminPassword(body?.password)) {
    // Petite pause pour freiner les essais en série.
    await new Promise((r) => setTimeout(r, 800));
    throw createError({ statusCode: 401, statusMessage: "Mot de passe incorrect." });
  }
  const session = await useAdminSession(event);
  await session.update({ admin: true });
  return { ok: true };
});
