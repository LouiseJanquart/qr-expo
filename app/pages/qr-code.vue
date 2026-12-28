<template>
  <SiteNathalie>
    <TirageQr v-model:etat="etat" />
    <template #appel>
      <Transition name="fondu" mode="out-in">
        <span v-if="!etat.prete" key="avant" class="souligne">Touchez pour l’éveiller</span>
        <span v-else-if="etat.erreur" key="erreur">Les acquisitions n’ont pas pu être chargées.</span>
        <span v-else key="apres">{{ etat.total }} morceau{{ etat.total > 1 ? "x" : "" }} acquis sur 100{{ etat.total ? ". Touchez-en un." : "" }}</span>
      </Transition>
    </template>
  </SiteNathalie>
</template>

<script setup>
// Là où mène l'image du QR vide posée sur le WordPress de Nathalie : la même page, où le QR prend vie.
const etat = ref({});
</script>

<style>
.souligne{text-decoration:underline}
.fondu-enter-active,.fondu-leave-active{transition:opacity .6s ease}
.fondu-enter-from,.fondu-leave-to{opacity:0}
</style>
