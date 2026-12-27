<template>
  <canvas ref="toile" width="900" height="900" aria-hidden="true" />
</template>

<script setup>
// Un morceau en grand, reposé brique par brique depuis le scan de la gravure.
const props = defineProps({ n: { type: Number, required: true } });
const toile = ref(null);

const dessiner = async () => {
  const n = props.n;
  const ctx = toile.value.getContext("2d");
  ctx.clearRect(0, 0, 900, 900);
  const scan = await chargerScan();
  if (n !== props.n) return; // un autre morceau a été ouvert entre-temps
  ctx.imageSmoothingQuality = "high";
  imprimer(ctx, scan, n, 0, 0, 900);
};
// Sans le scan (réseau coupé), le prénom et la ville restent lisibles : rien à signaler.
const essayer = () => dessiner().catch(() => {});
onMounted(essayer);
watch(() => props.n, essayer);
</script>
