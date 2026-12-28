<template>
  <div>
    <div class="barre">Ici, la barre de WordPress.com</div>
    <SiteNathalie>
      <a href="/qr-code/?exemple"><img :src="mur" width="1680" height="1828" alt="QR code de Nathalie Gautier. Touchez pour l’éveiller." /></a>
    </SiteNathalie>
  </div>
</template>

<script setup>
// Tient lieu de la page WordPress de Nathalie, pour essayer l'enchaînement avant de toucher à son site.
const mur = "/gravure/mur-vide.png";
definePageMeta({ middleware: () => (useRuntimeConfig().public.essai ? undefined : navigateTo("/")) });
useHead({ title: "QR Code – NATHALIE GAUTIER", htmlAttrs: { class: "blanc" }, meta: [{ name: "robots", content: "noindex" }] });
</script>

<style>
.barre{position:fixed;z-index:1;inset:0 0 auto;height:49px;background:#3858e9;color:#fff;font:400 14px/49px Inter,sans-serif;text-align:center}
@media(max-width:782px){.barre{height:45px;line-height:45px}}
</style>
