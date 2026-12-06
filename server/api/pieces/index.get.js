export default defineEventHandler(async () => {
  const sql = useDb();
  return await sql`SELECT id, is_taken, adopter_name, city FROM pieces ORDER BY id ASC`;
});
