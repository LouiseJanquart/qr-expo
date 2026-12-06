// Chemin du fragment SVG d'une pièce : public/fragments/QR001.svg … QR100.svg
export const fragmentSrc = (id) => `/fragments/QR${String(id).padStart(3, "0")}.svg`;
