<template>
  <div ref="tirage" class="scene" @click.stop="toucher">
    <MosaiqueQr :pieces="pieces" :class="['lumiere', { prete }]" :style="{ backgroundImage: `url(${vide})`, '--pas': pas }" />
    <div v-for="c in cartes" :key="c.cle" :class="['carte', { la: c.la }]" :style="c.style">
      <div class="feuille">
        <div class="face"><MorceauGrave :n="c.id" /></div>
        <div class="face dos" role="status">
          <i>{{ c.id }}</i>
          <img src="/gravure/tampon.jpg" alt="" />
          <strong :style="{ fontSize: c.taille }">{{ c.adopter_name }}</strong>
          <em>{{ c.city }}</em>
        </div>
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup>
import vide from "~/assets/vide.webp?inline";

// Le QR code des visiteurs : le QR vide d'abord, puis les morceaux acquis s'encrent un par un et se touchent.
// Les pages qui l'affichent sont préparées d'avance (voir nuxt.config.ts) avec le QR vide dedans : elles s'affichent d'un coup,
// sans attendre la base. Les acquisitions arrivent ensuite.
const etat = defineModel("etat", { default: () => ({}) }); // pour le texte autour : { prete, total, erreur, vu }
const pieces = ref(Array.from({ length: 100 }, (_, i) => ({ id: i + 1, is_taken: false })));
const erreur = ref(false);
const total = computed(() => pieces.value.filter((p) => p.is_taken).length);
// Un par un, sans dépasser 3,5 secondes en tout.
const pas = computed(() => `${Math.min(220, 3500 / Math.max(1, total.value))}ms`);

const tirage = ref(null);
const prete = ref(false);
const vu = ref(false);
const cartes = ref([]); // celle qui est ouverte, et celles qui se reposent encore
let cle = 0;

const refermer = () => {
  for (const c of cartes.value.filter((c) => c.la)) {
    c.la = false;
    setTimeout(() => (cartes.value = cartes.value.filter((x) => x.cle !== c.cle)), 560);
  }
};

// Le morceau part de sa place, grandit sans sortir du tirage, puis se retourne.
const ouvrir = async (id) => {
  refermer();
  vu.value = true;
  const p = pieces.value.find((p) => p.id === id);
  const b = tirage.value.getBoundingClientRect();
  const t = tirage.value.querySelector(`[data-n="${id}"]`).getBoundingClientRect();
  const S = Math.min(380, b.width * 0.62);
  const cx = t.x - b.x + t.width / 2;
  const cy = t.y - b.y + t.height / 2;
  const borne = (v, m) => Math.max(b.width * 0.05, Math.min(m - S - b.width * 0.05, v - S / 2));
  const x = borne(cx, b.width);
  const y = borne(cy, b.height);
  const mot = Math.max(...p.adopter_name.split(/[\s-]/).map((m) => m.length));
  cartes.value.push({
    ...p,
    cle: ++cle,
    la: false,
    taille: `${Math.max(20, Math.min(S * 0.17, (S * 1.45) / mot))}px`,
    style: {
      left: `${x}px`,
      top: `${y}px`,
      width: `${S}px`,
      height: `${S}px`,
      "--c": `${S}px`,
      "--pose": `translate(${cx - x - S / 2}px,${cy - y - S / 2}px) scale(${t.width / S})`,
    },
  });
  const carte = cartes.value.at(-1);
  await nextTick();
  tirage.value.offsetWidth; // le navigateur prend la position de départ avant l'animation
  carte.la = true;
};

// Au doigt, les morceaux sont petits : on prend le morceau acquis le plus proche, à moins d'un demi-morceau.
const proche = (e) => {
  let id = 0;
  let d = Infinity;
  for (const p of tirage.value.querySelectorAll(".p.a")) {
    const r = p.getBoundingClientRect();
    const k = Math.hypot(
      Math.max(r.left - e.clientX, 0, e.clientX - r.right),
      Math.max(r.top - e.clientY, 0, e.clientY - r.bottom),
    );
    if (k < d && k < r.width / 2) {
      d = k;
      id = +p.dataset.n;
    }
  }
  return id;
};
const toucher = (e) => {
  const ouverte = cartes.value.find((c) => c.la);
  if (e.target.closest(".carte")) return refermer();
  const p = e.target.closest(".p.a");
  const id = p ? +p.dataset.n : ouverte ? 0 : proche(e);
  if (id && id !== ouverte?.id) ouvrir(id);
  else refermer();
};

const echap = (e) => e.key === "Escape" && refermer();
onMounted(async () => {
  document.addEventListener("click", refermer);
  document.addEventListener("keydown", echap);
  addEventListener("resize", refermer);
  const essai = useRuntimeConfig().public.essai && "exemple" in document.documentElement.dataset;
  // On attend que la planche soit chargée, mais pas decode() : il peut rester en suspens tant que la page n'est pas dessinée.
  const planche = new Promise((fin) => {
    const image = new Image();
    image.onload = image.onerror = fin;
    image.src = "/gravure/encres.webp";
  });
  const [acquisitions] = await Promise.allSettled([
    essai ? import("~/essais/exemple.js").then((m) => m.default) : $fetch("/api/pieces"),
    planche,
  ]);
  if (acquisitions.status === "fulfilled") pieces.value = acquisitions.value;
  else erreur.value = true;
  await nextTick();
  prete.value = true;
});
onBeforeUnmount(() => {
  document.removeEventListener("click", refermer);
  document.removeEventListener("keydown", echap);
  removeEventListener("resize", refermer);
});

watchEffect(() => (etat.value = { prete: prete.value, total: total.value, erreur: erreur.value, vu: vu.value }));

useHead({
  link: [
    { rel: "preload", as: "image", href: "/gravure/encres.webp" },
    { rel: "preload", as: "fetch", href: "/api/pieces", crossorigin: "anonymous" },
  ],
  // Noté tout de suite : le routeur efface ensuite les paramètres de l'adresse.
  script: [{ innerHTML: `/[?&]exemple/.test(location.search) && (document.documentElement.dataset.exemple = "")`, tagPosition: "head" }],
});
</script>
