<template>
  <NuxtPage />
</template>

<script setup>
useHead({
  htmlAttrs: { lang: "fr" },
  link: [
    { rel: "preload", as: "font", type: "font/woff2", href: "/gravure/piazzolla.woff2", crossorigin: "" },
    { rel: "icon", href: "/gravure/tampon.jpg" },
  ],
});
</script>
