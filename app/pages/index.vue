<template>
  <main>
    <header class="tete">
      <span><img src="/gravure/tampon.jpg" alt="" />Nathalie Gautier</span>
    </header>
    <div ref="tirage" class="tirage" @click.stop="toucher">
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
    </div>
    <div class="cartel">
      <h1>QR Code</h1>
      <p v-if="erreur">Les acquisitions n'ont pas pu être chargées. Rechargez la page.</p>
      <p v-else>{{ total }} morceau{{ total > 1 ? "x" : "" }} acquis sur 100</p>
      <p v-if="total" :style="{ visibility: vu ? 'hidden' : null }">Touchez un morceau acquis pour voir qui le détient.</p>
    </div>
  </main>
</template>

<script setup>
import vide from "~/assets/vide.webp?inline";

// Cette page est préparée d'avance (voir nuxt.config.ts) avec le QR vide dedans : elle s'affiche d'un coup,
// sans attendre la base. Les acquisitions arrivent ensuite.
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
  const planche = new Image();
  planche.src = "/gravure/encres.webp";
  const [acquisitions] = await Promise.allSettled([
    essai ? import("~/essais/exemple.js").then((m) => m.default) : $fetch("/api/pieces"),
    planche.decode(),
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

// Avant le premier affichage : place le QR vide là où se trouvait sans doute l'image qu'on vient de toucher,
// à la largeur d'une page WordPress (620 px, 30 px de marge) et au milieu de l'écran.
const depart = `(() => {
  const h = document.documentElement;
  if (/[?&]exemple/.test(location.search)) h.dataset.exemple = ""; // noté ici : le routeur efface ensuite ces paramètres
  if (/[?&]integre/.test(location.search)) return h.classList.add("integre");
  const t = document.querySelector(".tirage").getBoundingClientRect(), m = document.querySelector(".mosaique").getBoundingClientRect();
  const k = Math.min(620, innerWidth - 60) / m.width;
  const x = innerWidth / 2 - (t.x + t.width / 2) - k * (m.x + m.width / 2 - t.x - t.width / 2);
  const y = innerHeight / 2 - (t.y + t.height / 2) - k * (m.y + m.height / 2 - t.y - t.height / 2);
  h.style.setProperty("--depart", "translate(" + x + "px," + y + "px) scale(" + k + ")");
})()`;
useHead({
  title: "QR Code, Nathalie Gautier",
  htmlAttrs: { class: computed(() => (prete.value ? "visite" : "visite eveil")) },
  link: [
    { rel: "preload", as: "image", href: "/gravure/encres.webp" },
    { rel: "preload", as: "fetch", href: "/api/pieces", crossorigin: "anonymous" },
  ],
  script: [{ innerHTML: depart, tagPosition: "bodyClose", tagPriority: "critical" }],
});
</script>
