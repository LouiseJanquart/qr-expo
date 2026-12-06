export default defineEventHandler(() => {
  const { db } = useNitroApp();
  return db.prepare("SELECT * FROM pieces ORDER BY id ASC").all();
});
