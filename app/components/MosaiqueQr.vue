<template>
  <div class="mosaique" role="group" aria-label="Les 100 morceaux du QR code">
    <div
      v-for="p in pieces"
      :key="p.id"
      :class="['p', { a: p.is_taken, neuf: p.id === neuf }]"
      :data-n="p.id"
      :style="{ '--r': rangs.get(p.id) }"
      v-bind="p.is_taken || tous ? bouton(p) : { 'aria-hidden': 'true' }"
      @keydown.enter.prevent="$event.currentTarget.click()"
      @keydown.space.prevent="$event.currentTarget.click()"
    >
      <i class="m" :style="{ backgroundPosition: place(p.id) }" />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  pieces: { type: Array, required: true },
  tous: Boolean, // dans l'encodage, les morceaux libres se touchent aussi
  neuf: { type: Number, default: 0 }, // morceau encodé à l'instant : il s'encre sous les yeux
});

const melange = (n) => {
  const h = Math.imul(n ^ (n << 7), 0x45d9f3b);
  return (h ^ (h >>> 15)) >>> 0;
};
// L'ordre dans lequel les morceaux acquis s'allument : dispersé, mais toujours le même.
const rangs = computed(() => {
  const ids = props.pieces.filter((p) => p.is_taken).map((p) => p.id);
  ids.sort((a, b) => melange(a) - melange(b));
  return new Map(ids.map((id, i) => [id, i]));
});

const bouton = (p) => ({
  role: "button",
  tabindex: 0,
  "aria-label": `Morceau ${p.id}, ${p.is_taken ? `${p.adopter_name}, ${p.city}` : "pas encore acquis"}`,
});
</script>
