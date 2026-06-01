<template>
  <div class="app-container">
    <header>
      <h1>Suivi de l'Exposition — 100 Pièces de Bois</h1>
      <p>Cliquez sur une case numérotée pour l'attribuer à un adoptant.</p>
    </header>

    <main class="grid-container">
      <button
        v-for="piece in pieces"
        :key="piece.id"
        :class="['piece-btn', { 'is-taken': piece.is_taken === 1 }]"
        @click="selectPiece(piece)"
      >
        <span class="piece-number">{{ piece.id }}</span>
        <span v-if="piece.is_taken === 1" class="piece-status">Prise</span>
      </button>
    </main>

    <div
      v-if="selectedPiece"
      class="modal-overlay"
      @click.self="selectedPiece = null"
    >
      <div class="modal-content">
        <h2>Pièce N°{{ selectedPiece.id }}</h2>

        <div v-if="selectedPiece.is_taken === 1">
          <p><strong>Adoptée par :</strong> {{ selectedPiece.adopter_name }}</p>
          <p><strong>Ville :</strong> {{ selectedPiece.city }}</p>
          <button @click="selectedPiece = null" class="btn-close">
            Fermer
          </button>
        </div>

        <form v-else @submit.prevent="submitAdoption">
          <div class="form-group">
            <label for="name">Nom de l'adoptant :</label>
            <input
              id="name"
              v-model="form.adopter_name"
              required
              placeholder="Ex: Jean Dupont"
            />
          </div>
          <div class="form-group">
            <label for="city">Ville de destination :</label>
            <input
              id="city"
              v-model="form.city"
              required
              placeholder="Ex: Bruxelles"
            />
          </div>
          <div class="form-actions">
            <button
              type="button"
              @click="selectedPiece = null"
              class="btn-cancel"
            >
              Annuler
            </button>
            <button type="submit" class="btn-submit">Valider l'adoption</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
const { data: pieces, refresh } = await useFetch("/api/pieces", {
  default: () => [],
});

const selectedPiece = ref(null);
const form = reactive({
  adopter_name: "",
  city: "",
});

const selectPiece = (piece) => {
  selectedPiece.value = piece;
  form.adopter_name = piece.adopter_name || "";
  form.city = piece.city || "";
};

const submitAdoption = async () => {
  try {
    await $fetch("/api/adopt", {
      method: "POST",
      body: {
        id: selectedPiece.value.id,
        adopter_name: form.adopter_name,
        city: form.city,
      },
    });
    await refresh();
    selectedPiece.value = null;
  } catch (error) {
    alert(error.response?._data?.statusMessage || "Une erreur est survenue");
  }
};
</script>

<style scoped>
.app-container {
  font-family: sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f9f9f9;
  color: #333;
}

header {
  text-align: center;
  margin-bottom: 30px;
}

/* Grille de 10 colonnes automatique */
.grid-container {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 0;
}

.piece-btn {
  aspect-ratio: 1;
  background-color: #fff;
  border: none;
  border-radius: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.piece-btn:hover {
  border-color: #666;
  transform: translateY(-2px);
}

.piece-btn.is-taken {
  background-color: #e6fffa;
  border-color: #319795;
  color: #234e52;
}

.piece-number {
  font-size: 1.5rem;
  font-weight: bold;
  opacity: 0.2;
}

.piece-status {
  font-size: 0.8rem;
  margin-top: 5px;
  text-transform: uppercase;
  color: #319795;
}

/* Styles de la modale */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

button.btn-submit {
  background: #319795;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 6px;
  cursor: pointer;
}
button.btn-cancel {
  background: #eee;
  border: none;
  padding: 10px 15px;
  border-radius: 6px;
  cursor: pointer;
}
button.btn-close {
  background: #333;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 6px;
  cursor: pointer;
  width: 100%;
  margin-top: 15px;
}
</style>
