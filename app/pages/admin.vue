<template>
  <main>
    <header class="tete">
      <span>Encoder</span>
      <button v-if="me.admin" type="button" class="lien" @click="deconnecter">Se déconnecter</button>
    </header>

    <form v-if="!me.admin" class="tirage entree" @submit.prevent="connecter">
      <label for="passe">Mot de passe</label>
      <input id="passe" v-model="passe" type="password" autocomplete="current-password" required />
      <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>
      <div class="bas"><button class="plein" :disabled="occupe">Se connecter</button></div>
    </form>

    <template v-else>
      <div class="tirage" @click="toucher"><MosaiqueQr ref="mosaique" :pieces="parNumero" :neuf="neuf" tous /></div>
      <div class="cartel">
        <h1>{{ acquis.length }} morceau{{ acquis.length > 1 ? "x" : "" }} acquis sur 100</h1>
        <p class="num">
          <label for="num">Touchez un morceau ou tapez son numéro</label>
          <input id="num" v-model="num" inputmode="numeric" maxlength="3" autocomplete="off" @change="parNum" />
        </p>
      </div>
      <details v-if="acquis.length">
        <summary>Voir les acquisitions</summary>
        <ul class="acquis">
          <li v-for="p in acquis" :key="p.id">
            <button type="button" @click="editer(p.id)">
              <i>{{ p.id }}</i><span>{{ p.adopter_name }}, {{ p.city }}</span>
            </button>
          </li>
        </ul>
      </details>
    </template>

    <dialog ref="fiche" aria-labelledby="titre" @close="fermee" @click.self="fiche.close()">
      <div v-if="ouvert" class="fiche">
        <div><MorceauGrave :n="ouvert.id" /></div>
        <form autocomplete="off" @submit.prevent="enregistrer">
          <div class="haut">
            <h2 id="titre" ref="titre" tabindex="-1">Morceau {{ ouvert.id }}</h2>
            <button type="button" class="croix" aria-label="Fermer" @click="fiche.close()">
              <svg viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17" /></svg>
            </button>
          </div>
          <label for="prenom">Prénom</label>
          <input id="prenom" ref="champPrenom" v-model="prenom" autocapitalize="words" maxlength="60" required enterkeyhint="next" @keydown.enter="suivant" />
          <label for="ville">Ville</label>
          <input id="ville" ref="champVille" v-model="ville" autocapitalize="words" maxlength="60" required enterkeyhint="done" />
          <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>
          <div class="bas">
            <button class="plein" :disabled="occupe">Enregistrer</button>
            <button v-if="ouvert.is_taken" type="button" class="lien liberer" :disabled="occupe" @click="liberer">
              {{ sur ? "Oui, effacer" : "Libérer ce morceau" }}
            </button>
          </div>
        </form>
      </div>
    </dialog>

    <div :class="['avis', { la: avis.la }]" role="status">
      <span>{{ avis.texte }}</span>
      <button v-if="avis.annuler" type="button" class="lien" @click="avis.annuler">Annuler</button>
    </div>
  </main>
</template>

<script setup>
useHead({ title: "Encoder, QR Code", meta: [{ name: "robots", content: "noindex" }] });

const { data: me, refresh: relireMoi } = await useFetch("/api/admin/me", { default: () => ({ admin: false }) });
// Les morceaux arrivent les derniers encodés d'abord. Sans connexion, la liste reste vide.
const { data: pieces, refresh: relire } = await useFetch("/api/admin/pieces", { default: () => [], immediate: me.value.admin });
const parNumero = computed(() => [...pieces.value].sort((a, b) => a.id - b.id));
const acquis = computed(() => pieces.value.filter((p) => p.is_taken));

const occupe = ref(false);
const erreur = ref("");
// Lance une action, garde le message si elle échoue, et repasse à la connexion si la session a expiré.
const tenter = async (action) => {
  if (occupe.value) return false;
  occupe.value = true;
  erreur.value = "";
  try {
    await action();
    return true;
  } catch (e) {
    erreur.value = e?.data?.statusMessage || "Ça n'a pas marché. Vérifiez la connexion et réessayez.";
    if (e?.status === 401 && me.value.admin) {
      fiche.value.close();
      erreur.value = "La session a expiré, reconnectez-vous.";
      await relireMoi();
    }
    return false;
  } finally {
    occupe.value = false;
  }
};

// ---- Connexion
const passe = ref("");
const connecter = () => tenter(async () => {
  await $fetch("/api/admin/login", { method: "POST", body: { password: passe.value } });
  passe.value = "";
  await relire();
  await relireMoi();
});
const deconnecter = () => tenter(async () => {
  await $fetch("/api/admin/logout", { method: "POST" });
  avis.value = { la: false, texte: "" };
  await relireMoi();
});

// ---- Fiche d'un morceau
const fiche = ref(null);
const mosaique = ref(null);
const titre = ref(null);
const champPrenom = ref(null);
const champVille = ref(null);
const ouvert = ref(null);
const prenom = ref("");
const ville = ref("");
const num = ref("");
const neuf = ref(0);
const sur = ref(false); // « Libérer » demande une seconde pression

const editer = async (id) => {
  const p = pieces.value.find((p) => p.id === id);
  ouvert.value = p;
  prenom.value = p.adopter_name || "";
  ville.value = p.city || "";
  erreur.value = "";
  sur.value = false;
  neuf.value = 0;
  // La fiche se décolle depuis la place du morceau.
  const r = mosaique.value.$el.querySelector(`[data-n="${id}"]`).getBoundingClientRect();
  fiche.value.style.setProperty("--dx", `${r.x + r.width / 2 - innerWidth / 2}px`);
  fiche.value.style.setProperty("--dy", `${r.y + r.height / 2 - innerHeight / 2}px`);
  await nextTick();
  fiche.value.showModal();
  (p.is_taken ? titre : champPrenom).value.focus({ preventScroll: true });
};
const fermee = () => {
  ouvert.value = null;
  num.value = "";
};
const toucher = (e) => {
  const p = e.target.closest(".p");
  if (p) editer(+p.dataset.n);
};
const parNum = () => {
  if (!num.value) return;
  const n = Number(num.value);
  if (Number.isInteger(n) && n >= 1 && n <= 100) return editer(n);
  num.value = "";
  annoncer("Il faut un numéro de 1 à 100.");
};
// Un nom long s'écrit plus petit pour rester visible en entier. Pas sous 16 px : l'iPhone zoomerait.
watch([ouvert, prenom, ville], () => {
  for (const champ of [champPrenom.value, champVille.value]) {
    if (!champ) continue;
    champ.style.fontSize = "";
    let t = parseFloat(getComputedStyle(champ).fontSize);
    while (t > 16 && champ.scrollWidth > champ.clientWidth) champ.style.fontSize = `${--t}px`;
  }
}, { flush: "post" });
const suivant = (e) => {
  if (ville.value) return;
  e.preventDefault();
  champVille.value.focus();
};

// ---- Message de confirmation, avec retour en arrière
const avis = ref({ la: false, texte: "" });
let minuterie;
const annoncer = (texte, annuler) => {
  avis.value = { la: true, texte, annuler };
  clearTimeout(minuterie);
  minuterie = setTimeout(() => (avis.value.la = false), 7000);
};
onBeforeUnmount(() => clearTimeout(minuterie));

const ecrire = async (id, a, c) => {
  if (a) await $fetch(`/api/admin/pieces/${id}`, { method: "PUT", body: { first_name: a, city: c } });
  else await $fetch(`/api/admin/pieces/${id}`, { method: "DELETE" });
  await relire();
};
const changer = async (a, c, texte) => {
  const avant = ouvert.value;
  if (!(await tenter(() => ecrire(avant.id, a, c)))) return;
  neuf.value = a && !avant.is_taken ? avant.id : 0;
  fiche.value.close();
  annoncer(texte, async () => {
    neuf.value = 0;
    if (await tenter(() => ecrire(avant.id, avant.adopter_name, avant.city))) avis.value.la = false;
    else annoncer(erreur.value);
  });
};
const enregistrer = () => {
  const a = prenom.value.trim();
  const c = ville.value.trim();
  if (!a) return champPrenom.value.focus();
  if (!c) return champVille.value.focus();
  changer(a, c, `Morceau ${ouvert.value.id} enregistré pour ${a}.`);
};
const liberer = () => {
  if (!sur.value) return (sur.value = true);
  changer(null, null, `Morceau ${ouvert.value.id} libéré.`);
};
</script>
