import { BEATS, type Action, type Stats } from './adventurerData';

/* ==================================================================
 * « Jan-Ken-D20 » : logique pure (testable, sans React).
 *
 * Chaque camp choisit Attaque / Magie / Ruse puis lance d20 + bonus.
 * - Le triangle (Attaque > Magie > Ruse > Attaque) donne +5.
 * - 20 naturel : réussite critique (2 dégâts) ; 1 naturel : échec auto.
 * - Le plus haut total gagne l'échange et inflige 1 dégât. Égalité : parade.
 * ================================================================== */

export const TRIANGLE_BONUS = 5;

export type Rng = () => number;
export const d20 = (rng: Rng = Math.random) => 1 + Math.floor(rng() * 20);

export interface Side {
  action: Action;
  stats: Stats;
  roll: number;
}

export interface SideResult {
  roll: number;
  bonus: number;
  advantage: number;
  total: number;
}

export interface RoundResult {
  player: SideResult;
  enemy: SideResult;
  winner: 'player' | 'enemy' | 'tie';
  /** Le gagnant a fait un 20 naturel. */
  critical: boolean;
  /** Le perdant a fait un 1 naturel. */
  fumble: boolean;
}

function score(me: Side, other: Side): SideResult {
  const bonus = me.stats[me.action];
  const advantage = BEATS[me.action] === other.action ? TRIANGLE_BONUS : 0;
  return { roll: me.roll, bonus, advantage, total: me.roll + bonus + advantage };
}

export function resolveRound(player: Side, enemy: Side): RoundResult {
  const p = score(player, enemy);
  const e = score(enemy, player);
  const pr = player.roll;
  const er = enemy.roll;

  let winner: RoundResult['winner'];
  if (pr === 20 && er !== 20) winner = 'player';
  else if (er === 20 && pr !== 20) winner = 'enemy';
  else if (pr === 1 && er !== 1) winner = 'enemy';
  else if (er === 1 && pr !== 1) winner = 'player';
  else winner = p.total > e.total ? 'player' : e.total > p.total ? 'enemy' : 'tie';

  const winRoll = winner === 'player' ? pr : winner === 'enemy' ? er : 0;
  const loseRoll = winner === 'player' ? er : winner === 'enemy' ? pr : 0;
  return { player: p, enemy: e, winner, critical: winRoll === 20, fumble: loseRoll === 1 };
}

/** Choix de l'ennemi : tirage pondéré selon ses habitudes. */
export function pickWeighted(weights: Stats, rng: Rng = Math.random): Action {
  const entries = Object.entries(weights) as [Action, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [a, w] of entries) {
    r -= w;
    if (r < 0) return a;
  }
  return entries[entries.length - 1][0];
}
