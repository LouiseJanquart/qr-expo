// La gravure de Nathalie Gautier : public/gravure/scan.webp est le scan d'un vrai tirage.
// Dessin des morceaux : 40 × 40 modules, chacun fait de briques (x y largeur hauteur) ou de quarts de rond (x y q coin)
const BRIQUES = "|0022022220222222|00q001110222101220222222|0022024103q21321202233q3|00q0011203q210211122132130q1311233q3|00q0011203q2101420222222|00q0014102221021222230q1|00220222201430q1311233q3|0022022220222212321133q3|002202222012222230q13111|0022022103q2131120222222|0022022220112121222230q1|0022021103q2121220222222|0022022220222221231133q3|00q001210222101120222222|00q0011203q21022122230q1311233q3|20q0211223q23014".split("|");
const PLAN = `........................................
..baaaaai..f....eaaaai...ei..o..baaaaai.
..a.....a.bai.f....c.ag.f.aag...a.....a.
..a.bai.a.aaaaa..bi.ba.ea.c..eg.a.bai.a.
..a.aaa.a.c.aaa.aa..aag.ai......a.aaa.a.
..a.lah.a...a.a.aa..a..bah......a.lah.a.
..a.....a.f.aaaaam.eaaaaa.baag..a.....a.
..laaaaam.c.c.c.c.f.c.a.c.a.a.f.laaaaah.
.................eh..bai.ea.a.c.........
...bi...d..eaai......jaag.jaa..d.d.eag..
..baaaaa.f..aah....bg.jh.d.aa...f.....f.
..ah...laaaah..d.f.a....f.baai.ba..d..a.
..a.d.f..........a.c....a.ah.c.laag.f.a.
..jk.nm.d....naaaak..d.eaaa.d......baaa.
...a.a.d..d..c.c.jaai....lai.paaaaaa.ah.
..naaa..eg.nk.f....jh.d....c.....a.a.c..
..aah.eg..baaah......f.baag..ei.ea.c..f.
..ja.d..d.a.c..bai...aaah...f.lg.a...ea.
...a..d...li..ba.a.d..c...eaai..ba....c.
..ea....ei.c..aaaai..d...d.c.c..ah..bg..
...a.d...a...eh.a.c.f.d.d.d.....a.d.a.f.
..eh...baaaag..nag..ag.f...f...eag.baaa.
.......a..jh...jh...c.eh...aaag.c..a....
....bk.jg...bi....bi.f..baah.a...baa.d..
...bah.....eaak...jh.a.bh....jak.c.jg...
..baa...d.d.aaag.....jaa..bag.ah.....f..
..a.ag.....eaaa...f.f..aaaaa..c.f...bag.
..c.c.f.d.f..jak..a.a..c.aaag...aaaah...
.....eh..ba....a..jaa.f..a.c.....a......
..eg....eaaak..c.f..a.a..a..d.baaaag....
...........jh.f.ea.baah.eak..ea...a..d..
..baaaaak.....jg.c.c.c....jg..a.d.aak.d.
..a.....a..eg.....d.d..d....d.a...aaa...
..a.bak.a....eaag....bg.f.eg.naaaaaaai..
..a.aaa.a...f.....bk.c..li...laaaam.aai.
..a.jah.a.baaaaak.ah.....ag.f.am....aaa.
..a.....a.c....aaaa.f...em..c.c.naaam.a.
..laaaaam....eam.jaah.d....d.d.em.c...c.
........................................
........................................`.split("\n");
// Les vraies briques, découpées dans le scan de la gravure : [x, y, largeur, hauteur] par format
const SCAN = {
  "22": [[159,1045,177,174],[336,1045,177,174],[513,1045,179,174],[692,1045,177,174],[869,1045,178,174],[1047,1045,179,174],[159,1219,177,176],[336,1219,177,176],[513,1219,179,176],[692,1219,177,176],[869,1219,178,176],[1047,1219,179,176],[1047,867,179,178],[1226,867,174,178],[1226,1045,174,174],[1226,1219,174,176],[1228,167,172,175],[427,80,180,174]],
  "14": [[160,341,88,350]],
  "12": [[339,80,88,174],[607,80,88,174],[248,428,88,176]],
  "21": [[427,254,180,87],[1052,167,176,88],[1047,780,179,87]],
  "11": [[1140,255,88,87],[1138,692,88,88]],
  q: [[1050,692,88,88,0],[248,341,88,87,1],[248,604,88,87,3],[607,254,88,87,3],[339,254,88,87,2],[1052,255,88,87,2]], // + coin arrondi
};
// Dessine un morceau de côté t en reposant une vraie brique à chaque place ; même tirage à chaque fois.
export const imprimer = (ctx, scan, n, ox, oy, t) => {
  let g = n * 7919; const hasard = k => { g = (g * 1103515245 + 12345) & 0x7fffffff; return (g >> 8) % k; };
  const r = Math.floor((n - 1) / 10), c = (n - 1) % 10, u = t / 16;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const s = BRIQUES[".abcdefghijklmnop".indexOf(PLAN[r * 4 + y][c * 4 + x])];
    for (let k = 0; k < s.length; k += 4) {
      const q = s[k + 2] === "q", w = q ? 1 : +s[k + 2], h = q ? 1 : +s[k + 3];
      let lot = SCAN[q ? "q" : s.slice(k + 2, k + 4)], couche = false;
      if (!lot || (w !== h && hasard(2) && SCAN["" + h + w])) { lot = SCAN["" + h + w]; couche = true; }
      const b = lot[hasard(lot.length)];
      let mx = hasard(2), my = hasard(2);
      if (q) { const d = b[4] ^ +s[k + 3]; mx = d & 1; my = d >> 1; } else if (w === h) couche = !!hasard(2);
      ctx.save();
      ctx.translate(ox + (x * 4 + +s[k] + w / 2) * u, oy + (y * 4 + +s[k + 1] + h / 2) * u);
      ctx.scale(mx ? -1 : 1, my ? -1 : 1);
      if (couche) ctx.transform(0, 1, 1, 0, 0, 0);
      const W = (couche ? h : w) * u, H = (couche ? w : h) * u;
      ctx.drawImage(scan, b[0], b[1], b[2], b[3], -W / 2, -H / 2, W, H);
      ctx.restore();
    }
  }
};

let scan;
// Le scan n'est chargé qu'une fois, au premier morceau agrandi.
export const chargerScan = () => (scan ??= (async () => {
  const image = new Image();
  image.src = "/gravure/scan.webp";
  await image.decode();
  return image;
})().catch((e) => { scan = null; throw e; }));

// Place du morceau n dans public/gravure/encres.webp, la planche des 100 morceaux dessinée d'avance.
export const place = (n) => `${(((n - 1) % 10) / 9) * 100}% ${(Math.floor((n - 1) / 10) / 9) * 100}%`;
