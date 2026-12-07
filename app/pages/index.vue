<template>
  <div class="page">
    <header>
      <h1>QR code</h1>
      <p>
        {{ takenCount }} morceau{{ takenCount > 1 ? "x" : "" }} acquis sur 100.
        <span class="hint">Survolez ou touchez un morceau acquis pour découvrir qui le détient.</span>
      </p>
    </header>

    <main class="mosaic" aria-label="Mosaïque des 100 morceaux du QR code">
      <template v-for="piece in pieces" :key="piece.id">
        <button
          v-if="piece.is_taken"
          type="button"
          :class="['tile', 'is-taken', { 'is-flipped': flipped === piece.id }]"
          :aria-label="`Morceau ${piece.id}, acquis par ${piece.adopter_name}, ${piece.city}`"
          @click="flipped = flipped === piece.id ? null : piece.id"
          @mouseenter="hovered = piece.id"
          @mouseleave="hovered = null"
          @focus="hovered = piece.id"
          @blur="hovered = null"
        >
          <span class="tile-inner">
            <span class="face front">
              <img :src="fragmentSrc(piece.id)" alt="" loading="lazy" />
            </span>
            <span class="face back">
              <span class="name">{{ piece.adopter_name }}</span>
              <span class="city">{{ piece.city }}</span>
            </span>
          </span>
        </button>
        <div v-else class="tile" :aria-label="`Morceau ${piece.id}, pas encore acquis`" role="img">
          <img :src="fragmentSrc(piece.id)" alt="" loading="lazy" />
        </div>
      </template>
    </main>

    <p class="caption" aria-live="polite">
      <template v-if="shown">Morceau {{ shown.id }} · <strong>{{ shown.adopter_name }}</strong>, {{ shown.city }}</template>
    </p>
  </div>
</template>

<script setup>
const { data: pieces } = await useFetch("/api/pieces", { default: () => [] });
const takenCount = computed(() => pieces.value.filter((p) => p.is_taken).length);
// Sur téléphone (pas de survol), un toucher retourne le morceau.
const flipped = ref(null);
const hovered = ref(null);
// Légende sous la mosaïque : le nom complet, même quand il ne tient pas sur le petit morceau.
const shown = computed(() => pieces.value.find((p) => p.id === (hovered.value ?? flipped.value)) || null);

useHead({ title: "QR code" });
</script>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 16px 48px;
}

header {
  text-align: center;
  margin-bottom: 24px;
}

h1 {
  margin: 0 0 8px;
}

.hint {
  display: block;
  margin-top: 4px;
  font-size: 0.875rem;
  opacity: 0.7;
}

/* Grille de 10 × 10 : QR001 en haut à gauche, QR100 en bas à droite */
.mosaic {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 0;
  background: #fff;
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
}

.tile img {
  width: 100%;
  height: 100%;
  display: block;
}

/* Morceaux pas encore acquis : estompés */
.tile:not(.is-taken) img {
  opacity: 0.12;
  filter: grayscale(1);
}

/* Morceaux acquis : à 100 %, et ils se retournent au survol */
.tile.is-taken {
  cursor: pointer;
  perspective: 600px;
}

.tile-inner {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
}

.back {
  transform: rotateY(180deg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px;
  background: #2a5572;
  color: #fff;
  text-align: center;
  overflow: hidden;
}

.name {
  font-weight: 700;
  font-size: clamp(0.5rem, 1.6vw, 0.9rem);
  line-height: 1.1;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.city {
  font-size: clamp(0.45rem, 1.3vw, 0.75rem);
  line-height: 1.1;
  opacity: 0.85;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.caption {
  min-height: 1.5em;
  margin: 12px 0 0;
  text-align: center;
}

@media (hover: hover) {
  .tile.is-taken:hover .tile-inner {
    transform: rotateY(180deg);
  }
}

.tile.is-taken:focus-visible .tile-inner,
.tile.is-flipped .tile-inner {
  transform: rotateY(180deg);
}

.tile.is-taken:focus-visible {
  outline: 2px solid #2a5572;
  outline-offset: 2px;
  z-index: 1;
}

/* Sans animation si la personne l'a demandé : simple fondu */
@media (prefers-reduced-motion: reduce) {
  .tile-inner {
    transition: none;
    transform: none !important;
  }
  .face {
    backface-visibility: visible;
    transition: opacity 0.2s;
  }
  .back {
    transform: none;
    opacity: 0;
  }
  .tile.is-taken:hover .back,
  .tile.is-taken:focus-visible .back,
  .tile.is-flipped .back {
    opacity: 1;
  }
}
</style>
