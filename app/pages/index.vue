<template>
  <VueVisiteurs />
</template>

<script setup>
useHead({
  script: [{ innerHTML: `/[?&]integre/.test(location.search) && document.documentElement.classList.add("integre")`, tagPosition: "head" }],
});
</script>
