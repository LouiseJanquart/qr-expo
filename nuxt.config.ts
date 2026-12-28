// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      // /essai et ?exemple marchent en local et sur les aperçus Netlify, jamais en ligne.
      essai: process.env.CONTEXT !== 'production'
    }
  },
  routeRules: {
    // Préparées au moment du build : elles s'affichent sans attendre ni fonction ni base.
    '/': { prerender: true },
    '/qr-code': { prerender: true },
    // Les morceaux n'ont plus de page à eux : tout se voit sur le QR code.
    '/piece/**': { redirect: '/' }
  }
})
