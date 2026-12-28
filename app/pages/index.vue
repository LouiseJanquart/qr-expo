<template>
  <main>
    <header class="tete">
      <span><img src="/gravure/tampon.jpg" alt="" />Nathalie Gautier</span>
    </header>
    <TirageQr v-model:etat="etat" class="tirage" />
    <div class="cartel">
      <h1>QR Code</h1>
      <p v-if="etat.erreur">Les acquisitions n'ont pas pu être chargées. Rechargez la page.</p>
      <p v-else-if="etat.prete">{{ etat.total }} morceau{{ etat.total > 1 ? "x" : "" }} acquis sur 100</p>
      <p v-if="etat.total" :style="{ visibility: etat.vu ? 'hidden' : null }">Touchez un morceau acquis pour voir qui le détient.</p>
    </div>
  </main>
</template>

<script setup>
const etat = ref({});
useHead({
  title: "QR Code, Nathalie Gautier",
  link: [{ rel: "preload", as: "font", type: "font/woff2", href: "/gravure/piazzolla.woff2", crossorigin: "" }],
  script: [{ innerHTML: `/[?&]integre/.test(location.search) && document.documentElement.classList.add("integre")`, tagPosition: "head" }],
});
</script>
