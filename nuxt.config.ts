// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      // /essai et /?exemple marchent en local et sur les aperçus Netlify, jamais en ligne.
      essai: process.env.CONTEXT !== 'production'
    }
  },
  routeRules: {
    // Préparée au moment du build : elle s'affiche sans attendre ni fonction ni base.
    '/': { prerender: true },
    // Les morceaux n'ont plus de page à eux : tout se voit sur le QR code.
    '/piece/**': { redirect: '/' }
  }
})
