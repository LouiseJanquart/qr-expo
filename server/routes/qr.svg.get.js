// Le QR code du moment en une seule image (morceaux libres estompés, acquis à 100 %).
// Sert là où on ne peut mettre qu'une image, comme sur le WordPress de Nathalie :
// l'image change toute seule à chaque nouvelle acquisition.
export default defineEventHandler(async (event) => {
  const sql = useDb();
  const acquis = await sql`SELECT id FROM pieces WHERE is_taken`;
  const planche = Buffer.from(await useStorage("assets:server").getItemRaw("encres.webp")).toString("base64");
  const cases = acquis.map(({ id }) => `M${((id - 1) % 10) * 100} ${Math.floor((id - 1) / 10) * 100}h100v100h-100z`).join("");
  setHeader(event, "Content-Type", "image/svg+xml; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=300");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 1160 1160" width="1160" height="1160"><title>QR Code, ${acquis.length} morceaux acquis sur 100</title><rect x="-80" y="-80" width="1160" height="1160" fill="#fff"/><defs><image id="p" width="1000" height="1000" href="data:image/webp;base64,${planche}"/><clipPath id="a"><path d="${cases}"/></clipPath></defs><use href="#p" opacity=".13"/><use href="#p" clip-path="url(#a)"/></svg>`;
});
