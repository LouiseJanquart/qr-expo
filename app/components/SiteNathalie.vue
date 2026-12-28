<template>
  <div class="site">
    <header>
      <a class="nom" :href="site">NATHALIE GAUTIER</a>
      <nav>
        <a class="propos" :href="`${site}a-propos/`">A propos</a>
        <a class="galerie" :href="site">Galerie</a>
        <a class="menu" :href="`${site}a-propos/`" aria-label="A propos">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h16v1.5H4zM4 15h16v1.5H4z" /></svg>
        </a>
      </nav>
    </header>
    <main>
      <h1>QR Code</h1>
      <div class="qr"><slot /></div>
      <p class="appel"><slot name="appel" /></p>
      <p>Travail de décomposition d’un QR code. Impression sur base de matrices en plaque Lego.</p>
    </main>
    <footer>
      <p>Fleurus – BELGIUM</p>
      <p><a href="https://www.instagram.com/ng6002/"><b>Instagram</b></a></p>
    </footer>
  </div>
</template>

<script setup>
// Copie la page « QR Code » du WordPress de Nathalie (thème Assembler), pour qu'on ne voie pas qu'on en est sorti.
// Les mesures viennent de la vraie page ; si son thème change, c'est ici qu'il faut suivre.
const site = "https://nathaliegautier.wordpress.com/";
useHead({ title: "QR Code – NATHALIE GAUTIER", htmlAttrs: { class: "blanc" } });
</script>

<style>
/* La police est dans la page elle-même : le texte ne saute pas à l'arrivée. */
@font-face{font-family:Inter;font-weight:400 550;src:url(~/assets/inter.woff2?inline) format('woff2')}
.blanc body{background:#fff;padding:0}
.site{-webkit-font-smoothing:antialiased;--bord:min(7.5vw,75px);--pas-site:min(5vw,25px);color:#1e1e1e;font:400 clamp(14px,13.427px + .179vw,16px)/1.65 Inter,sans-serif;
padding-top:49px} /* la barre bleue de WordPress.com, qui n'est pas là à l'arrivée */
@media(max-width:782px){.site{padding-top:45px}}
.site a{color:inherit}
.site header{display:flex;align-items:center;justify-content:space-between;gap:var(--pas-site);padding:var(--pas-site) var(--bord);max-width:1590px;margin:auto}
.site header a{text-decoration:none}
.site .nom{font-weight:550;font-size:clamp(20px,18.858px + .357vw,24px);line-height:1.3}
.site nav{display:flex;align-items:center;gap:var(--pas-site)}
.site .propos{line-height:1.3;white-space:nowrap}
.site .galerie{background:#1e1e1e;color:#fff;font-weight:450;padding:16px 24px;overflow-wrap:anywhere}
.site .menu{display:none;height:24px;flex:none}
@media(max-width:599px){.site .propos{display:none}.site .menu{display:block;order:1}}
.site main{width:auto;max-width:none;margin:var(--pas-site) 0 0;padding:calc(2*var(--pas-site)) var(--bord) min(12.5vw,125px)}
.site h1{font-weight:500;font-size:clamp(23px,18.768px + 1.335vw,38px);line-height:1;max-width:800px;margin:0 auto calc(2*var(--pas-site))}
.site .qr{width:420px;max-width:100%;margin:auto}
.site .qr>a img{display:block;width:100%;height:auto}
.site main p{max-width:620px;margin:var(--pas-site) auto 0}
.site .appel{text-align:center}
.site footer{background:#eee;color:#000;text-align:center;margin-top:var(--pas-site);padding:calc(64px + var(--pas-site)) var(--bord) 200px}
.site footer b{font-weight:550}
</style>
