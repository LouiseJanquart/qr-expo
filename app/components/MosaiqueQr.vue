<template>
  <div class="mosaique" role="group" aria-label="Les 100 morceaux du QR code">
    <div
      v-for="(p, i) in pieces"
      :key="p.id"
      :class="['p', { a: p.is_taken, neuf: p.id === neuf }]"
      :data-n="p.id"
      :style="{ '--d': (i % 10) + Math.floor(i / 10) }"
      v-bind="p.is_taken || tous ? bouton(p) : { 'aria-hidden': 'true' }"
      @keydown.enter.prevent="$event.currentTarget.click()"
      @keydown.space.prevent="$event.currentTarget.click()"
    >
      <i class="m" :style="{ backgroundPosition: place(p.id) }" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  pieces: { type: Array, required: true },
  tous: Boolean, // dans l'encodage, les morceaux libres se touchent aussi
  neuf: { type: Number, default: 0 }, // morceau encodé à l'instant : il s'encre sous les yeux
});

const bouton = (p) => ({
  role: "button",
  tabindex: 0,
  "aria-label": `Morceau ${p.id}, ${p.is_taken ? `${p.adopter_name}, ${p.city}` : "pas encore acquis"}`,
});
</script>
