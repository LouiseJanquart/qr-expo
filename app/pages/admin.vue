<template>
  <div class="admin">
    <header class="bar">
      <h1>QR code · admin</h1>
      <button v-if="isAdmin" type="button" class="link" @click="logout">Se déconnecter</button>
    </header>

    <!-- Connexion -->
    <form v-if="!isAdmin" class="card" @submit.prevent="login">
      <label for="password">Mot de passe</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" required />
      <p v-if="loginError" class="error" role="alert">{{ loginError }}</p>
      <button type="submit" class="primary" :disabled="busy">Se connecter</button>
    </form>

    <template v-else>
      <!-- Encoder une acquisition -->
      <form class="card" @submit.prevent="save">
        <label for="num">Numéro du morceau</label>
        <input
          id="num"
          v-model.number="num"
          type="number"
          inputmode="numeric"
          min="1"
          max="100"
          placeholder="1 à 100"
          required
          class="num"
        />

        <div v-if="current" class="preview">
          <img :src="fragmentSrc(current.id)" alt="" />
          <p v-if="current.is_taken">
            Déjà acquis par <strong>{{ current.adopter_name }}</strong>, {{ current.city }}.
            Tu peux corriger ci-dessous.
          </p>
          <p v-else>Pas encore acquis.</p>
        </div>

        <label for="first">Prénom</label>
        <input id="first" v-model.trim="firstName" autocomplete="off" autocapitalize="words" required />

        <label for="city">Ville</label>
        <input id="city" v-model.trim="city" autocomplete="off" autocapitalize="words" required />

        <p v-if="message" :class="messageIsError ? 'error' : 'success'" role="status">{{ message }}</p>

        <button type="submit" class="primary" :disabled="busy || !current">
          {{ current?.is_taken ? "Corriger" : "Enregistrer l'acquisition" }}
        </button>
        <button v-if="current?.is_taken" type="button" class="danger" :disabled="busy" @click="release">
          Libérer ce morceau
        </button>
      </form>

      <!-- Liste des acquisitions -->
      <section class="card">
        <h2>{{ acquired.length }} morceau{{ acquired.length > 1 ? "x" : "" }} acquis</h2>
        <p v-if="!acquired.length" class="muted">Aucun pour l'instant.</p>
        <ul class="list">
          <li v-for="p in acquired" :key="p.id">
            <button type="button" @click="pick(p.id)">
              <span class="badge">{{ p.id }}</span>
              <span>{{ p.adopter_name }} · {{ p.city }}</span>
            </button>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<script setup>
useHead({ title: "Admin — QR code", meta: [{ name: "robots", content: "noindex" }] });

const { data: me, refresh: refreshMe } = await useFetch("/api/admin/me", { default: () => ({ admin: false }) });
const isAdmin = computed(() => me.value.admin);

const { data: pieces, refresh: refreshPieces } = await useFetch("/api/pieces", { default: () => [] });
const acquired = computed(() => pieces.value.filter((p) => p.is_taken));

const password = ref("");
const loginError = ref("");
const busy = ref(false);

const num = ref(null);
const firstName = ref("");
const city = ref("");
const message = ref("");
const messageIsError = ref(false);

const current = computed(() => pieces.value.find((p) => p.id === num.value) || null);

// Quand on tape un numéro, on pré-remplit avec ce qui est déjà encodé.
watch(current, (p) => {
  firstName.value = p?.adopter_name || "";
  city.value = p?.city || "";
  message.value = "";
});

const pick = (id) => {
  num.value = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const errorText = (e) => e?.data?.statusMessage || "Une erreur est survenue, réessaie.";

const login = async () => {
  busy.value = true;
  loginError.value = "";
  try {
    await $fetch("/api/admin/login", { method: "POST", body: { password: password.value } });
    password.value = "";
    await refreshMe();
  } catch (e) {
    loginError.value = errorText(e);
  } finally {
    busy.value = false;
  }
};

const logout = async () => {
  await $fetch("/api/admin/logout", { method: "POST" });
  await refreshMe();
};

const save = async () => {
  busy.value = true;
  try {
    const id = num.value;
    await $fetch(`/api/admin/pieces/${id}`, {
      method: "PUT",
      body: { first_name: firstName.value, city: city.value },
    });
    await refreshPieces();
    message.value = `Morceau ${id} enregistré.`;
    messageIsError.value = false;
  } catch (e) {
    if (e?.status === 401) await refreshMe();
    message.value = errorText(e);
    messageIsError.value = true;
  } finally {
    busy.value = false;
  }
};

const release = async () => {
  const id = num.value;
  if (!window.confirm(`Libérer le morceau ${id} ? Le prénom et la ville seront effacés.`)) return;
  busy.value = true;
  try {
    await $fetch(`/api/admin/pieces/${id}`, { method: "DELETE" });
    await refreshPieces();
    message.value = `Morceau ${id} libéré.`;
    messageIsError.value = false;
  } catch (e) {
    if (e?.status === 401) await refreshMe();
    message.value = errorText(e);
    messageIsError.value = true;
  } finally {
    busy.value = false;
  }
};
</script>

<style scoped>
.admin {
  max-width: 480px;
  margin: 0 auto;
  padding: 12px 16px 48px;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

h1 {
  font-size: 1.25rem;
  margin: 0;
}

h2 {
  font-size: 1.1rem;
  margin: 0 0 12px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  border: 1px solid #ececec;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

label {
  display: block;
  font-weight: 600;
  margin: 14px 0 6px;
}

label:first-child {
  margin-top: 0;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  font-size: 1rem; /* 16 px : évite le zoom automatique sur iPhone */
  border: 1px solid #ccc;
  border-radius: 8px;
}

.num {
  font-size: 1.5rem;
  text-align: center;
}

.preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}

.preview img {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
}

.preview p {
  margin: 0;
}

button {
  font: inherit;
  cursor: pointer;
}

.primary,
.danger {
  width: 100%;
  margin-top: 18px;
  padding: 14px;
  min-height: 48px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
}

.primary {
  background: #2a5572;
  color: #fff;
}

.danger {
  margin-top: 10px;
  background: #fff;
  color: #b42318;
  border: 1px solid #f0c2bd;
}

button:disabled {
  opacity: 0.5;
}

.link {
  background: none;
  border: none;
  color: inherit;
  text-decoration: underline;
  padding: 8px 0;
}

.error {
  color: #b42318;
}

.success {
  color: #1d6b4f;
}

.muted {
  opacity: 0.7;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.list button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 8px 0;
  background: none;
  border: none;
  border-top: 1px solid #eee;
  text-align: left;
}

.badge {
  display: inline-grid;
  place-items: center;
  min-width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  background: #e8eef2;
  font-weight: 700;
}
</style>
