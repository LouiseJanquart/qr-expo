<template>
  <div class="arrivee">
    <SiteNathalie v-if="!fini" aria-hidden="true" inert />
    <div v-if="!fini" class="mur" />
    <VueVisiteurs><p v-if="!fini" class="invite" aria-hidden="true">Touchez pour l’éveiller</p></VueVisiteurs>
  </div>
</template>

<script setup>
// Là où mène l'image du mur posée sur le WordPress de Nathalie. Au premier instant, la page est la même que la sienne,
// image comprise. Puis le mur s'étend à tout l'écran, le tirage prend sa place et les morceaux s'encrent.
const parti = ref(false);
const fini = ref(false);

// Avant le premier affichage : cale le mur et le tirage sur la place de l'image.
// Dans l'image (1000 de large), le tirage commence à 60 du bord et fait 880 de large.
const caler = `(() => {
  const q = document.querySelector(".site .qr").getBoundingClientRect(), t = document.querySelector(".tirage").getBoundingClientRect();
  const u = q.width / 1000, s = document.documentElement.style, k = 880 * u / t.width;
  s.setProperty("--cadre", "inset(" + q.top + "px " + (document.documentElement.clientWidth - q.right) + "px " + (innerHeight - q.bottom) + "px " + q.left + "px)");
  s.setProperty("--pose-tirage", "translate(" + (q.left + 60 * u - t.left) + "px," + (q.top + 60 * u - t.top) + "px) scale(" + k + ")");
})()`;

useHead({
  htmlAttrs: { class: computed(() => (fini.value ? "" : parti.value ? "blanc arrive" : "blanc depart")) },
  script: [{ innerHTML: caler, tagPosition: "bodyClose", tagPriority: "critical" }],
});

let minuterie;
onMounted(() => {
  // Deux images d'écran : le navigateur a bien montré le départ avant de bouger.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    parti.value = true;
    minuterie = setTimeout(() => (fini.value = true), 2600);
  }));
});
onBeforeUnmount(() => clearTimeout(minuterie));
</script>

<style>
@font-face{font-family:Invite;src:url(~/assets/invite.woff2?inline) format('woff2')}
.arrivee{--debut:1500ms;--trajet:1.5s cubic-bezier(.65,0,.2,1) .15s;position:relative}
.arrivee .site{position:absolute;inset:0 0 auto}
.mur{position:fixed;inset:0;background:var(--mur);clip-path:var(--cadre)}
.arrivee>main{position:relative}
.arrivee .tirage{transform-origin:0 0;container-type:inline-size}
.invite{position:absolute;left:0;top:calc(100% + 3.6cqw);font:500 5.4cqw/1 Invite,Piazzolla,serif;white-space:nowrap}
.depart .tirage{transform:var(--pose-tirage)}
.depart :is(.tete,.cartel){opacity:0}
.arrive .mur{clip-path:inset(0);transition:clip-path var(--trajet)}
.arrive .tirage{transition:transform var(--trajet)}
.arrive .site{opacity:0;transition:opacity .9s ease .15s}
.arrive .invite{opacity:0;transition:opacity .4s ease}
.arrive :is(.tete,.cartel){transition:opacity .9s ease 1.3s}
@media(prefers-reduced-motion:reduce){.arrive :is(.mur,.tirage){transition:none}.arrivee{--debut:300ms}}
</style>
