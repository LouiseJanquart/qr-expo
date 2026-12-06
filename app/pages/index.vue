<template>
  <div class="page">
    <header>
      <h1>100 Pièces de Bois</h1>
      <p>
        {{ takenCount }} pièce{{ takenCount > 1 ? "s" : "" }} adoptée{{ takenCount > 1 ? "s" : "" }} sur 100.
        Chaque pièce adoptée rejoint la mosaïque.
      </p>
    </header>

    <main class="mosaic" aria-label="Mosaïque des 100 pièces">
      <NuxtLink
        v-for="piece in pieces"
        :key="piece.id"
        :to="`/piece/${piece.id}`"
        :class="['tile', { 'is-taken': piece.is_taken === 1 }]"
        :aria-label="`Pièce ${piece.id}${piece.is_taken === 1 ? ', adoptée' : ', libre'}`"
      >
        <img :src="fragmentSrc(piece.id)" alt="" loading="lazy" />
        <span v-if="piece.is_taken !== 1" class="tile-number">{{ piece.id }}</span>
      </NuxtLink>
    </main>
  </div>
</template>

<script setup>
const { data: pieces } = await useFetch("/api/pieces", { default: () => [] });
const takenCount = computed(() => pieces.value.filter((p) => p.is_taken === 1).length);

useHead({ title: "100 Pièces de Bois — mosaïque" });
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
}

.tile img {
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0.12;
  filter: grayscale(1);
  transition: opacity 0.4s ease, filter 0.4s ease;
}

.tile.is-taken img {
  opacity: 1;
  filter: none;
}

.tile:hover img,
.tile:focus-visible img {
  opacity: 0.6;
}

.tile.is-taken:hover img,
.tile.is-taken:focus-visible img {
  opacity: 0.85;
}

.tile-number {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: clamp(0.6rem, 2vw, 1rem);
  font-weight: 600;
  color: rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .tile img {
    transition: none;
  }
}
</style>
