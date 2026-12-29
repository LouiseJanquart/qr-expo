// Acquisitions inventées pour les essais (/?exemple) : rien n'est lu ni écrit dans la base.
const qui = "2 Martine|Charleroi;5 Marie-Christine et Jean-François|Namur;7 Bernadette|Fleurus;12 Olivier|Gembloux;14 Samira|Bruxelles;16 Maximilien-Alexandre|Ottignies-Louvain-la-Neuve;19 Philippe|Liège;24 Chantal|Sambreville;27 Karim|Charleroi;28 Françoise|Ottignies;31 Hugo|Namur;35 Colette|Tamines;38 Didier|Fleurus;40 Inès|Bruxelles;43 Paul|Dinant;45 Bénédicte|Charleroi;46 Yves|Nivelles;49 Monique|Châtelet;52 Marie-Antoinette|Saint-Georges-sur-Meuse;54 Léa|Andenne;57 Jean-Marc|Gosselies;58 Nadia|La Louvière;61 Simon|Tournai;64 Geneviève|Fleurus;66 Marc|Binche;69 Sofia|Bruxelles;72 Daniel|Florennes;73 Claire|Namur;77 Étienne|Huy;79 Brigitte|Tamines;83 Rachid|Charleroi;86 Élise|Wavre;88 Pierre|Thuin;90 Anne-Sophie, Barthélemy et Emmanuelle|Fleurus;94 Arnaud|Mons;98 Lucie|Gembloux";
const acquis = new Map(qui.split(";").map((s) => {
  const [, n, adopter_name, city] = s.match(/^(\d+) (.*)\|(.*)$/);
  return [Number(n), { adopter_name, city }];
}));
export default Array.from({ length: 100 }, (_, i) => ({ id: i + 1, is_taken: acquis.has(i + 1), ...acquis.get(i + 1) }));
