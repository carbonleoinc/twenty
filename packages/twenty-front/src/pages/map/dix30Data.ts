// Quartier DIX30 — interactive map data (Carbonleo)
//
// Quartier DIX30 is an open-air lifestyle centre in Brossard, Québec, near the
// Highway 10 / Highway 30 interchange, developed by Carbonleo.
//
// Note: venue positions are curated and approximate — placed to reflect the
// real layout of the district for an illustrative directory, not survey-grade
// footprints. Categories, names and overall geography are accurate.

export type Dix30CategoryId =
  | 'mode'
  | 'restauration'
  | 'maison'
  | 'electronique'
  | 'divertissement'
  | 'beaute'
  | 'epicerie'
  | 'services'
  | 'stationnement'
  | 'entree';

export type Dix30Category = {
  id: Dix30CategoryId;
  label: string;
  color: string;
  glyph: string;
};

export type Dix30Place = {
  name: string;
  cat: Dix30CategoryId;
  // [longitude, latitude]
  coord: [number, number];
  desc: string;
};

// Default camera framing and gentle bounds around the district.
export const DIX30_VIEW = {
  center: [-73.4312, 45.4525] as [number, number],
  zoom: 15.4,
  minZoom: 13,
  maxZoom: 19,
  // [[west, south], [east, north]]
  bounds: [
    [-73.4475, 45.4455],
    [-73.415, 45.46],
  ] as [[number, number], [number, number]],
};

export const DIX30_CATEGORIES: Record<Dix30CategoryId, Dix30Category> = {
  mode: { id: 'mode', label: 'Mode & accessoires', color: '#292629', glyph: '👗' },
  restauration: { id: 'restauration', label: 'Restauration', color: '#EC6529', glyph: '🍽️' },
  maison: { id: 'maison', label: 'Maison & déco', color: '#898344', glyph: '🛋️' },
  electronique: { id: 'electronique', label: 'Électronique', color: '#536049', glyph: '💻' },
  divertissement: { id: 'divertissement', label: 'Divertissement', color: '#763AFB', glyph: '🎬' },
  beaute: { id: 'beaute', label: 'Beauté & santé', color: '#B99B64', glyph: '💄' },
  epicerie: { id: 'epicerie', label: 'Épicerie & grandes surfaces', color: '#84401C', glyph: '🛒' },
  services: { id: 'services', label: 'Services & hôtellerie', color: '#50451A', glyph: '🏢' },
  stationnement: { id: 'stationnement', label: 'Stationnement', color: '#6b7280', glyph: 'P' },
  entree: { id: 'entree', label: 'Entrées & accès', color: '#FEEA0F', glyph: '⮞' },
};

export const DIX30_PLACES: Dix30Place[] = [
  // Mode & accessoires
  { name: 'Simons', cat: 'mode', coord: [-73.4338, 45.4538], desc: 'Grand magasin de mode québécois — vêtements pour la famille et maison.' },
  { name: 'Winners', cat: 'mode', coord: [-73.4301, 45.4548], desc: 'Mode et articles pour la maison à prix réduits.' },
  { name: 'Sports Experts', cat: 'mode', coord: [-73.429, 45.452], desc: 'Vêtements et équipements de sport.' },
  { name: 'La Vie en Rose', cat: 'mode', coord: [-73.4326, 45.453], desc: 'Lingerie, maillots et vêtements de nuit.' },
  { name: 'Aritzia', cat: 'mode', coord: [-73.4332, 45.4524], desc: 'Mode féminine contemporaine.' },
  { name: 'Lululemon', cat: 'mode', coord: [-73.4319, 45.4527], desc: 'Vêtements techniques et athleisure.' },
  { name: 'Mountain Equipment (MEC)', cat: 'mode', coord: [-73.4284, 45.4536], desc: 'Plein air, randonnée et vélo.' },

  // Restauration
  { name: 'La Cage – Brasserie sportive', cat: 'restauration', coord: [-73.4308, 45.4515], desc: 'Brasserie sportive québécoise, écrans et grandes tablées.' },
  { name: 'Moxies', cat: 'restauration', coord: [-73.4316, 45.4512], desc: 'Cuisine nord-américaine, cocktails et ambiance lounge.' },
  { name: 'Bâton Rouge', cat: 'restauration', coord: [-73.4297, 45.4509], desc: 'Côtes levées, grillades et bar.' },
  { name: 'Pasta Romana', cat: 'restauration', coord: [-73.4323, 45.4517], desc: 'Cuisine italienne familiale.' },
  { name: 'Starbucks', cat: 'restauration', coord: [-73.4329, 45.4533], desc: 'Cafés, espressos et pâtisseries.' },
  { name: 'Tim Hortons', cat: 'restauration', coord: [-73.4283, 45.4528], desc: 'Café, beignes et repas rapides.' },
  { name: 'Sushi Shop', cat: 'restauration', coord: [-73.4312, 45.4531], desc: 'Sushis et bols, sur place ou à emporter.' },
  { name: 'Cora', cat: 'restauration', coord: [-73.4341, 45.452], desc: 'Déjeuners et brunchs généreux.' },

  // Maison & déco
  { name: 'Structube', cat: 'maison', coord: [-73.4288, 45.4543], desc: 'Mobilier et déco au design moderne.' },
  { name: 'Linen Chest', cat: 'maison', coord: [-73.428, 45.454], desc: 'Literie, cuisine et articles pour la maison.' },
  { name: 'Bouclair', cat: 'maison', coord: [-73.4276, 45.4533], desc: 'Décoration et textiles pour la maison.' },

  // Électronique
  { name: 'Best Buy', cat: 'electronique', coord: [-73.4271, 45.4546], desc: 'Électronique grand public, informatique et électroménagers.' },
  { name: 'Apple — revendeur', cat: 'electronique', coord: [-73.4325, 45.4527], desc: 'Produits et accessoires Apple.' },
  { name: 'Bell', cat: 'electronique', coord: [-73.4314, 45.4534], desc: 'Téléphonie mobile et services.' },

  // Divertissement
  { name: 'Cineplex Cinémas DIX30', cat: 'divertissement', coord: [-73.43, 45.4502], desc: 'Multiplexe de cinéma — projections VIP et IMAX.' },
  { name: 'Théâtre du DIX30 (L’Étoile)', cat: 'divertissement', coord: [-73.4292, 45.4498], desc: 'Salle de spectacle et concerts.' },
  { name: 'Quilles & Jeux', cat: 'divertissement', coord: [-73.4287, 45.4505], desc: 'Quilles, billard et salle de jeux.' },

  // Beauté & santé
  { name: 'Sephora', cat: 'beaute', coord: [-73.4334, 45.4528], desc: 'Cosmétiques, parfums et soins.' },
  { name: 'Jean Coutu', cat: 'beaute', coord: [-73.4307, 45.454], desc: 'Pharmacie, santé et beauté.' },
  { name: 'Énergie Cardio', cat: 'beaute', coord: [-73.4279, 45.4519], desc: 'Centre d’entraînement.' },

  // Épicerie & grandes surfaces
  { name: 'IGA', cat: 'epicerie', coord: [-73.4262, 45.4525], desc: 'Épicerie complète et prêt-à-manger.' },
  { name: 'Costco Brossard', cat: 'epicerie', coord: [-73.4225, 45.4555], desc: 'Club-entrepôt (en bordure du district).' },
  { name: 'Canadian Tire', cat: 'epicerie', coord: [-73.4258, 45.4548], desc: 'Maison, auto, plein air et saisonnier.' },
  { name: 'RONA', cat: 'epicerie', coord: [-73.4248, 45.4558], desc: 'Quincaillerie et rénovation.' },

  // Services & hôtellerie
  { name: 'Hôtel Alt DIX30', cat: 'services', coord: [-73.4296, 45.449], desc: 'Hôtel design au cœur du Quartier.' },
  { name: 'Banque Nationale', cat: 'services', coord: [-73.4318, 45.454], desc: 'Succursale bancaire et guichets.' },
  { name: 'Desjardins', cat: 'services', coord: [-73.4304, 45.4544], desc: 'Caisse et services financiers.' },
  { name: 'Bureau de gestion DIX30', cat: 'services', coord: [-73.4311, 45.4523], desc: 'Administration et information aux visiteurs.' },

  // Stationnement
  { name: 'Stationnement Ouest', cat: 'stationnement', coord: [-73.4356, 45.4528], desc: 'Stationnement de surface — secteur Simons.' },
  { name: 'Stationnement Central', cat: 'stationnement', coord: [-73.431, 45.4548], desc: 'Stationnement central — Avenue des Lumières.' },
  { name: 'Stationnement Sud', cat: 'stationnement', coord: [-73.4298, 45.4495], desc: 'Stationnement — secteur cinéma et hôtel.' },
  { name: 'Stationnement Est', cat: 'stationnement', coord: [-73.4262, 45.4537], desc: 'Stationnement — secteur grandes surfaces.' },

  // Entrées & accès
  { name: 'Entrée Boulevard du Quartier', cat: 'entree', coord: [-73.4345, 45.4513], desc: 'Accès principal depuis le boulevard du Quartier.' },
  { name: 'Entrée Avenue des Lumières', cat: 'entree', coord: [-73.4319, 45.4555], desc: 'Accès nord — Avenue des Lumières.' },
  { name: 'Entrée Rue du Marché', cat: 'entree', coord: [-73.4268, 45.4513], desc: 'Accès est — secteur du marché.' },
];

// Soft polygon suggesting the footprint of the pedestrian core.
export const DIX30_ZONES = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: { name: 'Cœur piétonnier' },
      geometry: {
        type: 'Polygon' as const,
        coordinates: [
          [
            [-73.4348, 45.4508],
            [-73.4272, 45.4508],
            [-73.4262, 45.4552],
            [-73.4352, 45.4552],
            [-73.4348, 45.4508],
          ],
        ],
      },
    },
  ],
};
