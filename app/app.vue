<template>
  <NuxtPage />
</template>

<script setup>
useHead({
  htmlAttrs: { lang: "fr" },
  link: [
    { rel: "icon", href: "/gravure/tampon.jpg" },
  ],
});
</script>

<!-- Ici plutôt que dans nuxt.config.ts : le style part ainsi avec la page, sans fichier à attendre. -->
<style src="~/assets/style.css"></style>
