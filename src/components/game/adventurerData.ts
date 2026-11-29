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

export type Sex = 'femme' | 'homme';

/** Le joueur ne choisit que 3 choses : sexe, race, classe. */
export interface Adventurer {
  sex: Sex;
  race: RaceId;
  classId: ClassId;
}

export const SEXES: { id: Sex; label: string }[] = [
  { id: 'femme', label: 'Femme' },
  { id: 'homme', label: 'Homme' },
];

export const ACTIONS: { id: Action; label: string; hint: string }[] = [
  { id: 'attaque', label: 'Attaque', hint: 'bat la Magie' },
  { id: 'magie', label: 'Magie', hint: 'bat la Ruse' },
  { id: 'ruse', label: 'Ruse', hint: "bat l'Attaque" },
];

/** Triangle façon jankenpon : la clé bat la valeur. */
export const BEATS: Record<Action, Action> = { attaque: 'magie', magie: 'ruse', ruse: 'attaque' };

export interface RaceDef {
  id: RaceId;
  label: Record<Sex, string>;
  /** Apparence fixée par la race (plus de personnalisation libre). */
  skin: string;
  hairColor: string;
  hair: Record<Sex, HairId>;
  /** Calque race-extra (ex. barbe) réservé à un sexe. */
  extraFor?: Sex;
}

export const RACES: RaceDef[] = [
  { id: 'humain', label: { femme: 'Humaine', homme: 'Humain' }, skin: '#F1CBA8', hairColor: '#6B3F22', hair: { femme: 'long', homme: 'court' } },
  { id: 'elfe', label: { femme: 'Elfe', homme: 'Elfe' }, skin: '#F7E1CC', hairColor: '#E9C877', hair: { femme: 'long', homme: 'court' } },
  { id: 'nain', label: { femme: 'Naine', homme: 'Nain' }, skin: '#E8B48E', hairColor: '#C0703A', hair: { femme: 'chignon', homme: 'court' }, extraFor: 'homme' },
  { id: 'orc', label: { femme: 'Orque', homme: 'Orc' }, skin: '#A3BE7E', hairColor: '#2A1F1A', hair: { femme: 'chignon', homme: 'crete' } },
  { id: 'halfelin', label: { femme: 'Halfeline', homme: 'Halfelin' }, skin: '#F6D6BC', hairColor: '#8A4B26', hair: { femme: 'long', homme: 'court' } },
  { id: 'tieffelin', label: { femme: 'Tieffeline', homme: 'Tieffelin' }, skin: '#E0705A', hairColor: '#F3E3C0', hair: { femme: 'long', homme: 'court' } },
];

export interface ClassDef {
  id: ClassId;
  label: Record<Sex, string>;
  stats: Stats;
  hp: number;
  /** Capacité spéciale (texte affiché sur la fiche). */
  perk: string;
}

export const CLASSES: ClassDef[] = [
  { id: 'guerrier', label: { femme: 'Guerrière', homme: 'Guerrier' }, stats: { attaque: 4, magie: 0, ruse: 1 }, hp: 5, perk: 'Robuste : 5 PV au lieu de 4.' },
  { id: 'pretre', label: { femme: 'Prêtresse', homme: 'Prêtre' }, stats: { attaque: 2, magie: 2, ruse: 0 }, hp: 4, perk: 'Prière : soigne 1 PV, une fois par combat.' },
  { id: 'magicien', label: { femme: 'Magicienne', homme: 'Magicien' }, stats: { attaque: 0, magie: 4, ruse: 1 }, hp: 4, perk: 'Arcanes : un 20 naturel en Magie inflige 3 dégâts.' },
  { id: 'voleur', label: { femme: 'Voleuse', homme: 'Voleur' }, stats: { attaque: 1, magie: 0, ruse: 4 }, hp: 4, perk: 'Chanceux : relance son premier 1 naturel du combat.' },
];

export type EnemyId = 'gobelin' | 'brigand' | 'kobold' | 'assassin' | 'ogre';

export interface EnemyDef {
  id: EnemyId;
  name: string;
  stats: Stats;
  hp: number;
  /** Poids de chaque action pour le choix (aléatoire biaisé). */
  weights: Stats;
  /** Indice donné au joueur sur ses habitudes. */
  tell: string;
  /** Nom court pour les phrases (« le kobold perd 1 PV »). */
  short: string;
}

/**
 * Ordre des duels = ordre du tableau. Chaque ennemi a une tendance lisible
 * (son dessin et son indice doivent la trahir) :
 *   gobelin → imprévisible · brigand → Attaque · kobold → Magie
 *   assassin → Ruse · ogre → Attaque brutale (dernier duel).
 * (Le dragon est réservé à un futur combat de boss.)
 */
export const ENEMIES: EnemyDef[] = [
  { id: 'gobelin', name: 'Gobelin chapardeur', short: 'le gobelin', stats: { attaque: 0, magie: 0, ruse: 1 }, hp: 2, weights: { attaque: 1, magie: 1, ruse: 1 }, tell: "Il gesticule dans tous les sens : impossible de deviner ce qu'il va faire." },
  { id: 'brigand', name: 'Brigand des grands chemins', short: 'le brigand', stats: { attaque: 2, magie: 0, ruse: 0 }, hp: 2, weights: { attaque: 4, magie: 1, ruse: 2 }, tell: 'Il dégaine son sabre et fonce droit sur vous.' },
  { id: 'kobold', name: 'Kobold sorcier', short: 'le kobold', stats: { attaque: 0, magie: 2, ruse: 0 }, hp: 2, weights: { attaque: 1, magie: 4, ruse: 2 }, tell: 'Des runes crépitent au bout de ses griffes…' },
  { id: 'assassin', name: 'Assassin de la guilde', short: "l'assassin", stats: { attaque: 0, magie: 0, ruse: 3 }, hp: 3, weights: { attaque: 1, magie: 1, ruse: 5 }, tell: "Il se fond dans l'ombre… où est-il passé ?" },
  { id: 'ogre', name: 'Ogre des marais', short: "l'ogre", stats: { attaque: 3, magie: 0, ruse: 0 }, hp: 3, weights: { attaque: 5, magie: 1, ruse: 1 }, tell: 'Il fait tournoyer une énorme massue.' },
];

export const DEFAULT_ADVENTURER: Adventurer = { sex: 'femme', race: 'elfe', classId: 'magicien' };

export const classById = (id: ClassId) => CLASSES.find((c) => c.id === id) ?? CLASSES[0];
export const raceById = (id: RaceId) => RACES.find((r) => r.id === id) ?? RACES[0];

/** Apparence dérivée des 3 choix (utilisée par l'avatar). */
export function appearance(a: Adventurer) {
  const race = raceById(a.race);
  return {
    skin: race.skin,
    hairColor: race.hairColor,
    hair: race.hair[a.sex],
    showExtra: !race.extraFor || race.extraFor === a.sex,
  };
}

/** « Magicienne elfe », « Guerrier nain »… */
export const adventurerTitle = (a: Adventurer) => `${classById(a.classId).label[a.sex]} ${raceById(a.race).label[a.sex].toLowerCase()}`;

/** Remet d'aplomb un perso lu depuis le stockage local (anciennes versions, valeurs inconnues). */
export function sanitizeAdventurer(raw: unknown): Adventurer {
  const o = (raw ?? {}) as Partial<Adventurer>;
  return {
    sex: SEXES.some((x) => x.id === o.sex) ? (o.sex as Sex) : DEFAULT_ADVENTURER.sex,
    race: RACES.some((x) => x.id === o.race) ? (o.race as RaceId) : DEFAULT_ADVENTURER.race,
    classId: CLASSES.some((x) => x.id === o.classId) ? (o.classId as ClassId) : DEFAULT_ADVENTURER.classId,
  };
}
