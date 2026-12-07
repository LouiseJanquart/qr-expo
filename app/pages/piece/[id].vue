<template>
  <div class="page">
    <NuxtLink to="/" class="back">← Voir le QR code complet</NuxtLink>

    <div v-if="error" class="card">
      <h1>Morceau introuvable</h1>
      <p>Ce numéro ne correspond à aucun des 100 morceaux.</p>
    </div>

    <div v-else-if="piece" class="card">
      <h1>Morceau N°{{ piece.id }}</h1>
      <img class="fragment" :src="fragmentSrc(piece.id)" :alt="`Morceau ${piece.id} du QR code`" />
      <p v-if="piece.is_taken" class="owner">
        Acquis par <strong>{{ piece.adopter_name }}</strong>, {{ piece.city }}
      </p>
      <p v-else class="free">Ce morceau n'a pas encore été acquis.</p>
    </div>
  </div>
</template>

<script setup>
const route = useRoute();
const { data: piece, error } = await useFetch(() => `/api/pieces/${route.params.id}`);

useHead(() => ({ title: piece.value ? `Morceau N°${piece.value.id} — QR code` : "Morceau introuvable" }));
</script>

<style scoped>
.page {
  max-width: 420px;
  margin: 0 auto;
  padding: 16px 16px 48px;
}

.back {
  display: inline-block;
  margin-bottom: 16px;
  color: inherit;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #ececec;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  text-align: center;
}

h1 {
  margin: 0 0 16px;
}

.fragment {
  display: block;
  width: 70%;
  margin: 0 auto 20px;
  aspect-ratio: 1;
}

.free {
  opacity: 0.7;
}
</style>
