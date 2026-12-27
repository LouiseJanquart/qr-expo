// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/style.css'],
  routeRules: {
    // Les morceaux n'ont plus de page à eux : tout se voit sur le QR code.
    '/piece/**': { redirect: '/' }
  }
})
