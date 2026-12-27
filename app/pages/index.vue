<template>
  <main>
    <header v-if="!integre" class="tete">
      <span><img src="/gravure/tampon.jpg" alt="" />Nathalie Gautier</span>
    </header>
    <div ref="tirage" class="tirage" @click.stop="toucher">
      <MosaiqueQr :pieces="pieces" :class="['vague', { prete }]" />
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
      <p>{{ total }} morceau{{ total > 1 ? "x" : "" }} acquis sur 100</p>
      <p v-if="total" :style="{ visibility: vu ? 'hidden' : null }">Touchez un morceau acquis pour voir qui le détient.</p>
    </div>
  </main>
</template>

<script setup>
const integre = "integre" in useRoute().query; // affichage dans un autre site
const { data: pieces } = await useFetch("/api/pieces", { default: () => [] });
const total = computed(() => pieces.value.filter((p) => p.is_taken).length);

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
  // La vague d'apparition attend que la planche soit chargée.
  const planche = new Image();
  planche.src = "/gravure/encres.webp";
  await planche.decode().catch(() => {});
  prete.value = true;
});
onBeforeUnmount(() => {
  document.removeEventListener("click", refermer);
  document.removeEventListener("keydown", echap);
  removeEventListener("resize", refermer);
});

useHead({ title: "QR Code, Nathalie Gautier", htmlAttrs: { class: integre ? "integre" : "" } });
</script>
