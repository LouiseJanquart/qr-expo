<template>
  <div class="page">
    <NuxtLink to="/" class="back">← Voir la mosaïque</NuxtLink>

    <div v-if="error" class="card">
      <h1>Pièce introuvable</h1>
      <p>Ce numéro ne correspond à aucune des 100 pièces.</p>
    </div>

    <div v-else-if="piece" class="card">
      <h1>Pièce N°{{ piece.id }}</h1>
      <img class="fragment" :src="fragmentSrc(piece.id)" :alt="`Fragment de QR code de la pièce ${piece.id}`" />

      <div v-if="piece.is_taken === 1" class="adopted">
        <p class="badge">Adoptée</p>
        <p><strong>Par :</strong> {{ piece.adopter_name }}</p>
        <p><strong>Ville :</strong> {{ piece.city }}</p>
      </div>

      <form v-else @submit.prevent="submitAdoption">
        <p>Cette pièce attend encore son adoptant.</p>
        <label for="name">Votre nom</label>
        <input id="name" v-model.trim="form.adopter_name" required autocomplete="name" placeholder="Ex : Jean Dupont" />
        <label for="city">Votre ville</label>
        <input id="city" v-model.trim="form.city" required autocomplete="address-level2" placeholder="Ex : Bruxelles" />
        <p v-if="message" class="error" role="alert">{{ message }}</p>
        <button type="submit" :disabled="sending">
          {{ sending ? "Envoi…" : "Adopter cette pièce" }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
const route = useRoute();
const id = computed(() => route.params.id);
const { data: piece, error, refresh } = await useFetch(() => `/api/pieces/${id.value}`);

const form = reactive({ adopter_name: "", city: "" });
const sending = ref(false);
const message = ref("");

const submitAdoption = async () => {
  sending.value = true;
  message.value = "";
  try {
    await $fetch("/api/adopt", {
      method: "POST",
      body: { id: piece.value.id, ...form },
    });
    await refresh();
  } catch (e) {
    message.value = e.data?.statusMessage || "Une erreur est survenue, réessayez.";
    await refresh();
  } finally {
    sending.value = false;
  }
};

useHead(() => ({ title: piece.value ? `Pièce N°${piece.value.id} — 100 Pièces de Bois` : "Pièce introuvable" }));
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

h1 {
  margin: 0 0 16px;
  text-align: center;
}

.fragment {
  display: block;
  width: 70%;
  margin: 0 auto 20px;
  aspect-ratio: 1;
}

.badge {
  display: inline-block;
  background: #e6fffa;
  color: #234e52;
  border-radius: 999px;
  padding: 4px 12px;
  font-weight: 600;
}

label {
  display: block;
  font-weight: 600;
  margin: 12px 0 4px;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}

button {
  width: 100%;
  margin-top: 20px;
  padding: 12px;
  font-size: 1rem;
  background: #319795;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
}

.error {
  color: #b42318;
}
</style>
