export default defineEventHandler(async (event) => {
  const session = await useAdminSession(event);
  return { admin: Boolean(session.data?.admin) };
});
