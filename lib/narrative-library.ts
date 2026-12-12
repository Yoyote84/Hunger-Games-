import type { TributeNeeds } from "./model.ts";

export interface NarrativeVariantContext {
  day: number;
  actorTraits: readonly string[];
  actorNeeds: TributeNeeds;
  actorWoundCount: number;
  targetTraits: readonly string[];
  targetWoundCount: number;
  relationshipTrust: number;
  relationshipTension: number;
}

export interface NarrativeVariantRule {
  text: string;
  weight?: number;
  when?: {
    minDay?: number;
    maxDay?: number;
    actorTraits?: readonly string[];
    targetTraits?: readonly string[];
    minHunger?: number;
    minThirst?: number;
    minFatigue?: number;
    minHealth?: number;
    maxMorale?: number;
    minExposure?: number;
    requiresWounded?: boolean;
    targetWounded?: boolean;
    minTrust?: number;
    maxTrust?: number;
    minTension?: number;
  };
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");

function hasTrait(actual: readonly string[], expected: readonly string[]): boolean {
  const values = actual.map(normalize);
  return expected.every((trait) => {
    const wanted = normalize(trait);
    return values.some((value) => value === wanted || value.startsWith(wanted) || wanted.startsWith(value));
  });
}

function matches(rule: NarrativeVariantRule, context: NarrativeVariantContext): boolean {
  const when = rule.when;
  if (!when) return true;
  if (when.minDay !== undefined && context.day < when.minDay) return false;
  if (when.maxDay !== undefined && context.day > when.maxDay) return false;
  if (when.actorTraits && !hasTrait(context.actorTraits, when.actorTraits)) return false;
  if (when.targetTraits && !hasTrait(context.targetTraits, when.targetTraits)) return false;
  if (when.minHunger !== undefined && context.actorNeeds.hunger < when.minHunger) return false;
  if (when.minThirst !== undefined && context.actorNeeds.thirst < when.minThirst) return false;
  if (when.minFatigue !== undefined && context.actorNeeds.fatigue < when.minFatigue) return false;
  if (when.minHealth !== undefined && context.actorNeeds.health > when.minHealth) return false;
  if (when.maxMorale !== undefined && context.actorNeeds.morale > when.maxMorale) return false;
  if (when.minExposure !== undefined && context.actorNeeds.exposure < when.minExposure) return false;
  if (when.requiresWounded !== undefined && (context.actorWoundCount > 0) !== when.requiresWounded) return false;
  if (when.targetWounded !== undefined && (context.targetWoundCount > 0) !== when.targetWounded) return false;
  if (when.minTrust !== undefined && context.relationshipTrust < when.minTrust) return false;
  if (when.maxTrust !== undefined && context.relationshipTrust > when.maxTrust) return false;
  if (when.minTension !== undefined && context.relationshipTension < when.minTension) return false;
  return true;
}

/**
 * Fragments narratifs écrits à la main. Chaque variante porte ses conditions de contexte :
 * le moteur ne choisit jamais une phrase qui contredit les blessures, les besoins ou le lien vécu.
 */
export const NARRATIVE_SCENE_LIBRARY: Readonly<Record<string, readonly NarrativeVariantRule[]>> = {
  day_shared_fire: [
    { text: "{{actor}} laisse une place à {{target}} près du feu. La chaleur ne suffit pas à effacer la méfiance, mais personne ne s'éloigne.", weight: 3, when: { maxTrust: 10 } },
    { text: "{{actor}} partage le peu de chaleur que l'abri conserve avec {{target}}. Ce geste, modeste, n'est pas passé inaperçu.", weight: 3 },
    { text: "{{actor}} et {{target}} veillent à tour de rôle sur les braises. Leur silence devient moins hostile.", weight: 2, when: { minTrust: 20 } },
    { text: "Malgré la fatigue, {{actor}} prend le temps d'écouter {{target}}. Pour quelques minutes, l'arène cesse d'être leur seul sujet.", weight: 2, when: { minFatigue: 45 } },
    { text: "{{actor}} partage son dernier morceau de nourriture avec {{target}}. Les caméras captent le geste ; les mécènes y voient peut-être une histoire à suivre.", weight: 2, when: { minHunger: 45 } },
    { text: "{{actor}} choisit soigneusement ses mots devant {{target}}. Rien n'est promis, mais une première confiance peut naître.", weight: 2, when: { actorTraits: ["Prudent"] } }
  ],
  day_family_memory: [
    { text: "{{actor}} évoque une odeur, un atelier et une voix de son district. {{target}} écoute sans l'interrompre.", weight: 3 },
    { text: "{{actor}} raconte à {{target}} une scène ordinaire de sa vie d'avant. Ce souvenir semble presque irréel au milieu de l'arène.", weight: 3 },
    { text: "{{actor}} parle de sa famille à {{target}}. Sa voix se brise un instant, puis reprend, plus basse.", weight: 2, when: { maxMorale: 45 } },
    { text: "{{actor}} décrit à {{target}} ce qu'il ou elle voulait devenir avant la Moisson. Le Capitole transforme cette confidence en gros plan.", weight: 2 },
    { text: "{{actor}} se souvient d'une personne qui lui répétait de ne jamais gaspiller une chance. {{target}} comprend que ce conseil pèse encore.", weight: 2, when: { actorTraits: ["Déterminé"] } }
  ],
  night_confession: [
    { text: "Dans l'obscurité, {{actor}} confie à {{target}} ce qu'il n'a jamais osé dire chez lui. Aucun des deux ne trouve le sommeil immédiatement.", weight: 3 },
    { text: "{{actor}} demande à {{target}} de ne pas répéter ce qui vient d'être dit. La confidence rapproche autant qu'elle expose.", weight: 3, when: { maxTrust: 25 } },
    { text: "{{actor}} et {{target}} parlent de l'après, même s'ils savent qu'aucune promesse n'est certaine. Leur silence final en dit long.", weight: 2, when: { minTrust: 30 } },
    { text: "{{actor}} laisse échapper un détail de son passé qu'il ou elle avait jusque-là soigneusement caché. {{target}} ne pose pas de question.", weight: 2, when: { actorTraits: ["Réservé"] } },
    { text: "{{actor}} avoue à {{target}} avoir peur de ne plus reconnaître sa propre voix après les Jeux.", weight: 2, when: { minFatigue: 65 } },
    { text: "{{actor}} parle à voix basse pour couvrir les bruits de l'arène. {{target}} reste assez près pour entendre chaque mot.", weight: 2, when: { requiresWounded: true } }
  ],
  night_watch_rescue: [
    { text: "{{actor}} propose de prendre le premier tour de garde pour laisser {{target}} dormir. Une alliance se construit dans les actes, pas dans les discours.", weight: 3 },
    { text: "{{actor}} remarque l'épuisement de {{target}} et insiste pour surveiller les alentours. Le geste renforce leur confiance.", weight: 3, when: { minFatigue: 60 } },
    { text: "{{actor}} garde une distance prudente, mais ne quitte pas {{target}} des yeux pendant la veille. La méfiance n'empêche pas l'entraide.", weight: 2, when: { maxTrust: 20 } },
    { text: "{{actor}} confie à {{target}} une partie de la garde. Pour la première fois, chacun accepte de tourner le dos à l'autre.", weight: 2, when: { minTrust: 35 } },
    { text: "{{actor}} veille pendant que {{target}} protège sa blessure. Le moindre bruit pourrait compromettre ce répit.", weight: 2, when: { targetWounded: true } }
  ],
  day_betrayal: [
    { text: "{{actor}} attend que {{target}} détourne le regard. La confiance accumulée devient l'avantage qui rend l'attaque possible.", weight: 3, when: { minTrust: 25 } },
    { text: "{{actor}} rompt leur promesse sans un mot et se retourne contre {{target}}. Leur ancienne alliance ne les protège plus.", weight: 3 },
    { text: "{{actor}} ne regarde pas les caméras lorsqu'il ou elle attaque {{target}}. Le geste semble avoir été décidé bien avant cet instant.", weight: 2, when: { actorTraits: ["Stratège"] } },
    { text: "{{actor}} hésite une fraction de seconde, puis frappe {{target}}. La peur de mourir l'emporte sur ce qui les liait.", weight: 2, when: { minFatigue: 65 } },
    { text: "{{actor}} attaque {{target}} après avoir compris que leur alliance ne survivrait pas à la prochaine pénurie.", weight: 2, when: { minHunger: 55 } }
  ],
  night_betrayal: [
    { text: "{{target}} s'était endormi en croyant la veille assurée. {{actor}} rompt l'accord et l'attaque dans l'obscurité.", weight: 3 },
    { text: "{{actor}} profite du silence pour trahir {{target}}. La confiance qui les liait ne reviendra pas.", weight: 3, when: { minTrust: 25 } },
    { text: "Un mouvement brusque réveille {{target}} trop tard. {{actor}} a déjà choisi de mettre fin à leur alliance.", weight: 2 },
    { text: "{{actor}} attaque {{target}} sans chercher à se justifier. Les caméras captent un visage fermé, presque absent.", weight: 2, when: { actorTraits: ["Farouche"] } }
  ],
  day_rival_attack: [
    { text: "{{actor}} reconnaît {{target}} avant même que l'autre tribut ne parle. La rancune n'a pas diminué depuis la Moisson.", weight: 3 },
    { text: "{{actor}} retrouve {{target}}. Les griefs accumulés prennent le dessus et le duel devient inévitable.", weight: 3, when: { minTension: 65 } },
    { text: "{{actor}} se souvient de la première humiliation. La confrontation avec {{target}} n'a plus rien d'un hasard.", weight: 2 },
    { text: "{{actor}} refuse de détourner les yeux devant {{target}}. La vieille rivalité dicte le rythme de l'affrontement.", weight: 2, when: { actorTraits: ["Fier"] } }
  ],
  night_sabotage: [
    { text: "{{actor}} découvre les traces laissées par {{target}} autour de son abri. La colère l'emporte sur la prudence.", weight: 3 },
    { text: "{{actor}} comprend que {{target}} a volontairement fragilisé son camp. La confiance entre eux est désormais rompue.", weight: 3, when: { minTrust: 15 } },
    { text: "Un bruit réveille {{actor}}. Le sabotage de {{target}} a déjà compromis l'abri et la nuit devient dangereuse.", weight: 2, when: { minFatigue: 60 } },
    { text: "{{actor}} repère le piège avant qu'il ne soit trop tard. {{target}} n'a pas prévu cette vigilance.", weight: 2, when: { actorTraits: ["Observateur"] } }
  ],
  needs_morale_pact: [
    { text: "{{actor}} propose à {{target}} de tenir jusqu'au prochain ravitaillement ensemble. Leur pacte naît de l'épuisement.", weight: 3, when: { minFatigue: 60 } },
    { text: "{{actor}} refuse de laisser {{target}} céder au désespoir. Les deux tributs décident de se soutenir malgré la faim.", weight: 3, when: { maxMorale: 40 } },
    { text: "{{actor}} suggère un partage strict des réserves avec {{target}}. La confiance devra être entretenue à chaque décision.", weight: 2, when: { minHunger: 55 } },
    { text: "{{actor}} et {{target}} conviennent de ne pas se laisser seuls face à la prochaine épreuve.", weight: 2 }
  ],
  night_reconciliation: [
    { text: "{{actor}} reconnaît devant {{target}} que la méfiance les a presque perdus. Aucun pardon n'est exigé, mais une trêve devient possible.", weight: 3 },
    { text: "{{actor}} tend à {{target}} ce qu'il lui reste pour réparer une faute passée. Le geste ne règle pas tout.", weight: 2, when: { minTrust: -35 } },
    { text: "{{actor}} propose de repartir sur des règles claires. {{target}} accepte de laisser une chance à cette entente.", weight: 3, when: { minTension: 55 } },
    { text: "{{actor}} ne demande pas à {{target}} d'oublier. Il ou elle demande seulement de ne pas recommencer.", weight: 2 }
  ],
  day_hunger_argument: [
    { text: "{{actor}} reproche à {{target}} d'avoir gardé une part trop importante des vivres. La faim rend chaque mot plus dur.", weight: 3, when: { minHunger: 65 } },
    { text: "{{actor}} conteste la décision de {{target}}. L'épuisement transforme un désaccord banal en dispute ouverte.", weight: 3, when: { minFatigue: 70 } },
    { text: "{{actor}} et {{target}} se disputent à voix basse pour ne pas attirer les autres tributs. La tension ne disparaît pas.", weight: 2 },
    { text: "{{actor}} reproche à {{target}} de ne pas tenir sa promesse. Les caméras enregistrent chaque seconde de l'échange.", weight: 2, when: { minTrust: 10 } }
  ],
  needs_overwhelmed: [
    { text: "{{actor}} s'arrête, incapable de poursuivre au même rythme. La fatigue accumulée transforme chaque décision en effort.", weight: 3, when: { minFatigue: 85 } },
    { text: "{{actor}} doit s'adosser à un obstacle pour reprendre son souffle. Le corps impose une pause que la volonté ne suffit plus à repousser.", weight: 3, when: { minHealth: 40 } },
    { text: "{{actor}} perd le fil de ses gestes et laisse tomber une partie de son équipement. Il faut retrouver son calme avant d'avancer.", weight: 2, when: { minThirst: 75 } },
    { text: "{{actor}} avance plus lentement, attentif à la moindre douleur. La prudence devient une nécessité.", weight: 2, when: { requiresWounded: true } }
  ],
  needs_low_morale: [
    { text: "{{actor}} reste longtemps sans bouger. Même les bruits familiers de l'arène semblent désormais lointains.", weight: 3, when: { maxMorale: 20 } },
    { text: "{{actor}} murmure quelques mots pour se donner du courage, puis reprend péniblement sa route.", weight: 2 },
    { text: "{{actor}} détourne le regard des caméras. Le spectacle du Capitole lui paraît soudain insupportable.", weight: 2, when: { actorTraits: ["Réservé"] } },
    { text: "{{actor}} s'accroche à un souvenir précis pour ne pas céder à la panique.", weight: 2, when: { actorTraits: ["Déterminé"] } }
  ],
  needs_exposure: [
    { text: "{{actor}} cherche un abri contre les éléments. Rester dehors plus longtemps pourrait aggraver son état.", weight: 3, when: { minExposure: 70 } },
    { text: "{{actor}} protège ses mains et son visage avant de traverser la zone exposée.", weight: 2 },
    { text: "{{actor}} tente de se mettre à couvert, mais la météo rend chaque déplacement plus difficile.", weight: 2, when: { minExposure: 85 } }
  ]
};

export function getContextualNarrativeVariants(
  eventId: string,
  fallback: readonly string[],
  context: NarrativeVariantContext
): Array<{ text: string; weight: number }> {
  const rules = NARRATIVE_SCENE_LIBRARY[eventId];
  if (!rules?.length) return fallback.map((text) => ({ text, weight: 1 }));
  const matching = rules.filter((rule) => matches(rule, context));
  const source = matching.length ? matching : rules.filter((rule) => !rule.when);
  const variants = source.length ? source : rules;
  return variants.map((rule) => ({
    text: rule.text,
    weight: Number.isFinite(rule.weight) ? Math.max(0.1, Math.min(100, Number(rule.weight))) : 1
  }));
}
