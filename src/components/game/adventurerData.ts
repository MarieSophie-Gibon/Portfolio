/* ==================================================================
 * Mini-jeu « Taverne » : données (races, cheveux, classes, ennemis).
 * Tout est piloté par ces tables : ajouter une race ou une classe =
 * ajouter une entrée ici (+ son calque SVG dans AdventurerAvatar).
 * ================================================================== */

export type Action = 'attaque' | 'magie' | 'ruse';
export type Stats = Record<Action, number>;

export type RaceId = 'humain' | 'elfe' | 'nain' | 'orc' | 'halfelin' | 'tieffelin';
export type HairId = 'court' | 'long' | 'chignon' | 'crete' | 'aucun';
export type ClassId = 'guerrier' | 'pretre' | 'magicien' | 'voleur';

export interface Adventurer {
  name: string;
  race: RaceId;
  skin: string;
  hair: HairId;
  hairColor: string;
  classId: ClassId;
}

export const ACTIONS: { id: Action; label: string; hint: string }[] = [
  { id: 'attaque', label: 'Attaque', hint: 'bat la Magie' },
  { id: 'magie', label: 'Magie', hint: 'bat la Ruse' },
  { id: 'ruse', label: 'Ruse', hint: "bat l'Attaque" },
];

/** Triangle façon jankenpon : la clé bat la valeur. */
export const BEATS: Record<Action, Action> = { attaque: 'magie', magie: 'ruse', ruse: 'attaque' };

export const RACES: { id: RaceId; label: string; skins: string[] }[] = [
  { id: 'humain', label: 'Humain', skins: ['#F4D3B5', '#D9A47C', '#A9714B', '#6E4630'] },
  { id: 'elfe', label: 'Elfe', skins: ['#F7E1CC', '#E3C2A0', '#C9B8E0', '#8C6A9E'] },
  { id: 'nain', label: 'Nain', skins: ['#F0C6A4', '#D49A72', '#9C6844'] },
  { id: 'orc', label: 'Orc', skins: ['#A3BE7E', '#86A564', '#94A89E'] },
  { id: 'halfelin', label: 'Halfelin', skins: ['#F6D6BC', '#E0AE86', '#B47E57'] },
  { id: 'tieffelin', label: 'Tieffelin', skins: ['#E0705A', '#C9668F', '#9A6BC0', '#6F8FCF'] },
];

export const HAIRS: { id: HairId; label: string }[] = [
  { id: 'court', label: 'Court' },
  { id: 'long', label: 'Long' },
  { id: 'chignon', label: 'Chignon' },
  { id: 'crete', label: 'Crête' },
  { id: 'aucun', label: 'Chauve' },
];

export const HAIR_COLORS = ['#2A1F1A', '#6B3F22', '#C0703A', '#E9C877', '#EDE6D8', '#FF1E7A', '#8B5CF6', '#00A8BF'];

export interface ClassDef {
  id: ClassId;
  label: string;
  stats: Stats;
  hp: number;
  /** Capacité spéciale (texte affiché sur la fiche). */
  perk: string;
}

export const CLASSES: ClassDef[] = [
  { id: 'guerrier', label: 'Guerrier', stats: { attaque: 4, magie: 0, ruse: 1 }, hp: 5, perk: 'Robuste : 5 PV au lieu de 4.' },
  { id: 'pretre', label: 'Prêtre', stats: { attaque: 2, magie: 2, ruse: 0 }, hp: 4, perk: 'Prière : soigne 1 PV, une fois par combat.' },
  { id: 'magicien', label: 'Magicien', stats: { attaque: 0, magie: 4, ruse: 1 }, hp: 4, perk: 'Arcanes : un 20 naturel en Magie inflige 3 dégâts.' },
  { id: 'voleur', label: 'Voleur', stats: { attaque: 1, magie: 0, ruse: 4 }, hp: 4, perk: 'Chanceux : relance son premier 1 naturel du combat.' },
];

export type EnemyId = 'gobelin' | 'ogre' | 'dragon';

export interface EnemyDef {
  id: EnemyId;
  name: string;
  stats: Stats;
  hp: number;
  /** Poids de chaque action pour le choix (aléatoire biaisé). */
  weights: Stats;
  /** Indice donné au joueur sur ses habitudes. */
  tell: string;
}

export const ENEMIES: EnemyDef[] = [
  { id: 'gobelin', name: 'Gobelin chapardeur', stats: { attaque: 0, magie: 0, ruse: 1 }, hp: 2, weights: { attaque: 2, magie: 1, ruse: 4 }, tell: 'Il ricane et cherche à vous prendre par surprise…' },
  { id: 'ogre', name: 'Ogre des marais', stats: { attaque: 2, magie: 0, ruse: 0 }, hp: 3, weights: { attaque: 5, magie: 1, ruse: 1 }, tell: 'Il fait tournoyer une énorme massue.' },
  { id: 'dragon', name: 'Dragon ancien', stats: { attaque: 1, magie: 2, ruse: 1 }, hp: 4, weights: { attaque: 2, magie: 3, ruse: 2 }, tell: "Ses écailles crépitent d'énergie arcanique." },
];

export const DEFAULT_ADVENTURER: Adventurer = {
  name: 'Aventurière',
  race: 'elfe',
  skin: RACES[1].skins[0],
  hair: 'long',
  hairColor: HAIR_COLORS[2],
  classId: 'magicien',
};

export const classById = (id: ClassId) => CLASSES.find((c) => c.id === id) ?? CLASSES[0];
export const raceById = (id: RaceId) => RACES.find((r) => r.id === id) ?? RACES[0];
