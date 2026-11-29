import type { CSSProperties } from 'react';
import { adventurerTitle, appearance, type Adventurer, type EnemyId } from './adventurerData';
import { Layer, hasLayer } from './svgLayers';

/* ==================================================================
 * Avatar chibi = empilement de calques SVG (fichiers dans
 * src/assets/adventurer/, conventions dans son README).
 *
 * Ordre des calques (du fond vers l'avant) :
 *   hair/back-<coiffure> → body/<classe> → head/<race>
 *   → race-extra/<race> (barbe…) → hair/front-<coiffure>
 *   → race-top/<race> (cornes…) → headgear/<classe> (chapeau…)
 *
 * Un calque absent est simplement ignoré : pas besoin de fichier vide.
 * ================================================================== */

export function adventurerLayers(a: Adventurer): string[] {
  const look = appearance(a);
  return [
    `hair/back-${look.hair}`,
    `body/${a.classId}`,
    `head/${a.race}`,
    ...(look.showExtra ? [`race-extra/${a.race}`] : []),
    `hair/front-${look.hair}`,
    `race-top/${a.race}`,
    `headgear/${a.classId}`,
  ];
}

if (import.meta.env.DEV) {
  // Rappel en dev si une tête ou un corps indispensable manque.
  queueMicrotask(async () => {
    const { RACES, CLASSES } = await import('./adventurerData');
    const missing = [...RACES.map((r) => `head/${r.id}`), ...CLASSES.map((c) => `body/${c.id}`)].filter((k) => !hasLayer(k));
    if (missing.length) console.warn('[Taverne] Calques SVG manquants :', missing.join(', '));
  });
}

interface AvatarProps {
  adventurer: Adventurer;
  className?: string;
  title?: string;
}

export function AdventurerAvatar({ adventurer: a, className, title }: AvatarProps) {
  const look = appearance(a);
  return (
    <svg
      viewBox="0 0 64 96"
      className={className}
      role="img"
      aria-label={title ?? adventurerTitle(a)}
      style={{ '--skin': look.skin, color: look.hairColor } as CSSProperties}
    >
      {adventurerLayers(a).map((name) => (
        <Layer key={name} name={name} />
      ))}
    </svg>
  );
}

export function EnemyPortrait({ id, className, title }: { id: EnemyId; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={title ?? id}>
      <Layer name={`enemies/${id}`} width={64} height={64} />
    </svg>
  );
}
