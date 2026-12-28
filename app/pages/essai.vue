<template>
  <div>
    <header><span>NATHALIE GAUTIER</span><b>Galerie</b></header>
    <h1>QR Code</h1>
    <main>
      <p>Travail de décomposition d’un QR code. Impression sur base de matrices en plaque Lego.</p>
      <a href="/?exemple"><img src="/gravure/qr-vide.png" width="1600" height="1600" alt="QR code de Nathalie Gautier" />Touchez pour l’éveiller</a>
    </main>
    <footer>Fleurus – BELGIUM</footer>
  </div>
</template>

<script setup>
// Imite la page « QR Code » du WordPress de Nathalie, pour essayer l'enchaînement avant de toucher à son site.
definePageMeta({ middleware: () => (useRuntimeConfig().public.essai ? undefined : navigateTo("/")) });
useHead({ title: "Essai", htmlAttrs: { class: "wp" }, meta: [{ name: "robots", content: "noindex" }] });
</script>
