import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Crown, HandHeart, Heart, RotateCcw, Skull, Sparkles, Sword, Swords, VenetianMask, X } from 'lucide-react';
import { Die, SHAKE_EVENT } from '@/components/sketchbook/D20Roller';
import { AdventurerAvatar, EnemyPortrait } from './AdventurerAvatar';
import {
  ACTIONS,
  BEATS,
  CLASSES,
  DEFAULT_ADVENTURER,
  ENEMIES,
  RACES,
  SEXES,
  adventurerTitle,
  classById,
  sanitizeAdventurer,
  type Action,
  type Adventurer,
} from './adventurerData';
import { d20, pickWeighted, resolveRound, type RoundResult } from './combat';

/* ==================================================================
 * Mini-jeu « La Taverne du d20 ».
 * Au repos : une figurine de l'aventurier posée sur le bureau, à côté du dé.
 * Au clic : un grimoire s'ouvre — page gauche = création du perso,
 * page droite = duels « Jan-Ken-D20 » (gobelin → brigand → kobold → assassin → ogre).
 * ================================================================== */

const STORAGE_KEY = 'sketchbook:adventurer';
const ROLL_MS = 900;
const LEATHER = '#5C2230';
const PAGE = '#F7F0DF';

const ACTION_ICON: Record<Action, typeof Sword> = { attaque: Sword, magie: Sparkles, ruse: VenetianMask };

/* ------------------------------------------------------------------ */
/* Aventurier sauvegardé (préférence locale du visiteur)               */
/* ------------------------------------------------------------------ */

function loadAdventurer(): Adventurer {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return sanitizeAdventurer(JSON.parse(raw));
  } catch {
    /* stockage indisponible : on garde le perso par défaut */
  }
  return DEFAULT_ADVENTURER;
}

function useAdventurer() {
  const [adventurer, setAdventurer] = useState<Adventurer>(loadAdventurer);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(adventurer));
    } catch {
      /* ignoré */
    }
  }, [adventurer]);
  const update = useCallback((patch: Partial<Adventurer>) => setAdventurer((a) => ({ ...a, ...patch })), []);
  return [adventurer, update] as const;
}

/* ------------------------------------------------------------------ */
/* Petits éléments d'interface                                         */
/* ------------------------------------------------------------------ */

function Hearts({ hp, max, tone }: { hp: number; max: number; tone: 'player' | 'enemy' }) {
  return (
    <div className="flex justify-center gap-0.5" aria-label={`${hp} PV sur ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Heart
          key={i}
          className={`h-4 w-4 transition-all ${i < hp ? (tone === 'player' ? 'fill-[#FF1E7A] text-[#9E1E4E]' : 'fill-[#9E3B32] text-[#5A1F1A]') : 'scale-90 fill-transparent text-ink/30'}`}
        />
      ))}
    </div>
  );
}

const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

/* ------------------------------------------------------------------ */
/* Page gauche : création du personnage en 3 étapes                   */
/* ------------------------------------------------------------------ */

type Step = 0 | 1 | 2;
const STEPS = ['Sexe', 'Race', 'Classe'] as const;

/** Carte de choix avec l'aperçu de l'avatar si on la sélectionne. */
function ChoiceCard({ preview, label, sub, active, disabled, onClick }: { preview: Adventurer; label: string; sub?: string; active: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`group flex flex-col items-center gap-1 rounded-lg border-[1.5px] px-1.5 pb-1.5 pt-2 transition-transform disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? '-rotate-1 border-ink bg-white/70 shadow-[3px_3px_0_#C0703A]' : 'border-ink/35 bg-white/35 hover:-translate-y-0.5 hover:border-ink'
      }`}
    >
      <AdventurerAvatar adventurer={preview} className="h-auto w-[52px] transition-transform group-hover:scale-105 sm:w-[60px]" />
      <span className="t-fantasy text-[13px] leading-tight text-ink">{label}</span>
      {sub && <span className="t-pixel text-[8px] leading-tight text-ink-soft">{sub}</span>}
    </button>
  );
}

function CharacterCreator({ adventurer: a, update, locked }: { adventurer: Adventurer; update: (p: Partial<Adventurer>) => void; locked: boolean }) {
  const [step, setStep] = useState<Step>(0);
  const cls = classById(a.classId);
  const choose = (patch: Partial<Adventurer>) => {
    update(patch);
    setStep((s) => (s < 2 ? ((s + 1) as Step) : s));
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <header>
        <p className="t-pixel text-[10px] text-[#C0703A]">Fiche d'aventurier</p>
        <h2 className="t-fantasy text-[24px] leading-tight text-ink">La Taverne du d20</h2>
      </header>

      {/* Étapes */}
      <nav aria-label="Étapes de création" className="flex items-center gap-1.5">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1.5">
            {i > 0 && <span className="h-px w-4 bg-ink/40" />}
            <button
              type="button"
              onClick={() => setStep(i as Step)}
              aria-current={step === i ? 'step' : undefined}
              className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-semibold transition-colors ${step === i ? 'bg-ink text-page' : 'text-ink-soft hover:text-ink'}`}
            >
              <span className={`t-pixel flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${step === i ? 'bg-page text-ink' : 'border border-ink/50'}`}>{i + 1}</span>
              {label}
            </button>
          </div>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1 gap-4 max-sm:flex-col">
        {/* Aperçu + fiche */}
        <div className="flex shrink-0 flex-col items-center gap-1 sm:w-[36%]">
          <AdventurerAvatar adventurer={a} className="w-full max-w-[150px] drop-shadow-[2px_3px_0_rgba(42,31,26,0.15)] max-sm:max-w-[110px]" />
          <p className="t-hand text-center text-[21px] leading-none text-ink">{adventurerTitle(a)}</p>
          <div className="mt-1 w-full rounded-md border-[1.5px] border-ink/70 bg-white/40 px-2.5 py-1.5 text-[12px] text-ink">
            <p className="t-pixel flex flex-wrap justify-center gap-x-3 text-[10px]">
              <span>ATQ {signed(cls.stats.attaque)}</span>
              <span>MAG {signed(cls.stats.magie)}</span>
              <span>RUS {signed(cls.stats.ruse)}</span>
              <span>PV {cls.hp}</span>
            </p>
            <p className="mt-0.5 text-center text-ink-soft">{cls.perk}</p>
          </div>
        </div>

        {/* Choix de l'étape en cours */}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="t-pixel text-[10px] text-ink-soft">
            Étape {step + 1} / 3 — {['Qui êtes-vous ?', 'De quel peuple venez-vous ?', 'Quelle est votre vocation ?'][step]}
          </p>
          {locked && <p className="text-[12px] italic text-[#9E3B32]">Personnage verrouillé pendant le combat.</p>}

          {step === 0 && (
            <div className="grid grid-cols-2 gap-2">
              {SEXES.map((x) => (
                <ChoiceCard key={x.id} preview={{ ...a, sex: x.id }} label={x.label} active={a.sex === x.id} disabled={locked} onClick={() => choose({ sex: x.id })} />
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="grid grid-cols-3 gap-2">
              {RACES.map((r) => (
                <ChoiceCard key={r.id} preview={{ ...a, race: r.id }} label={r.label[a.sex]} active={a.race === r.id} disabled={locked} onClick={() => choose({ race: r.id })} />
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="grid grid-cols-2 gap-2">
              {CLASSES.map((c) => (
                <ChoiceCard
                  key={c.id}
                  preview={{ ...a, classId: c.id }}
                  label={c.label[a.sex]}
                  sub={`ATQ ${signed(c.stats.attaque)} · MAG ${signed(c.stats.magie)} · RUS ${signed(c.stats.ruse)}`}
                  active={a.classId === c.id}
                  disabled={locked}
                  onClick={() => choose({ classId: c.id })}
                />
              ))}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between pt-1 text-[12px] font-semibold">
            <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1) as Step)} disabled={step === 0} className="text-ink-soft hover:text-ink disabled:invisible">
              ← Précédent
            </button>
            {step < 2 ? (
              <button type="button" onClick={() => setStep((s) => Math.min(2, s + 1) as Step)} className="text-ink-soft hover:text-ink">
                Suivant →
              </button>
            ) : (
              <span className="t-hand text-[17px] font-normal text-[#4E6B34]">{a.sex === 'femme' ? 'Prête' : 'Prêt'} pour le donjon !</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page droite : le duel                                               */
/* ------------------------------------------------------------------ */

type Phase = 'intro' | 'choose' | 'rolling' | 'fight-won' | 'victory' | 'defeat';

interface Battle {
  phase: Phase;
  enemyIndex: number;
  playerHp: number;
  enemyHp: number;
  healUsed: boolean;
  luckUsed: boolean;
  playerAction: Action | null;
  enemyAction: Action | null;
  round: RoundResult | null;
  message: string;
  hit: 'player' | 'enemy' | null;
}

const freshFight = (enemyIndex: number, playerHp: number): Battle => ({
  phase: 'choose',
  enemyIndex,
  playerHp,
  enemyHp: ENEMIES[enemyIndex].hp,
  healUsed: false,
  luckUsed: false,
  playerAction: null,
  enemyAction: null,
  round: null,
  message: ENEMIES[enemyIndex].tell,
  hit: null,
});

const INTRO: Battle = { ...freshFight(0, 3), phase: 'intro' };

function Rules() {
  return (
    <div className="space-y-3 text-[13px] text-ink">
      <p>
        {ENEMIES.length} duels vous attendent :{' '}
        {ENEMIES.map((e, i) => (
          <span key={e.id}>
            {i > 0 && (i === ENEMIES.length - 1 ? '… puis ' : ', ')}
            <b>{e.short}</b>
          </span>
        ))}
        . À chaque échange, choisissez une action — l'ennemi en choisit une en secret. Observez-le : chacun a ses habitudes.
      </p>
      <ul className="space-y-1">
        {ACTIONS.map((act) => {
          const Icon = ACTION_ICON[act.id];
          return (
            <li key={act.id} className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0 text-[#C0703A]" />
              <b>{act.label}</b> <span className="text-ink-soft">{act.hint}</span>
            </li>
          );
        })}
      </ul>
      <p>
        L'action gagnante au triangle reçoit <b>+5</b>. Puis chacun lance <b>d20 + bonus de classe</b> : le plus haut total inflige 1 dégât. Un <b>20 naturel</b> est critique (2 dégâts), un <b>1 naturel</b> rate toujours.
      </p>
    </div>
  );
}

function RollLine({ label, r }: { label: string; r: RoundResult['player'] }) {
  return (
    <span>
      {label} : {r.roll} {signed(r.bonus)}
      {r.advantage > 0 && <span className="text-[#C0703A]"> +{r.advantage}</span>} = <b>{r.total}</b>
    </span>
  );
}

function Duel({ adventurer, onLockChange }: { adventurer: Adventurer; onLockChange: (locked: boolean) => void }) {
  const cls = classById(adventurer.classId);
  const [b, setB] = useState<Battle>(INTRO);
  const [faces, setFaces] = useState<{ p: number | null; e: number | null }>({ p: null, e: null });
  const timers = useRef<number[]>([]);
  const enemy = ENEMIES[b.enemyIndex];

  // Pas de changement de classe en plein duel (stats et PV en dépendent).
  const inFight = b.phase !== 'intro' && b.phase !== 'victory' && b.phase !== 'defeat';
  useEffect(() => onLockChange(inFight), [inFight, onLockChange]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const rootRef = useRef<HTMLDivElement>(null);
  const start = () => {
    setFaces({ p: null, e: null });
    setB(freshFight(0, cls.hp));
    // Sur mobile, le duel est sous la fiche : on le ramène à l'écran.
    window.requestAnimationFrame(() => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const play = (action: Action) => {
    if (b.phase !== 'choose') return;
    const enemyAction = pickWeighted(enemy.weights);
    let pRoll = d20();
    let luckNote = '';
    let luckUsed = b.luckUsed;
    if (pRoll === 1 && cls.id === 'voleur' && !luckUsed) {
      luckUsed = true;
      pRoll = d20();
      luckNote = 'Chanceux : votre 1 est relancé ! ';
    }
    const eRoll = d20();
    const round = resolveRound({ action, stats: cls.stats, roll: pRoll }, { action: enemyAction, stats: enemy.stats, roll: eRoll });

    setB((s) => ({ ...s, phase: 'rolling', playerAction: action, enemyAction, round: null, hit: null, luckUsed }));
    const flicker = window.setInterval(() => setFaces({ p: d20(), e: d20() }), 70);
    timers.current = [
      flicker,
      window.setTimeout(() => {
        window.clearInterval(flicker);
        setFaces({ p: pRoll, e: eRoll });
        if (round.winner === 'enemy' && round.player.roll === 1) window.dispatchEvent(new CustomEvent(SHAKE_EVENT));

        setB((s) => {
          let { playerHp, enemyHp } = s;
          let message: string;
          let hit: Battle['hit'] = null;
          if (round.winner === 'player') {
            const dmg = round.critical ? (cls.id === 'magicien' && action === 'magie' ? 3 : 2) : 1;
            enemyHp = Math.max(0, enemyHp - dmg);
            hit = 'enemy';
            message = `${round.critical ? 'Coup critique ! ' : ''}${round.fumble ? `${enemy.name} trébuche ! ` : ''}${enemyHp <= 0 ? `${enemy.name} est vaincu !` : `${enemy.name} perd ${dmg} PV.`}`;
          } else if (round.winner === 'enemy') {
            const dmg = round.critical ? 2 : 1;
            playerHp = Math.max(0, playerHp - dmg);
            hit = 'player';
            message = `${round.fumble ? 'Échec critique… ' : ''}${round.critical ? 'Critique ennemi ! ' : ''}Vous perdez ${dmg} PV.`;
          } else {
            message = 'Parade ! Les deux coups s’annulent.';
          }
          const last = s.enemyIndex === ENEMIES.length - 1;
          const phase: Phase = playerHp <= 0 ? 'defeat' : enemyHp <= 0 ? (last ? 'victory' : 'fight-won') : 'choose';
          return { ...s, playerHp, enemyHp, round, hit, phase, message: luckNote + message };
        });
      }, ROLL_MS),
    ];
  };

  const pray = () => {
    if (b.phase !== 'choose' || b.healUsed || b.playerHp >= cls.hp) return;
    setB((s) => ({ ...s, healUsed: true, playerHp: Math.min(cls.hp, s.playerHp + 1), message: 'Une lumière dorée vous enveloppe : +1 PV.', hit: null }));
  };

  const nextEnemy = () => {
    setFaces({ p: null, e: null });
    setB((s) => ({ ...freshFight(s.enemyIndex + 1, cls.hp), message: `Vous reprenez votre souffle… ${ENEMIES[s.enemyIndex + 1].tell}` }));
  };

  if (b.phase === 'intro') {
    return (
      <div ref={rootRef} className="flex h-full flex-col gap-3">
        <header>
          <p className="t-pixel text-[10px] text-[#C0703A]">Mini-jeu</p>
          <h2 className="t-fantasy text-[24px] leading-tight text-ink">Jan-Ken-D20</h2>
        </header>
        <Rules />
        <button
          type="button"
          onClick={start}
          className="t-fantasy mt-auto flex items-center justify-center gap-2 self-center rounded-md bg-[#9E3B32] px-5 py-2 text-[15px] text-[#F7E7C6] shadow-[3px_3px_0_#2A1F1A] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <Swords className="h-4 w-4" /> Entrer dans le donjon
        </button>
      </div>
    );
  }

  const busy = b.phase === 'rolling';
  const over = b.phase === 'victory' || b.phase === 'defeat';
  const r = b.round;

  return (
    <div ref={rootRef} className="flex h-full flex-col gap-3">
      <header className="flex items-baseline justify-between gap-2">
        <h2 className="t-fantasy text-[20px] leading-tight text-ink">{enemy.name}</h2>
        <p className="t-pixel shrink-0 text-[10px] text-ink-soft">
          Duel {b.enemyIndex + 1}/{ENEMIES.length}
        </p>
      </header>

      {/* Les deux combattants */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <figure className="flex flex-col items-center gap-1">
          <div className={`w-[80px] sm:w-[104px] ${b.hit === 'player' ? 'animate-[book-shake_500ms_ease-out]' : ''}`}>
            <AdventurerAvatar adventurer={adventurer} className="w-full" />
          </div>
          <Hearts hp={b.playerHp} max={cls.hp} tone="player" />
          <figcaption className="t-hand max-w-full truncate text-[17px] leading-none text-ink">{adventurerTitle(adventurer)}</figcaption>
        </figure>
        <div className="flex flex-col items-center gap-1 pb-6">
          <div className="flex items-center gap-1.5">
            <div className="w-[44px] sm:w-[56px]">
              <Die value={faces.p} rolling={busy} />
            </div>
            <span className="t-fantasy text-[13px] text-ink-soft">vs</span>
            <div className="w-[44px] sm:w-[56px]">
              <Die value={faces.e} rolling={busy} />
            </div>
          </div>
          {b.playerAction && b.enemyAction && !busy && (
            <p className="t-pixel text-center text-[9px] text-ink-soft">
              {ACTIONS.find((x) => x.id === b.playerAction)?.label} / {ACTIONS.find((x) => x.id === b.enemyAction)?.label}
            </p>
          )}
        </div>
        <figure className="flex flex-col items-center gap-1">
          <div className={`w-[88px] sm:w-[116px] ${b.hit === 'enemy' ? 'animate-[book-shake_500ms_ease-out]' : ''} ${b.enemyHp <= 0 ? 'opacity-40 grayscale' : ''}`}>
            <EnemyPortrait id={enemy.id} title={enemy.name} className="w-full" />
          </div>
          <Hearts hp={b.enemyHp} max={enemy.hp} tone="enemy" />
          <figcaption className="t-pixel whitespace-nowrap text-[9px] text-ink-soft">
            ATQ {signed(enemy.stats.attaque)} · MAG {signed(enemy.stats.magie)} · RUS {signed(enemy.stats.ruse)}
          </figcaption>
        </figure>
      </div>

      {/* Journal de l'échange */}
      <div role="status" aria-live="polite" className="min-h-[58px] rounded-md border-[1.5px] border-dashed border-ink/50 bg-white/40 px-3 py-2 text-[13px] text-ink">
        {busy ? (
          <p className="t-hand text-[18px]">Les dés roulent…</p>
        ) : (
          <>
            <p className="font-semibold">{b.message}</p>
            {r && (
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12px] text-ink-soft">
                <RollLine label="Vous" r={r.player} />
                <RollLine label="Ennemi" r={r.enemy} />
              </p>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      {!over && b.phase !== 'fight-won' && (
        <div className="mt-auto space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {ACTIONS.map((act) => {
              const Icon = ACTION_ICON[act.id];
              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={busy}
                  onClick={() => play(act.id)}
                  title={`${act.label} : ${act.hint}`}
                  className="flex flex-col items-center gap-0.5 rounded-md border-[1.5px] border-ink bg-[#F3E9D2] px-1 py-2 text-ink shadow-[2px_2px_0_#2A1F1A] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                >
                  <Icon className="h-5 w-5" />
                  <span className="t-fantasy text-[13px]">{act.label}</span>
                  <span className="t-pixel text-[9px] text-ink-soft">
                    {signed(cls.stats[act.id])} · bat {ACTIONS.find((x) => x.id === BEATS[act.id])?.label}
                  </span>
                </button>
              );
            })}
          </div>
          {cls.id === 'pretre' && (
            <button
              type="button"
              onClick={pray}
              disabled={busy || b.healUsed || b.playerHp >= cls.hp}
              className="flex w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-dashed border-[#C99A2E] py-1.5 text-[12px] font-semibold text-[#7A5A12] transition-colors hover:bg-[#E9C877]/30 disabled:opacity-40"
            >
              <HandHeart className="h-4 w-4" /> {b.healUsed ? 'Prière utilisée' : 'Prière (+1 PV)'}
            </button>
          )}
        </div>
      )}

      {b.phase === 'fight-won' && (
        <button
          type="button"
          onClick={nextEnemy}
          className="t-fantasy mt-auto flex items-center justify-center gap-2 self-center rounded-md bg-[#4E6B34] px-5 py-2 text-[15px] text-[#F7E7C6] shadow-[3px_3px_0_#2A1F1A] transition-transform hover:-translate-y-0.5"
        >
          <Swords className="h-4 w-4" /> Affronter : {ENEMIES[b.enemyIndex + 1].name}
        </button>
      )}

      {over && (
        <div className="mt-auto flex flex-col items-center gap-2 text-center animate-[pop-in_450ms_cubic-bezier(0.2,1.6,0.4,1)]">
          {b.phase === 'victory' ? (
            <>
              <Crown className="h-8 w-8 fill-[#E9C877] text-[#7A5A12]" />
              <p className="t-fantasy text-[18px] text-ink">Tous vos adversaires sont vaincus !</p>
              <p className="t-hand text-[19px] text-ink-soft">On chantera longtemps les exploits {adventurer.sex === 'femme' ? 'de la' : 'du'} {adventurerTitle(adventurer).toLowerCase()}.</p>
            </>
          ) : (
            <>
              <Skull className="h-8 w-8 text-ink" />
              <p className="t-fantasy text-[18px] text-ink">Vous tombez au combat…</p>
              <p className="t-hand text-[19px] text-ink-soft">La taverne vous offre une potion. Une revanche ?</p>
            </>
          )}
          <button
            type="button"
            onClick={start}
            className="mt-1 flex items-center gap-2 rounded-md border-[1.5px] border-ink bg-[#F3E9D2] px-4 py-1.5 text-[13px] font-semibold text-ink shadow-[2px_2px_0_#2A1F1A] hover:-translate-y-0.5"
          >
            <RotateCcw className="h-4 w-4" /> Rejouer
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Grimoire (modale) + figurine sur le bureau                          */
/* ------------------------------------------------------------------ */

function Page({ side, children }: { side: 'left' | 'right'; children: ReactNode }) {
  return (
    <div
      className={`relative min-h-0 flex-1 overflow-y-auto px-[5%] pb-[4%] pt-[5%] max-sm:flex-none max-sm:overflow-visible ${side === 'left' ? 'rounded-l-md max-sm:rounded-b-none max-sm:rounded-t-md' : 'rounded-r-md max-sm:rounded-b-md max-sm:rounded-t-none'}`}
      style={{
        backgroundColor: PAGE,
        backgroundImage: `var(--tex-paper), linear-gradient(${side === 'left' ? '270deg' : '90deg'}, rgba(60,40,15,0.16), transparent 12%)`,
        backgroundSize: '320px 320px, 100% 100%',
      }}
    >
      {children}
    </div>
  );
}

interface Props {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function TavernGame({ open, onOpen, onClose }: Props) {
  const [adventurer, update] = useAdventurer();
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  return (
    <>
      {/* Figurine peinte posée sur le bureau, à côté du d20 */}
      {!open && (
        <button
          type="button"
          onClick={onOpen}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Ouvrir le mini-jeu : la Taverne du d20"
          title="La Taverne du d20 (mini-jeu)"
          className="group fixed bottom-4 left-[150px] z-[16] w-[40px] origin-bottom-left max-sm:bottom-2 max-sm:left-[100px] max-sm:scale-75"
        >
          <span className="absolute -bottom-1 left-1/2 h-3 w-[46px] -translate-x-1/2 rounded-[50%] bg-[#4A3020] shadow-[inset_0_-2px_0_#2A1A10,0_0_0_1.5px_#C9A24E,0_4px_6px_rgba(10,5,0,0.5)]" />
          <span className="relative block -rotate-[4deg] transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:rotate-[3deg] group-focus-visible:-translate-y-1.5">
            <AdventurerAvatar adventurer={adventurer} className="w-full drop-shadow-[0_4px_4px_rgba(10,5,0,0.45)]" />
          </span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[46] flex items-center justify-center bg-[#1A0F08]/55 p-4 backdrop-blur-[2px]"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mini-jeu — la Taverne du d20"
            onClick={(e) => e.stopPropagation()}
            className="ui-scaled relative flex aspect-[1.44] w-[min(1080px,94vw,calc((100vh_-_60px)*1.44))] animate-[sketch-open_420ms_cubic-bezier(0.22,1,0.36,1)] rounded-md p-[10px] text-ink max-sm:aspect-auto max-sm:h-[88vh]"
            style={{
              backgroundColor: LEATHER,
              backgroundImage: 'var(--tex-paper)',
              backgroundSize: '320px 320px',
              boxShadow: '0 30px 70px -20px rgba(10,5,0,0.75), 0 10px 20px -8px rgba(10,5,0,0.5), inset 0 0 0 2px #C9A24E',
            }}
          >
            <div className="relative flex min-h-0 flex-1 gap-[3px] max-sm:flex-col max-sm:overflow-y-auto">
              <Page side="left">
                <CharacterCreator adventurer={adventurer} update={update} locked={locked} />
              </Page>
              <Page side="right">
                <Duel adventurer={adventurer} onLockChange={setLocked} />
              </Page>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le mini-jeu"
              className="absolute -right-3 -top-3 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-[#F3E9D2] text-[#3A2414] shadow-[0_4px_10px_rgba(10,5,0,0.45)] ring-2 ring-[#C9A24E] transition-transform hover:rotate-90"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
