import type { TributeNeeds } from "../tributes/model.ts";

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
    maxHealth?: number;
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
  if (when.maxHealth !== undefined && context.actorNeeds.health > when.maxHealth) return false;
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
    { text: "{{actor}} doit s'adosser à un obstacle pour reprendre son souffle. Le corps impose une pause que la volonté ne suffit plus à repousser.", weight: 3, when: { maxHealth: 40 } },
    { text: "{{actor}} perd le fil de ses gestes et laisse tomber une partie de son équipement. Il faut retrouver son calme avant d'avancer.", weight: 2, when: { minThirst: 75 } },
    { text: "{{actor}} avance plus lentement, attentif à la moindre douleur. La prudence devient une nécessité.", weight: 2, when: { requiresWounded: true } }
  ],
  needs_low_morale: [
    { text: "{{actor}} reste longtemps sans bouger. Même les bruits familiers de l'arène semblent désormais lointains.", weight: 3, when: { maxMorale: 20 } },
    { text: "{{actor}} murmure quelques mots pour se donner du courage, puis reprend péniblement sa route.", weight: 2 },
    { text: "{{actor}} détourne le regard des caméras. Le spectacle du Capitole lui paraît soudain insupportable.", weight: 2, when: { actorTraits: ["Réservé"] } },
    { text: "{{actor}} s'accroche à un souvenir précis pour ne pas céder à la panique.", weight: 2, when: { actorTraits: ["Déterminé"] } }
  ],
  needs_exposure_shelter: [
    { text: "{{actor}} cherche un abri contre les éléments. Rester dehors plus longtemps pourrait aggraver son état.", weight: 3, when: { minExposure: 70 } },
    { text: "{{actor}} protège ses mains et son visage avant de traverser la zone exposée.", weight: 2 },
    { text: "{{actor}} tente de se mettre à couvert, mais la météo rend chaque déplacement plus difficile.", weight: 2, when: { minExposure: 85 } }
  ],
  cornucopia_escape: [
    { text: "{{actor}} renonce aux provisions et s'éloigne sans se retourner. Le tumulte derrière lui devient peu à peu un grondement lointain.", weight: 3 },
    { text: "{{actor}} choisit de quitter la clairière avant que les premiers affrontements ne se resserrent. La prudence l'emporte sur le butin.", weight: 3, when: { actorTraits: ["Prudent"] } },
    { text: "{{actor}} se glisse entre les premières lignes d'arbres et garde le silence. Il faudra du temps avant de savoir si cette fuite était la bonne décision.", weight: 2, when: { actorTraits: ["Discret"] } },
    { text: "{{actor}} s'éloigne aussi vite que ses forces le permettent. Le bruit du départ résonne encore dans sa tête.", weight: 2, when: { minFatigue: 55 } }
  ],
  cornucopia_hide: [
    { text: "{{actor}} se plaque derrière un amas de pierres et attend que la clairière se vide. Chaque mouvement pourrait attirer un regard.", weight: 3 },
    { text: "{{actor}} retient son souffle jusqu'à ce que le vacarme s'éloigne. La discrétion devient sa première protection.", weight: 2, when: { actorTraits: ["Patient"] } },
    { text: "{{actor}} choisit une cache imparfaite mais éloignée de la Cornucopia. Il ou elle préfère voir le jour suivant plutôt que risquer un sac de vivres.", weight: 3, when: { actorTraits: ["Prudent"] } },
    { text: "{{actor}} reste immobile, malgré les crampes et la peur. La moindre feuille qui craque semble annoncer un danger.", weight: 2, when: { minFatigue: 60 } }
  ],
  cornucopia_duel: [
    { text: "{{actor}} prend l'avantage sur {{target}} au milieu de la mêlée. Le premier bain de sang vient de faire une nouvelle victime.", weight: 3 },
    { text: "{{actor}} ne laisse à {{target}} aucune possibilité de s'éloigner. La confrontation s'achève sous les caméras du Capitole.", weight: 2, when: { actorTraits: ["Impulsif"] } },
    { text: "{{actor}} attend l'instant où {{target}} perd l'équilibre, puis porte le coup décisif. La foule retient son souffle.", weight: 2, when: { actorTraits: ["Stratège"] } },
    { text: "Dans le vacarme de la Cornucopia, {{actor}} et {{target}} se retrouvent face à face. Un seul quitte la clairière vivant.", weight: 3 }
  ],
  day_forage: [
    { text: "{{actor}} fouille méthodiquement les abords d'un point d'eau et repère de quoi tenir un peu plus longtemps.", weight: 3, when: { actorTraits: ["Méthodique"] } },
    { text: "{{actor}} examine les plantes et les traces au sol avant de s'éloigner. La survie dépend parfois de ce qu'on refuse de manger.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{actor}} consacre une partie de la journée à chercher des ressources plutôt qu'à poursuivre les autres tributs.", weight: 3 },
    { text: "{{actor}} avance lentement, scrutant le terrain à la recherche de signes de nourriture ou d'eau.", weight: 2, when: { minHunger: 45, minThirst: 40 } }
  ],
  day_tracks: [
    { text: "{{actor}} repère des empreintes encore nettes, mais ne suit pas la piste. Quelqu'un pourrait attendre au bout du chemin.", weight: 3 },
    { text: "{{actor}} s'accroupit pour examiner des marques dans la terre. La direction est claire ; l'identité de leur auteur ne l'est pas.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{actor}} remarque des traces volontairement brouillées et décide de ne pas s'y fier.", weight: 2, when: { actorTraits: ["Méfiant"] } },
    { text: "{{actor}} s'éloigne sans bruit, en prenant soin de ne pas laisser une piste trop facile à suivre.", weight: 2, when: { actorTraits: ["Discret"] } }
  ],
  day_clash: [
    { text: "{{actor}} surprend {{target}} au détour d'un passage. La confrontation est brève et le canon retentira bientôt.", weight: 3 },
    { text: "{{actor}} ne laisse pas à {{target}} le temps de trouver une issue. Le Capitole diffuse la scène sans détour.", weight: 2, when: { actorTraits: ["Impulsif"] } },
    { text: "{{actor}} exploite un passage étroit pour empêcher {{target}} de s'échapper. Le duel se termine à l'avantage de {{actor}}.", weight: 2, when: { actorTraits: ["Stratège"] } },
    { text: "{{target}} tente de rompre le contact, mais {{actor}} poursuit l'affrontement jusqu'à son issue fatale.", weight: 2, when: { minFatigue: 60 } }
  ],
  day_injury: [
    { text: "{{target}} se blesse en traversant une zone difficile. {{actor}} entend le cri et s'éloigne sans se retourner.", weight: 3 },
    { text: "{{target}} pose le pied au mauvais endroit et chute lourdement. {{actor}} préfère ne pas s'attarder.", weight: 2 },
    { text: "{{target}} avance trop vite sur un terrain instable. La douleur l'oblige à interrompre sa progression.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Un bruit sec interrompt le calme. {{target}} est blessé pendant la traversée et {{actor}} disparaît entre les obstacles.", weight: 2, when: { minFatigue: 50 } }
  ],
  day_pact: [
    { text: "{{actor}} propose à {{target}} de partager les ressources trouvées. Une alliance prudente commence à se former.", weight: 3 },
    { text: "{{actor}} suggère un accord simple à {{target}} : avancer ensemble tant que leurs intérêts restent communs.", weight: 2, when: { actorTraits: ["Diplomate"] } },
    { text: "{{actor}} offre à {{target}} de surveiller les environs pendant que l'autre se repose. La confiance se construit avec prudence.", weight: 2, when: { minFatigue: 55 } },
    { text: "{{actor}} et {{target}} conviennent de ne pas se trahir tant qu'ils traversent la même épreuve.", weight: 3, when: { minTrust: 20 } }
  ],
  day_shelter: [
    { text: "{{actor}} repère un abri discret et prépare un endroit où passer la nuit sans attirer l'attention.", weight: 3 },
    { text: "{{actor}} inspecte les alentours avant de choisir un refuge. Un toit ne sert à rien s'il devient un piège.", weight: 2, when: { actorTraits: ["Méthodique"] } },
    { text: "{{actor}} privilégie un abri difficile à voir depuis les caméras et les chemins les plus fréquentés.", weight: 2, when: { actorTraits: ["Discret"] } },
    { text: "{{actor}} se met à l'abri avant que ses forces ne diminuent davantage. Le repos devient une nécessité.", weight: 2, when: { minFatigue: 65 } }
  ],
  day_first_aid: [
    { text: "{{actor}} nettoie et protège sa blessure avec les moyens dont il dispose. La douleur ne disparaît pas, mais elle devient supportable.", weight: 3, when: { requiresWounded: true } },
    { text: "{{actor}} prend le temps de refaire son bandage. Il faudra éviter de solliciter la zone blessée.", weight: 2, when: { actorTraits: ["Méthodique"] } },
    { text: "{{actor}} serre les dents en soignant sa blessure. Même un geste simple demande désormais un effort.", weight: 2, when: { maxHealth: 55 } },
    { text: "{{actor}} protège sa blessure avant de reprendre la route. Le Capitole voit rarement ce qui se passe hors des gros plans.", weight: 2, when: { actorTraits: ["Prudent"] } }
  ],
  night_ambush: [
    { text: "À la faveur de l'obscurité, {{actor}} surprend {{target}}. L'attaque est décisive : {{target}} est éliminé.", weight: 3 },
    { text: "{{actor}} attend que les bruits de l'arène couvrent ses pas. {{target}} n'aperçoit son adversaire qu'au dernier instant.", weight: 2, when: { actorTraits: ["Discret"] } },
    { text: "{{actor}} profite d'une garde relâchée pour attaquer {{target}}. La nuit ne laisse aucune place à l'hésitation.", weight: 2 },
    { text: "{{actor}} retrouve {{target}} dans l'obscurité. La confrontation s'achève avant que les autres tributs ne puissent intervenir.", weight: 2, when: { actorTraits: ["Déterminé"] } }
  ],
  night_hide: [
    { text: "{{actor}} reste immobile et silencieux pendant la nuit. Aucun autre tribut ne semble avoir repéré sa cachette.", weight: 3 },
    { text: "{{actor}} choisit de ne pas allumer de feu. Dans l'obscurité, la discrétion vaut mieux qu'un peu de chaleur.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "{{actor}} se recroqueville dans son abri et écoute les sons de l'arène jusqu'à l'aube.", weight: 2, when: { minFatigue: 60 } },
    { text: "{{actor}} demeure hors de vue, attentif au moindre craquement. La nuit semble interminable.", weight: 2, when: { actorTraits: ["Observateur"] } }
  ],
  night_truce: [
    { text: "{{actor}} et {{target}} conviennent de ne pas s'attaquer pendant la nuit. Leur trêve pourrait ne pas survivre au matin.", weight: 3 },
    { text: "{{actor}} propose une trêve jusqu'au lever du soleil. {{target}} accepte sans baisser complètement sa garde.", weight: 2, when: { maxTrust: 10 } },
    { text: "{{actor}} et {{target}} choisissent de préserver leurs forces plutôt que de risquer un affrontement nocturne.", weight: 2, when: { minFatigue: 60 } },
    { text: "Aucune promesse de lendemain n'est faite. {{actor}} et {{target}} acceptent seulement de passer la nuit sans se combattre.", weight: 3 }
  ],
  night_injury: [
    { text: "{{actor}} tombe sur {{target}} dans l'obscurité. Dans la confusion, {{target}} est blessé et parvient à s'enfuir.", weight: 3 },
    { text: "Un mouvement brusque trahit {{target}}. {{actor}} l'atteint avant que le silence ne retombe.", weight: 2 },
    { text: "{{target}} tente de s'éloigner dans l'obscurité, mais chute et se blesse sous le regard de {{actor}}.", weight: 2 },
    { text: "{{actor}} et {{target}} se heurtent près d'un abri. La rencontre se termine par une blessure et une fuite précipitée.", weight: 2 }
  ],
  night_recovery: [
    { text: "{{actor}} profite d'un moment de calme pour nettoyer et protéger ses blessures. Chaque heure de repos compte.", weight: 3, when: { requiresWounded: true } },
    { text: "{{actor}} se concentre sur sa respiration et laisse son corps récupérer. La douleur reste présente, mais la nuit offre un répit.", weight: 2, when: { minFatigue: 55 } },
    { text: "{{actor}} vérifie son bandage avant de s'allonger. Il faudra éviter de rouvrir la blessure au matin.", weight: 2, when: { actorTraits: ["Méthodique"] } },
    { text: "{{actor}} parvient enfin à se reposer sans être interrompu. Les blessures commencent lentement à se refermer.", weight: 2, when: { maxHealth: 35 } }
  ],
  night_watch: [
    { text: "{{actor}} passe la nuit à surveiller les alentours. Le moindre bruit pourrait annoncer une menace.", weight: 3 },
    { text: "{{actor}} reste éveillé, les yeux fixés sur la limite de l'abri. Le sommeil devra attendre.", weight: 2, when: { actorTraits: ["Protecteur"] } },
    { text: "{{actor}} écoute les sons de l'arène et tente de distinguer les pas du vent.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{actor}} lutte contre le sommeil pour rester vigilant. La fatigue s'accumulera encore demain.", weight: 2, when: { minFatigue: 65 } }
  ],
  supply_attack: [
    { text: "{{actor}} et {{target}} se disputent un colis. {{actor}} l'emporte et {{target}} est éliminé.", weight: 3 },
    { text: "{{actor}} refuse de céder le colis à {{target}}. La lutte se termine par une élimination devant les caméras.", weight: 2, when: { actorTraits: ["Farouche"] } },
    { text: "{{actor}} comprend que le ravitaillement ne laissera aucune place au partage. {{target}} tombe dans l'affrontement.", weight: 2, when: { minHunger: 55 } },
    { text: "{{target}} tente de s'emparer du colis avant {{actor}}, mais le duel tourne rapidement à son désavantage.", weight: 2 }
  ],
  supply_injury: [
    { text: "{{target}} se blesse en tentant d'ouvrir un colis. {{actor}} observe la scène et poursuit sa route.", weight: 3 },
    { text: "Le colis résiste aux efforts de {{target}}. Une mauvaise manipulation provoque une blessure.", weight: 2 },
    { text: "{{target}} se précipite sur le ravitaillement et se blesse en forçant l'ouverture. {{actor}} garde ses distances.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Un bruit métallique retentit. {{target}} recule, blessé, tandis que {{actor}} s'éloigne du point de ravitaillement.", weight: 2 }
  ],
  arena_resource_day: [
    { text: "Dans la {{biome}}, {{actor}} découvre {{resource}}. Cette trouvaille pourrait faire la différence dans les prochaines heures.", weight: 3 },
    { text: "{{actor}} remarque {{resource}} après avoir examiné soigneusement le terrain de la {{biome}}.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{actor}} prend le temps de vérifier que {{resource}} ne présente pas de danger évident avant de la récupérer.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "{{actor}} poursuit sa recherche dans la {{biome}} et finit par mettre la main sur {{resource}}.", weight: 2, when: { minHunger: 45, minThirst: 40 } }
  ],
  arena_resource_night: [
    { text: "À l'abri des regards, {{actor}} met la main sur {{resource}} dans la {{biome}}.", weight: 3 },
    { text: "{{actor}} découvre {{resource}} pendant que les autres tributs cherchent un refuge pour la nuit.", weight: 2 },
    { text: "{{actor}} avance lentement dans la {{biome}} et repère {{resource}} sans attirer l'attention.", weight: 2, when: { actorTraits: ["Discret"] } },
    { text: "{{actor}} profite d'une accalmie pour récupérer {{resource}} avant que la nuit ne devienne plus dangereuse.", weight: 2, when: { minExposure: 35 } }
  ],
  arena_forest_roots: [
    { text: "Dans la {{biome}}, {{target}} trébuche sur des {{hazard}} dissimulées sous les feuilles. La chute le blesse.", weight: 3 },
    { text: "{{target}} ne remarque pas les {{hazard}} sous le couvert végétal. {{actor}} entend la chute depuis le sentier voisin.", weight: 2 },
    { text: "Le tapis de feuilles masque les {{hazard}}. {{target}} chute lourdement avant de pouvoir se rattraper.", weight: 2 },
    { text: "{{target}} tente de traverser rapidement la zone, mais les {{hazard}} rendent le passage dangereux.", weight: 2, when: { minFatigue: 55 } }
  ],
  arena_desert_sand: [
    { text: "Dans le désert, {{target}} s'enfonce dans les {{hazard}}. {{actor}} lui vient en aide trop tard pour éviter une blessure.", weight: 3 },
    { text: "{{target}} perd l'équilibre dans les {{hazard}}. Le sable ralentit chaque tentative pour se dégager.", weight: 2 },
    { text: "La chaleur et les {{hazard}} épuisent {{target}}. Une chute lui laisse une blessure difficile à ignorer.", weight: 2, when: { minThirst: 55 } },
    { text: "{{actor}} remarque trop tard que {{target}} s'est enfoncé dans les {{hazard}}. Le terrain ne pardonne pas.", weight: 2, when: { actorTraits: ["Observateur"] } }
  ],
  arena_tundra_crevasse: [
    { text: "La neige masque une crevasse. {{target}} tombe près de {{actor}} et ressort blessé de cette zone de {{biome}}.", weight: 3 },
    { text: "{{target}} avance sur une couche de neige qui cède sous son poids. La chute résonne sur la glace.", weight: 2 },
    { text: "{{actor}} aperçoit la fissure, mais {{target}} est déjà tombé dans la crevasse.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "Le froid rend les appuis incertains. {{target}} glisse et se blesse en essayant de remonter.", weight: 2, when: { minFatigue: 55 } }
  ],
  arena_swamp_bog: [
    { text: "Dans le marais, {{target}} s'enfonce dans les {{hazard}}. {{actor}} parvient à rejoindre la terre ferme.", weight: 3 },
    { text: "{{target}} croit avancer sur un sol stable, mais les {{hazard}} l'engloutissent jusqu'aux genoux.", weight: 2 },
    { text: "Un bruit d'eau trouble attire l'attention de {{actor}}. {{target}} se débat dans les {{hazard}}.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{target}} lutte pour retrouver un appui ferme. La boue rend chaque mouvement plus difficile.", weight: 2, when: { minFatigue: 55 } }
  ],
  arena_volcan_gas: [
    { text: "Une poche de gaz s'échappe des {{hazard}}. {{target}} est atteint avant que {{actor}} ne puisse l'avertir.", weight: 3 },
    { text: "Une odeur âcre envahit le passage. {{target}} recule trop tard devant les vapeurs des {{hazard}}.", weight: 2 },
    { text: "{{actor}} remarque une vapeur anormale près des {{hazard}}. {{target}} a déjà été exposé.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "L'air devient difficile à respirer. {{target}} s'effondre après avoir traversé les émanations des {{hazard}}.", weight: 2, when: { maxHealth: 60 } }
  ],
  arena_city_collapse: [
    { text: "Un plancher cède dans la cité. {{target}} est blessé par les débris des {{hazard}}.", weight: 3 },
    { text: "La structure grince puis s'effondre. {{target}} n'a pas le temps de rejoindre la sortie.", weight: 2 },
    { text: "{{actor}} entend les premiers craquements et s'écarte. {{target}} est atteint par les {{hazard}}.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "La poussière envahit le passage après la chute des {{hazard}}. {{target}} ressort blessé des décombres.", weight: 2 }
  ],
  arena_meadow_thorns: [
    { text: "{{target}} traverse les {{hazard}} de la prairie. Des épines déchirent ses vêtements et sa peau.", weight: 3 },
    { text: "La végétation semble inoffensive jusqu'à ce que {{target}} s'y fraye un passage. Les {{hazard}} lui laissent des blessures.", weight: 2 },
    { text: "{{actor}} contourne la zone épineuse, mais {{target}} s'y engage et se blesse.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Les {{hazard}} accrochent les vêtements de {{target}} et le font chuter.", weight: 2 }
  ],
  arena_mountain_rockfall: [
    { text: "Des pierres se détachent des hauteurs. {{target}} est touché par les {{hazard}} dans la montagne.", weight: 3 },
    { text: "{{actor}} entend un grondement avant que les {{hazard}} ne dévalent la pente. {{target}} est atteint.", weight: 2 },
    { text: "La paroi se détache par fragments. {{target}} tente de courir, mais une pierre le blesse.", weight: 2 },
    { text: "{{target}} choisit un passage trop exposé. Les {{hazard}} le surprennent au détour du sentier.", weight: 2, when: { actorTraits: ["Prudent"] } }
  ],
  arena_jungle_venom: [
    { text: "Dans la jungle, {{target}} dérange des {{hazard}} cachés sous une feuille. La morsure le blesse.", weight: 3 },
    { text: "{{target}} ne voit pas les {{hazard}} dissimulés dans la végétation. La douleur est immédiate.", weight: 2 },
    { text: "{{actor}} repère le danger au dernier moment, mais {{target}} a déjà été mordu par les {{hazard}}.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "La jungle se referme sur le passage. {{target}} recule en titubant après avoir été atteint par les {{hazard}}.", weight: 2 }
  ],
  arena_coast_tide: [
    { text: "La mer remonte sans bruit. {{target}} est heurté par les vagues près des {{hazard}}.", weight: 3 },
    { text: "{{target}} sous-estime la marée. Les {{hazard}} rendent la retraite difficile et une vague le blesse.", weight: 2 },
    { text: "{{actor}} s'éloigne du rivage avant que l'eau ne monte. {{target}} est surpris près des {{hazard}}.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Le courant entraîne {{target}} contre les {{hazard}}. La chute laisse une blessure.", weight: 2 }
  ],
  arena_canyon_fall: [
    { text: "Un grondement traverse le canyon. {{target}} est blessé par les {{hazard}} qui dévalent la paroi.", weight: 3 },
    { text: "{{target}} s'engage trop près de la paroi. Les {{hazard}} le heurtent avant qu'il ne puisse s'écarter.", weight: 2 },
    { text: "{{actor}} repère les pierres qui se détachent, mais {{target}} se trouve déjà dans leur trajectoire.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "Le passage se remplit de poussière et de débris. {{target}} tombe en tentant de rejoindre un abri.", weight: 2, when: { minFatigue: 50 } }
  ],
  arena_salt_dust: [
    { text: "Le vent soulève la {{hazard}}. {{target}} perd ses repères et se blesse dans la plaine salée.", weight: 3 },
    { text: "{{target}} protège ses yeux, mais la {{hazard}} rend la progression incertaine. Une chute le blesse.", weight: 2 },
    { text: "{{actor}} attend que le vent retombe. {{target}} traverse la {{hazard}} trop tôt et perd l'équilibre.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Une rafale blanche efface les repères du terrain. {{target}} se blesse en cherchant une direction sûre.", weight: 2 }
  ],
  arena_weather_storm: [
    { text: "Un éclair illumine la {{biome}}. {{target}} est projeté au sol par la violence de l'orage.", weight: 3 },
    { text: "Le tonnerre éclate au-dessus de l'arène. {{target}} chute en cherchant un abri.", weight: 2 },
    { text: "{{actor}} se met à couvert dès les premiers grondements. {{target}} est surpris par la foudre.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "La pluie redouble et le vent secoue la {{biome}}. {{target}} perd l'équilibre sous une rafale.", weight: 2 }
  ],
  arena_weather_heat: [
    { text: "La canicule devient insupportable dans la {{biome}}. {{target}} s'effondre, épuisé par la chaleur.", weight: 3 },
    { text: "{{target}} cherche de l'ombre, mais la chaleur a déjà entamé ses forces.", weight: 2, when: { minThirst: 60 } },
    { text: "{{actor}} se met à l'abri tandis que {{target}} poursuit sa route sous le soleil brûlant.", weight: 2 },
    { text: "L'air brûlant rend la respiration difficile. {{target}} chute en cherchant un peu d'ombre.", weight: 2, when: { minFatigue: 55 } }
  ],
  arena_weather_snow: [
    { text: "Le froid mordant enveloppe la {{biome}}. {{target}} est blessé en cherchant un abri contre le gel.", weight: 3 },
    { text: "{{target}} avance dans la neige, mais ses jambes cèdent sous la fatigue et le froid.", weight: 2, when: { minFatigue: 60 } },
    { text: "{{actor}} trouve un couvert naturel. {{target}} reste exposé et finit par chuter.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Le vent glacé traverse les vêtements de {{target}}. Une chute le blesse avant la fin de la nuit.", weight: 2 }
  ],
  arena_weather_fog: [
    { text: "Le brouillard recouvre la {{biome}}. {{actor}} distingue des silhouettes, mais personne ne peut être certain de leur identité.", weight: 3 },
    { text: "{{actor}} s'arrête pour écouter. Dans la brume, un pas peut appartenir à un allié comme à un adversaire.", weight: 2, when: { actorTraits: ["Observateur"] } },
    { text: "{{actor}} renonce à avancer tant que la visibilité reste aussi faible.", weight: 2, when: { actorTraits: ["Prudent"] } },
    { text: "Des formes indistinctes traversent la {{biome}}. {{actor}} préfère attendre que la brume se lève.", weight: 2 }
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
  if (matching.length === 0) return fallback.map((text) => ({ text, weight: 1 }));
  return matching.map((rule) => ({
    text: rule.text,
    weight: Number.isFinite(rule.weight) ? Math.max(0.1, Math.min(100, Number(rule.weight))) : 1
  }));
}
