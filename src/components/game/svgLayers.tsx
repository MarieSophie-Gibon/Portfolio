/* ==================================================================
 * Chargement des calques SVG du mini-jeu (src/assets/adventurer/**).
 *
 * Les fichiers sont importés en texte brut (natif Vite, sans plugin) puis
 * injectés EN LIGNE : c'est indispensable pour que les couleurs héritent
 * (cheveux = currentColor, peau = var(--skin)) — une balise <img> ne le
 * permettrait pas.
 *
 * Conventions de dessin (voir src/assets/adventurer/README.md) :
 *   #FF00FF (magenta) → couleur des cheveux choisie par le joueur
 *   #00FF00 (vert)    → teint choisi par le joueur
 * ================================================================== */

const RAW = import.meta.glob('/src/assets/adventurer/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

interface PreparedLayer {
  viewBox: string;
  inner: string;
}

const HAIR_MARKER = /#(?:ff00ff|f0f)\b/gi;
const SKIN_MARKER = /#(?:00ff00|0f0)\b/gi;

/** Nettoie un SVG exporté (Figma, Illustrator, Inkscape…) pour l'injecter dans l'avatar. */
function prepare(raw: string, key: string): PreparedLayer | null {
  const open = raw.match(/<svg\b[^>]*>/i);
  const close = raw.lastIndexOf('</svg>');
  if (!open || open.index === undefined || close < 0) return null;

  const viewBox = open[0].match(/viewBox="([^"]+)"/i)?.[1] ?? '0 0 64 96';
  let inner = raw.slice(open.index + open[0].length, close);

  // Pas de script ni de gestionnaire d'événement dans un calque.
  inner = inner.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '');

  // Couleurs repères → couleurs dynamiques.
  inner = inner.replace(HAIR_MARKER, 'currentColor').replace(SKIN_MARKER, 'var(--skin)');

  // Les exports réutilisent souvent les mêmes id (clip0, paint0…) : on les préfixe
  // pour que deux calques empilés ne se marchent pas dessus.
  const prefix = `adv-${key.replace(/[^a-z0-9]+/gi, '-')}-`;
  const ids = [...inner.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    inner = inner
      .replace(new RegExp(`\\sid="${esc}"`, 'g'), ` id="${prefix}${id}"`)
      .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${prefix}${id})`)
      .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${prefix}${id}"`);
  }
  return { viewBox, inner };
}

/** Calques indexés par chemin relatif sans extension : « head/elfe », « hair/front-long »… */
export const LAYERS: Record<string, PreparedLayer> = Object.fromEntries(
  Object.entries(RAW).flatMap(([path, raw]) => {
    const key = path.replace(/^.*\/assets\/adventurer\//, '').replace(/\.svg$/i, '');
    const layer = prepare(raw, key);
    return layer ? [[key, layer]] : [];
  }),
);

export const hasLayer = (key: string) => key in LAYERS;

/**
 * Un calque, étiré sur le cadre du gabarit (64 × 96 par défaut).
 * Un export à une autre échelle (ex. 640 × 960) fonctionne aussi tant que
 * le ratio est respecté, grâce au viewBox d'origine conservé.
 */
export function Layer({ name, width = 64, height = 96 }: { name: string; width?: number; height?: number }) {
  const layer = LAYERS[name];
  if (!layer) return null;
  return (
    <svg
      x="0"
      y="0"
      width={width}
      height={height}
      viewBox={layer.viewBox}
      overflow="visible"
      data-layer={name}
      dangerouslySetInnerHTML={{ __html: layer.inner }}
    />
  );
}
