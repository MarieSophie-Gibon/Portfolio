import type { CSSProperties, ReactNode } from 'react';
import type { Adventurer, ClassId, EnemyId, HairId, RaceId } from './adventurerData';

/* ==================================================================
 * Avatar « croquis à l'encre » en calques SVG.
 *
 * GABARIT (à respecter pour les futurs assets) :
 *   viewBox 0 0 64 96 — tête centrée en (32, 30), corps de y≈42 à y≈92.
 *   Chaque calque occupe le cadre complet : on empile, rien à positionner.
 *
 * Ordre des calques :
 *   cheveux (arrière) → corps (classe) → tête (race) → extra race (barbe…)
 *   → cheveux (avant) → couvre-chef de classe.
 *
 * Couleurs : la peau passe par `--skin`, les cheveux par `currentColor`
 * (donc `color: …` sur le calque). Les placeholders ci-dessous pourront
 * être remplacés un à un par des SVG dessinés à la main.
 * ================================================================== */

const INK = '#2A1F1A';
const SKIN = 'var(--skin)';
const HAIR = 'currentColor';

const GOLD = '#E9C877';
const STEEL = '#C5CBD3';

/** Petite étoile à 4 branches (décor de robe, étincelles). */
const star = (x: number, y: number, r = 2.2) =>
  `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;

/* ------------------------------------------------------------------ */
/* Cheveux                                                             */
/* ------------------------------------------------------------------ */

const FRINGE = 'M19.5 30 C17 14 47 14 44.5 30 C43 24 39 21 35 22 C32 19 26 21 24 24 C22 25 20.5 27 19.5 30 Z';

const HAIR_BACK: Record<HairId, ReactNode> = {
  court: null,
  long: <path d="M18 26 C14 40 15 54 20 56 C26 58 38 58 44 56 C49 54 50 40 46 26 Z" fill={HAIR} />,
  chignon: <circle cx="32" cy="14" r="6.5" fill={HAIR} />,
  crete: null,
  aucun: null,
};

const HAIR_FRONT: Record<HairId, ReactNode> = {
  court: <path d={FRINGE} fill={HAIR} />,
  long: <path d={FRINGE} fill={HAIR} />,
  chignon: <path d="M20 29 C18 14 46 14 44 29 C42 22 38 20 32 20 C26 20 22 22 20 29 Z" fill={HAIR} />,
  crete: <path d="M28 19 C26 11 30 4 32 3 C34 4 38 11 36 19 C34 17 30 17 28 19 Z" fill={HAIR} />,
  aucun: null,
};

/* ------------------------------------------------------------------ */
/* Têtes (race)                                                        */
/* ------------------------------------------------------------------ */

function Face({ cy = 31, mouth = true }: { cy?: number; mouth?: boolean }) {
  return (
    <g>
      <ellipse cx="27" cy={cy} rx="1.3" ry="1.7" fill={INK} stroke="none" />
      <ellipse cx="37" cy={cy} rx="1.3" ry="1.7" fill={INK} stroke="none" />
      <circle cx="23.5" cy={cy + 4} r="2" fill="#FF1E7A" opacity="0.22" stroke="none" />
      <circle cx="40.5" cy={cy + 4} r="2" fill="#FF1E7A" opacity="0.22" stroke="none" />
      {mouth && <path d={`M29.5 ${cy + 5} Q32 ${cy + 7.5} 34.5 ${cy + 5}`} fill="none" />}
    </g>
  );
}

const HEAD: Record<RaceId, ReactNode> = {
  humain: (
    <g fill={SKIN}>
      <circle cx="20" cy="31" r="3" />
      <circle cx="44" cy="31" r="3" />
      <ellipse cx="32" cy="30" rx="12" ry="13" />
      <Face />
    </g>
  ),
  elfe: (
    <g fill={SKIN}>
      <path d="M22 28 L10 19 L21 36 Z" />
      <path d="M42 28 L54 19 L43 36 Z" />
      <ellipse cx="32" cy="30" rx="11" ry="13" />
      <Face />
    </g>
  ),
  nain: (
    <g fill={SKIN}>
      <circle cx="19" cy="31" r="3" />
      <circle cx="45" cy="31" r="3" />
      <ellipse cx="32" cy="30.5" rx="13" ry="12.5" />
      <Face mouth={false} />
      <ellipse cx="32" cy="34" rx="2.6" ry="2" />
    </g>
  ),
  orc: (
    <g fill={SKIN}>
      <path d="M21 29 L13 25 L20 35 Z" />
      <path d="M43 29 L51 25 L44 35 Z" />
      <ellipse cx="32" cy="30" rx="13" ry="13" />
      <Face />
      <path d="M27.5 37.5 L27 33 L29.5 36.8 Z" fill="#FFFBF0" strokeWidth="0.9" />
      <path d="M36.5 37.5 L37 33 L34.5 36.8 Z" fill="#FFFBF0" strokeWidth="0.9" />
    </g>
  ),
  halfelin: (
    <g fill={SKIN}>
      <circle cx="19.5" cy="31" r="4" />
      <circle cx="44.5" cy="31" r="4" />
      <circle cx="32" cy="31" r="12" />
      <Face cy={32} />
      <g fill="#A9714B" stroke="none" opacity="0.55">
        <circle cx="25" cy="34" r="0.6" />
        <circle cx="26.6" cy="35.2" r="0.6" />
        <circle cx="39" cy="34" r="0.6" />
        <circle cx="37.4" cy="35.2" r="0.6" />
      </g>
    </g>
  ),
};

/** Calques propres à une race, posés au-dessus du visage (barbe du nain). */
const RACE_EXTRA: Partial<Record<RaceId, ReactNode>> = {
  nain: (
    <g fill={HAIR}>
      <path d="M19.5 31 C19 44 25 53 32 55 C39 53 45 44 44.5 31 C41 37 37 37.5 32 37.5 C27 37.5 23 37 19.5 31 Z" />
      <path d="M25.5 37.5 C28 34.5 36 34.5 38.5 37.5 C35 36.6 29 36.6 25.5 37.5 Z" />
    </g>
  ),
};

/* ------------------------------------------------------------------ */
/* Corps (classe)                                                      */
/* ------------------------------------------------------------------ */

const Neck = () => <rect x="29" y="40" width="6" height="6" fill={SKIN} />;
const Hand = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="3.2" fill={SKIN} />;
const ROBE = 'M20 45 Q32 40 44 45 L50 89 Q32 92 14 89 Z';

const BODY: Record<ClassId, ReactNode> = {
  guerrier: (
    <g>
      <Neck />
      <rect x="23" y="68" width="7" height="18" fill="#6B4A32" />
      <rect x="34" y="68" width="7" height="18" fill="#6B4A32" />
      <path d="M22 84 h9 v6 h-11 q0 -3 2 -6 z" fill="#3A2414" />
      <path d="M33 84 h9 q2 3 2 6 h-11 z" fill="#3A2414" />
      <path d="M19 45 Q32 40 45 45 L44 70 L20 70 Z" fill={STEEL} />
      <path d="M32 46 L32 62" fill="none" />
      <rect x="19.5" y="63" width="25" height="4" fill="#6B4A32" />
      <rect x="30" y="62.5" width="4" height="5" fill={GOLD} />
      <rect x="44" y="46" width="6" height="16" rx="3" fill={STEEL} />
      <path d="M46 63 L54 36 L56.5 37 L49 64 Z" fill="#EEF1F5" />
      <path d="M43.5 60.5 L52.5 63.5" stroke="#B8893A" strokeWidth="3" />
      <Hand x={47.5} y={64} />
      <rect x="14" y="46" width="6" height="16" rx="3" fill={STEEL} />
      <circle cx="15" cy="62" r="9" fill="#9E3B32" />
      <path d="M15 54 L15 70 M7 62 L23 62" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <circle cx="15" cy="62" r="2.5" fill={GOLD} />
      <ellipse cx="19" cy="47" rx="6" ry="4.5" fill={STEEL} />
      <ellipse cx="45" cy="47" rx="6" ry="4.5" fill={STEEL} />
    </g>
  ),
  pretre: (
    <g>
      <Neck />
      <ellipse cx="26" cy="90" rx="4" ry="2" fill="#6B4A32" />
      <ellipse cx="38" cy="90" rx="4" ry="2" fill="#6B4A32" />
      <path d={ROBE} fill="#F3E9D2" />
      <path d="M27 44 L25 89 L29 89 L30 44 Z" fill="#C99A2E" />
      <path d="M37 44 L39 89 L35 89 L34 44 Z" fill="#C99A2E" />
      <path d="M17 66 Q32 70 47 66" fill="none" strokeWidth="2" />
      <path d="M32 48.5 L32 61.5 M25.5 55 L38.5 55 M27.4 50.4 L36.6 59.6 M36.6 50.4 L27.4 59.6" fill="none" stroke={GOLD} strokeWidth="1.3" />
      <circle cx="32" cy="55" r="3.6" fill={GOLD} />
      <path d="M20 46 L12 62 L19 64 L24 52 Z" fill="#F3E9D2" />
      <path d="M44 46 L52 62 L45 64 L40 52 Z" fill="#F3E9D2" />
      <path d="M49 67 L49 44" stroke="#6B4A32" strokeWidth="2.5" />
      <circle cx="49" cy="41.5" r="4.5" fill="#B9C0C9" />
      <path d="M49 36 L49 47 M43.5 41.5 L54.5 41.5" fill="none" strokeWidth="1" />
      <Hand x={15} y={64} />
      <Hand x={49} y={64} />
    </g>
  ),
  magicien: (
    <g>
      <Neck />
      <path d="M21 88 Q24 86 30 88 L31 91 L19 91 Z" fill="#5B3F8C" />
      <path d="M43 88 Q40 86 34 88 L33 91 L45 91 Z" fill="#5B3F8C" />
      <path d={ROBE} fill="#9B86C9" />
      <path d="M15 85 Q32 88 49 85 L50 89 Q32 92 14 89 Z" fill={GOLD} />
      <g fill="#F3DA94" stroke="none">
        <path d={star(25, 57)} />
        <path d={star(39.5, 74)} />
        <path d={star(28, 80, 1.8)} />
        <path d={star(40, 52, 1.8)} />
      </g>
      <path d="M18 66 Q32 70 46 66" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <path d="M20 46 L12 62 L19 64 L24 52 Z" fill="#8670B8" />
      <path d="M44 46 L52 62 L45 64 L40 52 Z" fill="#8670B8" />
      <path d="M51 90 L51 30" stroke="#7A4528" strokeWidth="2.6" />
      <circle cx="51" cy="27" r="3.8" fill="#6FD6E8" />
      <path d={star(57, 21, 2.4)} fill="#00E5FF" stroke="none" />
      <Hand x={15} y={64} />
      <Hand x={50.5} y={63} />
    </g>
  ),
  voleur: (
    <g>
      <path d="M19 46 L11 88 Q32 92 53 88 L45 46 Z" fill="#3E4A3A" />
      <Neck />
      <rect x="23" y="70" width="7" height="16" fill="#3A3B45" />
      <rect x="34" y="70" width="7" height="16" fill="#3A3B45" />
      <path d="M22 84 h9 v6 h-11 q0 -3 2 -6 z" fill="#5C3A24" />
      <path d="M33 84 h9 q2 3 2 6 h-11 z" fill="#5C3A24" />
      <path d="M20 45 Q32 41 44 45 L45 72 L19 72 Z" fill="#5E6B45" />
      <path d="M28 46 L32 53 L36 46" fill="none" />
      <rect x="19" y="64" width="26" height="4" fill="#3A2414" />
      <rect x="37.5" y="66" width="5" height="5" rx="1" fill="#8A5A36" />
      <path d="M22 44 Q32 50 42 44 Q40 40 32 40 Q24 40 22 44 Z" fill="#3E4A3A" />
      <rect x="14" y="46" width="6" height="15" rx="3" fill="#5E6B45" />
      <rect x="44" y="46" width="6" height="15" rx="3" fill="#5E6B45" />
      <path d="M15.5 64 L8.5 75 L10.5 76 L18 65.5 Z" fill="#EEF1F5" />
      <path d="M48.5 64 L55.5 75 L53.5 76 L46 65.5 Z" fill="#EEF1F5" />
      <Hand x={17} y={63} />
      <Hand x={47} y={63} />
    </g>
  ),
};

/** Couvre-chef de classe (posé par-dessus les cheveux). */
const HEADGEAR: Partial<Record<ClassId, ReactNode>> = {
  magicien: (
    <g>
      <path d="M20 19 C25 12 28 2 39 0.5 C34 5 36 12 44 19 Z" fill="#9B86C9" />
      <ellipse cx="32" cy="19.5" rx="16" ry="3.6" fill="#8670B8" />
      <path d="M24.5 15.5 Q32 18 40 15.5" fill="none" stroke={GOLD} strokeWidth="2" />
      <path d={star(33, 9, 2)} fill="#F3DA94" stroke="none" />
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
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" style={{ color: a.hairColor }}>
        <g data-layer="hair-back">{HAIR_BACK[a.hair]}</g>
        <g data-layer="body">{BODY[a.classId]}</g>
        <g data-layer="head">{HEAD[a.race]}</g>
        <g data-layer="race-extra">{RACE_EXTRA[a.race]}</g>
        <g data-layer="hair-front">{HAIR_FRONT[a.hair]}</g>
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
