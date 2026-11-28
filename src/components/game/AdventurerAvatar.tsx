import type { CSSProperties, ReactNode } from 'react';
import type { Adventurer, ClassId, EnemyId, HairId, RaceId } from './adventurerData';

/* ==================================================================
 * Avatar chibi en calques SVG (placeholders à remplacer par les vrais assets).
 *
 * GABARIT — viewBox 0 0 64 96, proportions chibi (tête ≈ moitié de la hauteur) :
 *   - visage : ellipse centrée en (32, 40), ≈ 34 × 30 (y 25 → 55)
 *   - masse de cheveux : y ≈ 12 → 44 (déborde du visage, cache le front)
 *   - corps : y ≈ 52 → 77, mains en (17, 67) et (47, 67)
 *   - jambes + bottes : y ≈ 76 → 93
 *   - cornes, chapeaux… : y 0 → 20
 * Chaque calque occupe le cadre complet : on empile, rien à positionner.
 *
 * Ordre des calques :
 *   cheveux (arrière) → corps (classe) → tête (race) → extra race (barbe)
 *   → cheveux (avant) → sommet race (cornes) → couvre-chef de classe.
 *
 * Couleurs : peau via `--skin`, cheveux via `currentColor`.
 * Trait brun chaud (pas de noir pur), épaisseur ≈ 1.6.
 * ================================================================== */

const INK = '#4A2A22';
const SKIN = 'var(--skin)';
const HAIR = 'currentColor';
const SHADE = 'rgba(74,42,34,0.12)';
const SHINE = 'rgba(255,255,255,0.55)';

const GOLD = '#E9C877';
const STEEL = '#C9CFD8';

/** Petite étoile à 4 branches (décor de robe, étincelles). */
const star = (x: number, y: number, r = 2.2) =>
  `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;

/** Reflets clairs sur une masse de cheveux. */
const Shine = ({ d }: { d: string }) => <path d={d} fill="none" stroke={SHINE} strokeWidth="1.6" />;

/* ------------------------------------------------------------------ */
/* Cheveux                                                             */
/* ------------------------------------------------------------------ */

/** Frange « nuage » qui tombe sur le front (bord inférieur festonné). */
const CLOUD =
  'M10 45 C4 30 13 11.5 32 11 C51 11.5 60 30 54 45 C52.5 41.5 50.5 40.5 49 42.5 C48 37 45 34.5 42 37.5 C41 32 37 31 35 35.5 C33 30 28 30 26.5 35.5 C25 32 20.5 32 19.5 37.5 C17.5 35 14 37 14.5 42.5 C13 41 11 42.5 10 45 Z';

const HAIR_BACK: Record<HairId, ReactNode> = {
  court: <path d="M11 44 C8 22 56 22 53 44 Z" fill={HAIR} />,
  long: <path d="M10 34 C5 54 9 67 16 69 C23 71 41 71 48 69 C55 67 59 54 54 34 Z" fill={HAIR} />,
  chignon: (
    <g fill={HAIR}>
      <circle cx="32" cy="11" r="7.5" />
      <path d="M13 44 C10 50 12 56 15 57 L18 44 Z M51 44 C54 50 52 56 49 57 L46 44 Z" />
    </g>
  ),
  crete: null,
  aucun: null,
};

const HAIR_FRONT: Record<HairId, ReactNode> = {
  court: (
    <g>
      <path d={CLOUD} fill={HAIR} />
      <Shine d="M21 21 q4.5 -3.5 10 -2.5 M38 19.5 q4 0.5 6.5 3.5" />
    </g>
  ),
  long: (
    <g>
      <path d={CLOUD} fill={HAIR} />
      <Shine d="M21 21 q4.5 -3.5 10 -2.5 M38 19.5 q4 0.5 6.5 3.5" />
    </g>
  ),
  chignon: (
    <g>
      <path d="M14 41 C10 26 18 15 32 15 C46 15 54 26 50 41 C47 33 41 29.5 32 29.5 C23 29.5 17 33 14 41 Z" fill={HAIR} />
      <Shine d="M22 21 q5 -3 10 -2" />
    </g>
  ),
  crete: (
    <g>
      <path d="M27 27 C23 15 28 4 32 2.5 C36 4 41 15 37 27 C35 24.5 29 24.5 27 27 Z" fill={HAIR} />
      <Shine d="M31 8 q-2 5 -1.5 11" />
    </g>
  ),
  aucun: null,
};

/* ------------------------------------------------------------------ */
/* Têtes (race)                                                        */
/* ------------------------------------------------------------------ */

/** Visage minimaliste : yeux-points bas et écartés, joues roses. */
function Face({ mouth = 'smile', freckles = false }: { mouth?: 'smile' | 'fang' | 'tusks' | 'none'; freckles?: boolean }) {
  return (
    <g>
      <path d="M41 28 C49 33 51 46 45 54 C47 46 47 36 41 28 Z" fill={SHADE} stroke="none" />
      <ellipse cx="25.5" cy="43" rx="1.5" ry="2" fill={INK} stroke="none" />
      <ellipse cx="38.5" cy="43" rx="1.5" ry="2" fill={INK} stroke="none" />
      <circle cx="25" cy="42.3" r="0.5" fill="#FFF" stroke="none" />
      <circle cx="38" cy="42.3" r="0.5" fill="#FFF" stroke="none" />
      <ellipse cx="21.5" cy="47.5" rx="2.8" ry="1.6" fill="#FF6F91" opacity="0.35" stroke="none" />
      <ellipse cx="42.5" cy="47.5" rx="2.8" ry="1.6" fill="#FF6F91" opacity="0.35" stroke="none" />
      {freckles && (
        <g fill="#A9714B" stroke="none" opacity="0.6">
          <circle cx="20.5" cy="46" r="0.55" />
          <circle cx="22.3" cy="45.4" r="0.55" />
          <circle cx="41.7" cy="45.4" r="0.55" />
          <circle cx="43.5" cy="46" r="0.55" />
        </g>
      )}
      {mouth === 'smile' && <path d="M30 48 Q32 50.2 34 48" fill="none" strokeWidth="1.3" />}
      {mouth === 'fang' && (
        <g strokeWidth="1.1">
          <path d="M29 48 Q32 50.5 35 48 Z" fill="#7A2E28" />
          <path d="M30.2 48.4 L30.9 50 L31.5 48.7 Z" fill="#FFFBF0" />
        </g>
      )}
      {mouth === 'tusks' && (
        <g strokeWidth="1.1">
          <path d="M28.5 49.5 Q32 51 35.5 49.5" fill="none" />
          <path d="M28.6 49.6 L29 46.2 L30.8 49.9 Z" fill="#FFFBF0" />
          <path d="M35.4 49.6 L35 46.2 L33.2 49.9 Z" fill="#FFFBF0" />
        </g>
      )}
    </g>
  );
}

const FACE = 'M32 25 C43 25 49.5 32 49.5 40.5 C49.5 49.5 42 55 32 55 C22 55 14.5 49.5 14.5 40.5 C14.5 32 21 25 32 25 Z';

const HEAD: Record<RaceId, ReactNode> = {
  humain: (
    <g fill={SKIN}>
      <ellipse cx="15" cy="43" rx="3.2" ry="3.8" />
      <ellipse cx="49" cy="43" rx="3.2" ry="3.8" />
      <path d={FACE} />
      <Face />
    </g>
  ),
  elfe: (
    <g fill={SKIN}>
      <path d="M17 39.5 L2.5 33 Q5 44.5 17 47.5 Z" />
      <path d="M47 39.5 L61.5 33 Q59 44.5 47 47.5 Z" />
      <path d={FACE} />
      <Face />
    </g>
  ),
  nain: (
    <g fill={SKIN}>
      <ellipse cx="14.5" cy="43" rx="3.4" ry="4" />
      <ellipse cx="49.5" cy="43" rx="3.4" ry="4" />
      <path d="M32 25.5 C44 25.5 50.5 32 50.5 41 C50.5 50 43 55 32 55 C21 55 13.5 50 13.5 41 C13.5 32 20 25.5 32 25.5 Z" />
      <Face mouth="none" />
    </g>
  ),
  orc: (
    <g fill={SKIN}>
      <path d="M16.5 40 L5 44.5 L15.5 49.5 Z" />
      <path d="M47.5 40 L59 44.5 L48.5 49.5 Z" />
      <circle cx="7.5" cy="45.5" r="1.3" fill={GOLD} strokeWidth="1" />
      <path d={FACE} />
      <Face mouth="tusks" />
    </g>
  ),
  halfelin: (
    <g fill={SKIN}>
      <circle cx="14.5" cy="43" r="4.6" />
      <circle cx="49.5" cy="43" r="4.6" />
      <path d="M32 24.5 C44 24.5 50 32 50 41 C50 50.5 42.5 56 32 56 C21.5 56 14 50.5 14 41 C14 32 20 24.5 32 24.5 Z" />
      <Face freckles />
    </g>
  ),
  tieffelin: (
    <g fill={SKIN}>
      <path d="M16.5 40 L4 45 L16 50 Z" />
      <path d="M47.5 40 L60 45 L48 50 Z" />
      <path d={FACE} />
      <Face mouth="fang" freckles />
    </g>
  ),
};

/** Posé au-dessus du visage (sous la frange) : barbe du nain. */
const RACE_EXTRA: Partial<Record<RaceId, ReactNode>> = {
  nain: (
    <g fill={HAIR}>
      <path d="M15 43 C13 58 22 67 32 67 C42 67 51 58 49 43 C45 49.5 39.5 50.5 32 50.5 C24.5 50.5 19 49.5 15 43 Z" />
      <path d="M26 50 C28.5 46.5 35.5 46.5 38 50 C35 49 29 49 26 50 Z" />
      <ellipse cx="32" cy="46.5" rx="2.6" ry="2" fill={SKIN} />
      <Shine d="M22 56 q3 4 7 5" />
    </g>
  ),
};

/** Posé par-dessus les cheveux : cornes du tieffelin. */
const RACE_TOP: Partial<Record<RaceId, ReactNode>> = {
  tieffelin: (
    <g fill="#E8A08A">
      <path d="M21 27 C16 21 15 13 19 7 C20.5 13 24 18 27 22 Z" />
      <path d="M43 27 C48 21 49 13 45 7 C43.5 13 40 18 37 22 Z" />
      <path d="M18 17 l4 -1.5 M18.6 12.5 l3 -1 M46 17 l-4 -1.5 M45.4 12.5 l-3 -1" fill="none" strokeWidth="1" />
    </g>
  ),
};

/* ------------------------------------------------------------------ */
/* Corps (classe)                                                      */
/* ------------------------------------------------------------------ */

const Hand = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="3.6" fill={SKIN} />;

/** Jambes courtes + grosses bottes. */
function Legs({ pants, boots }: { pants: string; boots: string }) {
  return (
    <g>
      <rect x="23.5" y="75" width="6.5" height="9" fill={pants} />
      <rect x="34" y="75" width="6.5" height="9" fill={pants} />
      <path d="M21.5 82.5 h10 v8 q0 2 -2 2 h-9 q-1.8 0 -1.8 -2 q0 -4.5 2.8 -8 z" fill={boots} />
      <path d="M32.5 82.5 h10 q2.8 3.5 2.8 8 q0 2 -1.8 2 h-9 q-2 0 -2 -2 z" fill={boots} />
      <path d="M22 85 h9 M33 85 h9" fill="none" strokeWidth="1" opacity="0.6" />
    </g>
  );
}

const ROBE = 'M21.5 53 Q32 50 42.5 53 L47.5 89 Q32 92 16.5 89 Z';

const BODY: Record<ClassId, ReactNode> = {
  guerrier: (
    <g>
      <Legs pants="#6B4A32" boots="#8A5A36" />
      <path d="M21 53 Q32 50 43 53 L44.5 77 L19.5 77 Z" fill={STEEL} />
      <path d="M32 55 L32 67 M25 58 Q32 61 39 58" fill="none" strokeWidth="1.1" opacity="0.7" />
      <path d="M28 71 h8 v10 l-4 -2 l-4 2 z" fill="#9E3B32" />
      <rect x="19.5" y="68.5" width="25" height="4" fill="#6B4A32" />
      <rect x="30" y="68" width="4" height="5" fill={GOLD} />
      <rect x="43" y="55" width="6" height="11" rx="3" fill={STEEL} />
      <path d="M47.5 66 L58 47 L60.5 48.5 L50.5 68 Z" fill="#F1F3F7" />
      <path d="M44.5 64 L52.5 69" stroke="#B8893A" strokeWidth="3" />
      <Hand x={47.5} y={67} />
      <rect x="15" y="55" width="6" height="11" rx="3" fill={STEEL} />
      <circle cx="15.5" cy="68" r="8.5" fill="#9E3B32" />
      <path d="M15.5 60 L15.5 76 M7.5 68 L23.5 68" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <circle cx="15.5" cy="68" r="2.4" fill={GOLD} />
      <ellipse cx="20.5" cy="55" rx="5.5" ry="4" fill="#8B6BB0" />
      <ellipse cx="43.5" cy="55" rx="5.5" ry="4" fill="#8B6BB0" />
    </g>
  ),
  pretre: (
    <g>
      <ellipse cx="26" cy="90" rx="4" ry="2.2" fill="#8A5A36" />
      <ellipse cx="38" cy="90" rx="4" ry="2.2" fill="#8A5A36" />
      <path d={ROBE} fill="#F6EEDC" />
      <path d="M27 52 L25.5 89 L29.5 89.5 L30 52 Z" fill="#C99A2E" />
      <path d="M37 52 L38.5 89 L34.5 89.5 L34 52 Z" fill="#C99A2E" />
      <path d="M18.5 71 Q32 75 45.5 71" fill="none" strokeWidth="1.8" />
      <path d="M32 57 L32 67 M27 62 L37 62 M28.4 58.4 L35.6 65.6 M35.6 58.4 L28.4 65.6" fill="none" stroke={GOLD} strokeWidth="1.2" />
      <circle cx="32" cy="62" r="3" fill={GOLD} />
      <path d="M22 54 L13.5 66 L20.5 69.5 L25.5 60 Z" fill="#F6EEDC" />
      <path d="M42 54 L50.5 66 L43.5 69.5 L38.5 60 Z" fill="#F6EEDC" />
      <path d="M47 71 L55 54" stroke="#6B4A32" strokeWidth="2.4" />
      <circle cx="56" cy="51.5" r="4.2" fill="#B9C0C9" />
      <path d="M56 46.5 L56 56.5 M51 51.5 L61 51.5" fill="none" strokeWidth="1" />
      <Hand x={16.5} y={67} />
      <Hand x={48} y={67} />
    </g>
  ),
  magicien: (
    <g>
      <path d="M20.5 88.5 Q24 86 30 88 L31 92 L19 92 Z" fill="#5B3F8C" />
      <path d="M43.5 88.5 Q40 86 34 88 L33 92 L45 92 Z" fill="#5B3F8C" />
      <path d={ROBE} fill="#A08BD0" />
      <path d="M17.2 85 Q32 88 46.8 85 L47.5 89 Q32 92 16.5 89 Z" fill={GOLD} />
      <g fill="#F6DD9A" stroke="none">
        <path d={star(25.5, 63)} />
        <path d={star(39, 78)} />
        <path d={star(28.5, 81, 1.8)} />
        <path d={star(39.5, 59, 1.8)} />
      </g>
      <path d="M19 70 Q32 74 45 70" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <path d="M22 54 L13.5 66 L20.5 69.5 L25.5 60 Z" fill="#8C76BE" />
      <path d="M42 54 L50.5 66 L43.5 69.5 L38.5 60 Z" fill="#8C76BE" />
      <path d="M50 92 L58 46" stroke="#7A4528" strokeWidth="2.6" />
      <circle cx="58.6" cy="42.5" r="3.8" fill="#6FD6E8" />
      <path d={star(61.5, 35, 2.4)} fill="#00C8E0" stroke="none" />
      <Hand x={16.5} y={67} />
      <Hand x={53} y={66} />
    </g>
  ),
  voleur: (
    <g>
      <path d="M20 54 L12.5 90 Q32 93 51.5 90 L44 54 Z" fill="#3E4A3A" />
      <Legs pants="#3A3B45" boots="#7A4E30" />
      <path d="M21 53 Q32 50 43 53 L44.5 78 L19.5 78 Z" fill="#7A5236" />
      <path d="M32 55 L32 68 M25.5 61 L38.5 61" fill="none" strokeWidth="1.1" opacity="0.6" />
      <rect x="19.5" y="69" width="25" height="4.2" fill="#3A2414" />
      <rect x="29.5" y="68.4" width="5" height="5.4" rx="1" fill={GOLD} />
      <rect x="37.5" y="72" width="5" height="5" rx="1" fill="#8A5A36" />
      <path d="M21.5 53 Q32 59 42.5 53 Q40.5 49 32 49 Q23.5 49 21.5 53 Z" fill="#4E5E48" />
      <rect x="15" y="55" width="6" height="11" rx="3" fill="#7A5236" />
      <rect x="43" y="55" width="6" height="11" rx="3" fill="#7A5236" />
      <path d="M15 69 L6 80 L8 81.5 L17.5 71 Z" fill="#F1F3F7" />
      <path d="M49 69 L58 80 L56 81.5 L46.5 71 Z" fill="#F1F3F7" />
      <path d="M13 68 l5.5 4.5 M51 68 l-5.5 4.5" stroke={GOLD} strokeWidth="2.4" />
      <Hand x={17} y={67} />
      <Hand x={47} y={67} />
    </g>
  ),
};

/** Couvre-chef de classe (posé par-dessus les cheveux). */
const HEADGEAR: Partial<Record<ClassId, ReactNode>> = {
  magicien: (
    <g>
      <path d="M16.5 17 C23 10 25 1.5 41 1 C35 4.5 38.5 10 47.5 17 Z" fill="#A08BD0" />
      <ellipse cx="32" cy="17.5" rx="21" ry="4.6" fill="#8C76BE" />
      <path d="M21.5 13.2 Q32 16.4 43 13.2" fill="none" stroke={GOLD} strokeWidth="2.2" />
      <path d={star(33, 7.5, 2)} fill="#F6DD9A" stroke="none" />
    </g>
  ),
};

/* ------------------------------------------------------------------ */
/* Composants                                                          */
/* ------------------------------------------------------------------ */

interface AvatarProps {
  adventurer: Adventurer;
  className?: string;
  title?: string;
}

export function AdventurerAvatar({ adventurer: a, className, title }: AvatarProps) {
  return (
    <svg viewBox="0 0 64 96" className={className} role="img" aria-label={title ?? `${a.name}`} style={{ '--skin': a.skin } as CSSProperties}>
      <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" style={{ color: a.hairColor }}>
        <g data-layer="hair-back">{HAIR_BACK[a.hair]}</g>
        <g data-layer="body">{BODY[a.classId]}</g>
        <g data-layer="head">{HEAD[a.race]}</g>
        <g data-layer="race-extra">{RACE_EXTRA[a.race]}</g>
        <g data-layer="hair-front">{HAIR_FRONT[a.hair]}</g>
        <g data-layer="race-top">{RACE_TOP[a.race]}</g>
        <g data-layer="headgear">{HEADGEAR[a.classId]}</g>
      </g>
    </svg>
  );
}

const ENEMY_ART: Record<EnemyId, ReactNode> = {
  gobelin: (
    <g>
      <path d="M14 64 Q32 46 50 64 Z" fill="#6B4A32" />
      <path d="M17 30 L2 18 L18 39 Z" fill="#7FA05A" />
      <path d="M47 30 L62 18 L46 39 Z" fill="#7FA05A" />
      <ellipse cx="32" cy="35" rx="16" ry="15" fill="#8DB066" />
      <ellipse cx="25" cy="31" rx="3.6" ry="3" fill="#FFE27A" />
      <ellipse cx="39" cy="31" rx="3.6" ry="3" fill="#FFE27A" />
      <circle cx="25.5" cy="31.5" r="1.2" fill={INK} stroke="none" />
      <circle cx="38.5" cy="31.5" r="1.2" fill={INK} stroke="none" />
      <path d="M31 33 Q36 39 30.5 40.5" fill="none" />
      <path d="M23 43 Q32 50 41 43" fill="#5A2A2A" />
      <path d="M27 45 L28.5 48 L30 45.8 M34 45.8 L35.5 48 L37 45" fill="#FFFBF0" strokeWidth="0.9" />
    </g>
  ),
  ogre: (
    <g>
      <path d="M2 64 Q32 38 62 64 Z" fill="#8A6A4A" />
      <ellipse cx="32" cy="30" rx="18" ry="19" fill="#C9B27A" />
      <path d="M18 24 Q32 17 46 24" fill="none" strokeWidth="3.2" />
      <circle cx="25" cy="28" r="1.8" fill={INK} stroke="none" />
      <circle cx="39" cy="28" r="1.8" fill={INK} stroke="none" />
      <ellipse cx="32" cy="35" rx="4.5" ry="3.2" fill="#B89A62" />
      <path d="M21 42 Q32 48 43 42" fill="none" strokeWidth="1.8" />
      <path d="M25 44 L24 36.5 L28.5 43.5 Z" fill="#FFFBF0" />
      <path d="M39 44 L40 36.5 L35.5 43.5 Z" fill="#FFFBF0" />
    </g>
  ),
  dragon: (
    <g>
      <path d="M2 64 Q32 50 62 64 Z" fill="#7A2E28" />
      <path d="M20 17 L11 1 L27 12 Z" fill="#EDE6D8" />
      <path d="M44 17 L53 1 L37 12 Z" fill="#EDE6D8" />
      <path d="M14 30 C14 13 50 13 50 30 C50 44 44 56 32 58 C20 56 14 44 14 30 Z" fill="#9E3B32" />
      <path d="M26 18 q3 -3 6 0 q3 -3 6 0" fill="none" strokeWidth="1" />
      <ellipse cx="24" cy="29" rx="4.4" ry="3.2" fill="#FFE27A" />
      <ellipse cx="40" cy="29" rx="4.4" ry="3.2" fill="#FFE27A" />
      <path d="M24 26.5 L24 31.5 M40 26.5 L40 31.5" fill="none" strokeWidth="1.6" />
      <circle cx="28" cy="48" r="1.3" fill={INK} stroke="none" />
      <circle cx="36" cy="48" r="1.3" fill={INK} stroke="none" />
      <path d="M22 41 Q32 46 42 41" fill="none" />
      <path d={star(55, 42, 3)} fill="#FFB800" stroke="none" />
      <path d={star(9, 44, 2.2)} fill="#FF1E7A" stroke="none" />
    </g>
  ),
};

export function EnemyPortrait({ id, className, title }: { id: EnemyId; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title ?? id}>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        {ENEMY_ART[id]}
      </g>
    </svg>
  );
}
