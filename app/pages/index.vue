<template>
  <div class="page">
    <header class="intro">
      <h1>QR code</h1>
      <p class="count">
        <span class="count-num">{{ displayedCount }}</span>
        morceau{{ takenCount > 1 ? "x" : "" }} acquis sur 100
      </p>
      <p class="hint">Cliquez sur un morceau acquis pour découvrir qui le détient.</p>
    </header>

    <main
      ref="mosaicEl"
      :class="['mosaic', { 'has-open': openId !== null, 'is-ready': ready }]"
      aria-label="Mosaïque des 100 morceaux du QR code"
    >
      <template v-for="(piece, i) in pieces" :key="piece.id">
        <button
          v-if="piece.is_taken"
          type="button"
          :class="['tile', 'is-taken', { 'is-open': openId === piece.id }]"
          :style="tileStyle(i)"
          :aria-pressed="openId === piece.id"
          :aria-label="`Morceau ${piece.id}, acquis par ${piece.adopter_name}, ${piece.city}`"
          @click.stop="toggle(piece.id)"
          @pointermove="tilt($event)"
          @pointerleave="untilt($event)"
        >
          <span class="card">
            <span class="face front">
              <img :src="fragmentSrc(piece.id)" alt="" draggable="false" />
            </span>
            <span class="edge edge-left" aria-hidden="true" />
            <span class="edge edge-right" aria-hidden="true" />
            <span class="face back">
              <span class="back-num">N°{{ piece.id }}</span>
              <span class="back-name">{{ piece.adopter_name }}</span>
              <span class="back-city">{{ piece.city }}</span>
            </span>
          </span>
        </button>
        <div v-else class="tile" :style="tileStyle(i)" role="img" :aria-label="`Morceau ${piece.id}, pas encore acquis`">
          <img :src="fragmentSrc(piece.id)" alt="" draggable="false" />
        </div>
      </template>
    </main>

    <Transition name="caption" mode="out-in">
      <p v-if="openPiece" :key="openPiece.id" class="caption" aria-live="polite">
        <span class="caption-num">N°{{ openPiece.id }}</span>
        <strong>{{ openPiece.adopter_name }}</strong>
        <span class="caption-city">{{ openPiece.city }}</span>
      </p>
      <p v-else class="caption caption-empty" aria-hidden="true">&nbsp;</p>
    </Transition>
  </div>
</template>

<script setup>
const { data: pieces } = await useFetch("/api/pieces", { default: () => [] });
const takenCount = computed(() => pieces.value.filter((p) => p.is_taken).length);

const openId = ref(null);
const openPiece = computed(() => pieces.value.find((p) => p.id === openId.value) || null);
const mosaicEl = ref(null);
const ready = ref(false);

const toggle = (id) => {
  openId.value = openId.value === id ? null : id;
};

// Position de chaque tuile : sert au décalage de la vague d'apparition
// et au point d'ancrage du retournement (la tuile grandit vers l'intérieur de la grille).
const tileStyle = (i) => {
  const col = i % 10;
  const row = Math.floor(i / 10);
  const ox = col <= 1 ? 0 : col >= 8 ? 1 : 0.5;
  const oy = row <= 1 ? 0 : row >= 8 ? 1 : 0.5;
  return { "--d": `${(col + row) * 22}ms`, "--ox": ox, "--oy": oy };
};

// Inclinaison qui suit la souris (souris uniquement, pas au doigt).
const tilt = (e) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
};
const untilt = (e) => {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
};

// Compteur qui monte jusqu'au nombre de morceaux acquis.
const displayedCount = ref(0);
const animateCount = (to) => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || to === 0) {
    displayedCount.value = to;
    return;
  }
  const from = displayedCount.value;
  const start = performance.now();
  const duration = 900;
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    displayedCount.value = Math.round(from + (to - from) * eased);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const onDocClick = () => {
  openId.value = null;
};
const onKey = (e) => {
  if (e.key === "Escape") openId.value = null;
};

onMounted(() => {
  displayedCount.value = 0;
  animateCount(takenCount.value);
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKey);
  // Après la vague d'apparition, on coupe les délais pour que le survol réagisse tout de suite.
  setTimeout(() => (ready.value = true), 1400);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKey);
});
watch(takenCount, (n) => animateCount(n));

useHead({ title: "QR code" });
</script>

<style scoped>
.page {
  max-width: 880px;
  margin: 0 auto;
  padding: 40px 20px 64px;
}

/* ---------- En-tête ---------- */
.intro {
  text-align: center;
  margin-bottom: 32px;
  animation: rise 0.8s var(--ease-out) both;
}

h1 {
  margin: 0 0 10px;
  font-size: clamp(2rem, 6vw, 3.25rem);
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--ink);
}

.count {
  margin: 0;
  font-size: 1.05rem;
}

.count-num {
  display: inline-block;
  min-width: 1.6ch;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

.hint {
  margin: 6px 0 0;
  font-size: 0.875rem;
  color: #8a8a8a;
}

/* ---------- Mosaïque ---------- */
.mosaic {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 0;
  position: relative;
  --open-scale: 2.6;
}

@media (max-width: 600px) {
  .mosaic {
    --open-scale: 3.4;
  }
}

.tile {
  position: relative;
  aspect-ratio: 1;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  -webkit-tap-highlight-color: transparent;
  /* Vague d'apparition en diagonale, depuis le coin haut gauche */
  animation: tile-in 0.7s var(--ease-out) both;
  animation-delay: var(--d);
}

.tile img {
  width: 100%;
  height: 100%;
  display: block;
  user-select: none;
}

/* Morceaux libres : estompés, ils s'éveillent légèrement au survol */
.tile:not(.is-taken) img {
  opacity: 0.1;
  filter: grayscale(1);
  transition: opacity 0.35s ease;
}

@media (hover: hover) and (pointer: fine) {
  .tile:not(.is-taken):hover img {
    opacity: 0.22;
  }
}

/* Quand un morceau est ouvert, les autres reculent un peu */
.mosaic.has-open .tile:not(.is-open) {
  opacity: 0.45;
  transition: opacity 0.4s ease;
}
.mosaic .tile {
  transition: opacity 0.4s ease;
}

/* ---------- Morceaux acquis : une carte en 3D ---------- */
.tile.is-taken {
  cursor: pointer;
  perspective: 700px;
  z-index: 1;
  --rx: 0deg;
  --ry: 0deg;
}

.tile.is-taken.is-open {
  z-index: 10;
}

.card {
  /* La carte est dessinée à sa taille « ouverte » puis réduite au repos :
     le texte reste net quand elle s'agrandit. */
  --k: calc(1 / var(--open-scale));
  position: absolute;
  width: calc(var(--open-scale) * 100%);
  height: calc(var(--open-scale) * 100%);
  left: calc(var(--ox) * (100% - var(--open-scale) * 100%));
  top: calc(var(--oy) * (100% - var(--open-scale) * 100%));
  container-type: inline-size;
  transform-style: preserve-3d;
  transform-origin: calc(var(--ox) * 100%) calc(var(--oy) * 100%);
  transform: rotateX(var(--rx)) rotateY(var(--ry)) scale(var(--k));
  transition: transform 0.25s var(--ease-out);
  pointer-events: none;
/* Les morceaux acquis se posent juste après la vague */
  animation: ink-in 0.9s var(--ease-out) both;
  animation-delay: calc(var(--d) + 350ms);
}

@media (hover: hover) and (pointer: fine) {
  .tile.is-taken:not(.is-open):hover .card {
    transform: rotateX(var(--rx)) rotateY(var(--ry)) scale(calc(var(--k) * 1.12)) translateZ(12px);
  }
  .tile.is-taken:not(.is-open):hover .front {
    box-shadow: 0 10px 24px -8px rgba(42, 85, 114, 0.55);
  }
}

.tile.is-taken:active:not(.is-open) .card {
  transform: scale(calc(var(--k) * 0.96));
  transition-duration: 0.12s;
}

/* Le retournement : la carte se soulève, grandit et pivote sur elle-même */
.tile.is-open .card {
  transform: scale(1) rotateY(180deg);
  transition: transform 0.85s var(--ease-flip);
}

.face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 0;
  transition: box-shadow 0.85s var(--ease-flip), border-radius 0.85s var(--ease-flip);
}

.front {
  background: #fff;
  transform: translateZ(1.5cqw);
}

.back {
  transform: rotateY(180deg) translateZ(1.5cqw);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2cqw;
  padding: 8cqw;
  box-sizing: border-box;
  text-align: center;
  color: #fff;
  background:
    radial-gradient(120% 90% at 30% 15%, rgba(255, 255, 255, 0.22), transparent 55%),
    linear-gradient(150deg, #34698b, var(--ink) 55%, #1d3f56);
  overflow: hidden;
}

/* L'épaisseur de la carte, visible pendant la rotation */
.edge {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 3cqw;
  left: calc(50% - 1.5cqw);
  background: linear-gradient(#1d3f56, #2a5572 50%, #1d3f56);
}
.edge-left {
  transform: rotateY(-90deg) translateZ(50cqw);
}
.edge-right {
  transform: rotateY(90deg) translateZ(50cqw);
}

.tile.is-open .face {
  border-radius: 6cqw;
  box-shadow:
    0 1.5cqw 3cqw rgba(16, 38, 54, 0.18),
    0 8cqw 16cqw -4cqw rgba(16, 38, 54, 0.35);
}

.back-num {
  font-size: 8cqw;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.back-name {
  font-size: 13cqw;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 100%;
}

.back-city {
  font-size: 9cqw;
  line-height: 1.1;
  opacity: 0.85;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 100%;
}

/* Le texte du dos se révèle quand la carte a fini de tourner */
.back > span {
  opacity: 0;
  transform: translateY(3cqw);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.tile.is-open .back > span {
  opacity: 1;
  transform: none;
  transition: opacity 0.4s ease 0.4s, transform 0.5s var(--ease-out) 0.4s;
}
.tile.is-open .back > span:nth-child(2) {
  transition-delay: 0.46s;
}
.tile.is-open .back > span:nth-child(3) {
  transition-delay: 0.52s;
}

.tile.is-taken:focus-visible {
  outline: none;
}
.tile.is-taken:focus-visible .front {
  box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--ink);
}

/* ---------- Légende ---------- */
.caption {
  display: flex;
  justify-content: center;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.5em;
  min-height: 1.6em;
  margin: 24px 0 0;
  text-align: center;
  font-size: 1.05rem;
}
.caption-num {
  font-size: 0.8em;
  letter-spacing: 0.06em;
  color: #8a8a8a;
}
.caption strong {
  color: var(--ink);
}
.caption-city {
  color: #555;
}

.caption-enter-active,
.caption-leave-active {
  transition: opacity 0.25s ease, transform 0.3s var(--ease-out);
}
.caption-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.caption-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* ---------- Animations d'entrée ---------- */
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}

@keyframes tile-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
}

@keyframes ink-in {
  from {
    filter: grayscale(1) opacity(0.15);
  }
  to {
    filter: none;
  }
}

/* Après la vague, plus de délai : tout répond tout de suite */
.mosaic.is-ready .tile,
.mosaic.is-ready .card {
  animation: none;
}

/* ---------- Réduire les animations ---------- */
@media (prefers-reduced-motion: reduce) {
  .intro,
  .tile,
  .card {
    animation: none !important;
  }
  .card,
  .tile.is-open .card {
    transition: none;
    transform: none !important;
  }
  .edge {
    display: none;
  }
  .face {
    transition: opacity 0.25s ease;
    backface-visibility: visible;
  }
  .back {
    transform: none;
    opacity: 0;
  }
  .tile.is-open .back {
    opacity: 1;
  }
  .back > span,
  .tile.is-open .back > span {
    transition: none;
    opacity: 1;
    transform: none;
  }
}
</style>
