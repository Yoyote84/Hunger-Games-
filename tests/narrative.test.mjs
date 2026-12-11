import assert from "node:assert/strict";
import test from "node:test";
import { advanceSimulation, EVENT_LIBRARY, getNextEventIntervalSeconds, startSimulation } from "../lib/narrative.ts";
import { BIOME_LIBRARY, advanceArenaWeather, generateArena } from "../lib/arena.ts";
import { createInitialGame, createMultiplayerRoomGame, DEFAULT_SETTINGS, DISTRICT_COUNT, emptyTribute, getGameStorageKey, parseGame, registerPlayerTribute, STORAGE_KEY } from "../lib/model.ts";
import { INTRO_VIDEO_PATHS, chooseIntroVideo, PC_LOCK_VIDEO_PATHS, choosePcLockVideo } from "../lib/intro.ts";
import { SPONSOR_GIFTS, applyDailySponsorFunding, claimLegacySponsorReserve, createSponsorPresentation, getAvailableSponsorGifts, getDailySponsorFunding, getEligibleSponsorTributes, getSponsorDistrictFund, getSponsorGiftPrice, getTransferRecipientDistricts, isMentorDistrictEliminated, sendSponsorGift, transferSponsorCredits } from "../lib/sponsorship.ts";

function makeTributes(count = 12) {
  return Array.from({ length: count }, (_, index) => ({
    id: "tribute-" + (index + 1),
    name: "Tribut " + (index + 1),
    selectedForGame: true,
    age: 18,
    district: (index % 12) + 1,
    pronouns: "il/elle",
    portrait: "",
    description: "",
    stats: {
      force: 4 + (index % 7), agilite: 5 + (index % 5), intelligence: 5,
      survie: 6 + (index % 4), charisme: 3 + (index % 8), discretion: 4 + (index % 7)
    },
    traits: [],
    relations: []
  }));
}
function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function startSponsorTestSimulation(tributes) {
  return startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"), Math.random, true, { origin: "solo" });
}

test("le jury et les sponsors préparent leurs décisions avant le départ sans changer le roster", () => {
  const tributes = makeTributes(12);
  const fixedTime = new Date("2026-12-11T12:00:00.000Z");
  const presentation = createSponsorPresentation(tributes, () => 0.5, fixedTime);
  assert.equal(presentation.totalVotes, 100);
  assert.equal(presentation.favorites.length, tributes.length);
  assert.equal(presentation.favorites.reduce((total, favorite) => total + favorite.votes, 0), 100);
  assert.deepEqual(presentation.favorites.map((favorite) => favorite.percentage), presentation.favorites.map((favorite) => favorite.votes));
  assert.equal(presentation.decisions.length, 10);
  assert.ok(presentation.decisions.every((decision) =>
    decision.tributeId && decision.tributeName && decision.district &&
    decision.allocatedCredits >= 250 && decision.allocatedCredits <= 2100
  ));

  const simulation = startSimulation(tributes, fixedTime, () => 0.5, true, {
    origin: "solo",
    memorialEligibleTributeIds: [tributes[0].id],
    sponsorPresentation: presentation
  });
  assert.deepEqual(simulation.sponsorPresentation, presentation);
  for (const district of new Set(tributes.map((tribute) => tribute.district))) {
    const allocated = presentation.decisions
      .filter((decision) => decision.district === district)
      .reduce((total, decision) => total + decision.allocatedCredits, 0);
    assert.equal(simulation.sponsorship.fundsByDistrict[String(district)].balance, 2000 + allocated);
  }
  assert.deepEqual(
    parseGame({ ...createInitialGame(), simulation }).simulation?.sponsorPresentation,
    presentation
  );
});

test("un mécène peut refuser son soutien et le multijoueur conserve ses portefeuilles distants", () => {
  const tributes = makeTributes(4);
  const noDonations = createSponsorPresentation(tributes, () => 0);
  assert.equal(noDonations.decisions.length, 10);
  assert.ok(noDonations.decisions.every((decision) => decision.allocatedCredits === 0 && decision.tributeId === null));
  const solo = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), () => 0.5, true, {
    origin: "solo",
    sponsorPresentation: noDonations
  });
  assert.ok(Object.values(solo.sponsorship.fundsByDistrict).every((fund) => fund.balance === 2000));

  const multiplayer = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), () => 0.5, true, {
    origin: "multijoueur",
    sponsorPresentation: createSponsorPresentation(tributes, () => 0.5)
  });
  assert.deepEqual(multiplayer.sponsorship.fundsByDistrict, {});
  assert.equal(multiplayer.sponsorPresentation, undefined);
});

test("le moteur accepte de 2 à 48 tributs et refuse les groupes hors limites", () => {
  assert.throws(() => startSimulation(makeTributes(1)), /entre 2 et 48/);
  assert.throws(() => startSimulation(makeTributes(49)), /entre 2 et 48/);
  assert.equal(startSimulation(makeTributes(2)).roster.length, 2);
  assert.equal(startSimulation(makeTributes(48)).roster.length, 48);
});
test("le lancement crée le nombre exact de survivants et un prologue préécrit", () => {
  for (const count of [2, 4, 12, 24, 48]) {
    const state = startSimulation(makeTributes(count), new Date("2026-12-08T12:00:00.000Z"));
    assert.equal(state.status, "running");
    assert.equal(state.phase, "bain_de_sang");
    assert.equal(state.roster.filter((entry) => entry.alive).length, count);
    assert.equal(state.events.length, 1);
    assert.match(state.events[0].text, new RegExp(String(count) + " tributs"));
  }
});
test("le moteur refuse un participant sélectionné sans nom", () => {
  const tributes = makeTributes(3);
  tributes[1].name = "  ";
  assert.throws(() => startSimulation(tributes), /doivent avoir un nom/);
});
test("la bibliothèque contient des textes préécrits dans chaque phase", () => {
  assert.ok(EVENT_LIBRARY.length >= 20);
  for (const phase of ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale"]) {
    assert.ok(EVENT_LIBRARY.some((entry) => entry.phase === phase), "phase manquante : " + phase);
  }
  for (const entry of EVENT_LIBRARY) { assert.ok(entry.title.length > 0); assert.ok(entry.template.length > 0); }
});
test("trois événements du bain de sang font passer à la journée", () => {
  const tributes = makeTributes();
  let state = startSimulation(tributes);
  const calmDraw = () => 0.999999;
  for (let index = 0; index < 3; index += 1) state = advanceSimulation(state, tributes, calmDraw);
  assert.equal(state.phase, "jour");
  assert.equal(state.day, 1);
  assert.equal(state.events.length, 4);
});
test("une simulation aléatoire complète se termine avec un seul vainqueur", () => {
  const tributes = makeTributes();
  let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"));
  const random = seededRandom(20261208);
  let advances = 0;
  while (state.status === "running" && advances < 150) {
    state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
    advances += 1;
  }
  assert.equal(state.status, "finished");
  assert.equal(state.phase, "terminee");
  assert.ok(state.winnerTributeId);
  assert.equal(state.roster.filter((entry) => entry.alive).length, 1);
  assert.ok(state.events.length > 12);
  for (const event of state.events) { assert.ok(!event.text.includes("{{actor}}")); assert.ok(!event.text.includes("{{target}}")); }
});
test("la progression est reproductible avec la même suite de tirages", () => {
  const tributes = makeTributes();
  const play = () => {
    const random = seededRandom(42);
    let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"), random);
    for (let index = 0; index < 10 && state.status === "running"; index += 1) state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
    return state.events.map((event) => event.title + "|" + event.text);
  };
  assert.deepEqual(play(), play());
});
test("les alliances déclarées sur les fiches sont actives dès le départ", () => {
  const tributes = makeTributes();
  tributes[0].relations.push({ targetId: tributes[1].id, type: "alliance" });
  tributes[2].relations.push({ targetId: tributes[1].id, type: "alliance" });
  const state = startSimulation(tributes);
  assert.equal(state.alliances.length, 2);
  assert.ok(state.alliances.some((entry) => entry.memberIds.includes(tributes[0].id) && entry.memberIds.includes(tributes[1].id)));
  assert.ok(state.alliances.every((entry) => entry.formedAtSequence === 0));
});


test("les 12 districts restent fixes et tous les tributs peuvent choisir le même district", () => {
  const legacyGame = createInitialGame();
  const legacy = {
    ...legacyGame,
    settings: { ...legacyGame.settings, districtCount: 24 },
    tributes: makeTributes(48).map((tribute, index) => ({
      ...tribute,
      district: index < 12 ? index + 1 : 24
    }))
  };
  const parsed = parseGame(legacy);
  assert.equal(DISTRICT_COUNT, 12);
  assert.equal(parsed.tributes.length, 48);
  assert.ok(parsed.tributes.every((tribute) => tribute.district >= 1 && tribute.district <= 12));
  assert.equal(parsed.tributes[47].district, 12);

  const sameDistrict = makeTributes(48).map((tribute) => ({ ...tribute, district: 12 }));
  const simulation = startSimulation(sameDistrict);
  assert.equal(simulation.roster.length, 48);
  assert.ok(sameDistrict.every((tribute) => tribute.district === 12));
});


test("la narration laisse au moins huit secondes pour lire chaque événement", () => {
  assert.equal(DEFAULT_SETTINGS.eventIntervalSeconds, 15);
  const legacyGame = createInitialGame();
  const oldSavedGame = parseGame({
    ...legacyGame,
    settings: { ...legacyGame.settings, eventIntervalSeconds: 4 }
  });
  assert.equal(oldSavedGame.settings.eventIntervalSeconds, 8);
  const slowerGame = parseGame({
    ...legacyGame,
    settings: { ...legacyGame.settings, eventIntervalSeconds: 45 }
  });
  assert.equal(slowerGame.settings.eventIntervalSeconds, 45);
});


test("le générateur propose douze biomes avec ressources et dangers propres", () => {
  assert.equal(BIOME_LIBRARY.length, 12);
  const generated = new Set();
  for (let index = 0; index < 12; index += 1) {
    let firstDraw = true;
    const random = () => {
      if (firstDraw) { firstDraw = false; return index / 12; }
      return 0.5;
    };
    const arena = generateArena(random, new Date("2026-12-08T12:00:00.000Z"));
    generated.add(arena.biomeId);
    assert.ok(arena.resources.length >= 3);
    assert.ok(arena.hazards.length >= 2);
    assert.ok(arena.weather.label.length > 0);
    assert.equal(arena.weatherHistory[0].day, 1);
  }
  assert.equal(generated.size, 12);
});

test("la météo change au changement de jour sans répéter immédiatement le même temps", () => {
  const random = seededRandom(100);
  const arena = generateArena(random, new Date("2026-12-08T12:00:00.000Z"), true);
  const updated = advanceArenaWeather(arena, 2, random);
  assert.notEqual(updated.weather.id, arena.weather.id);
  assert.equal(updated.weatherHistory.length, 2);
  assert.equal(updated.weatherHistory[1].day, 2);
  assert.equal(advanceArenaWeather(updated, 2, random), updated);
});

test("la météo reste stable lorsqu'elle est désactivée", () => {
  const random = seededRandom(7);
  const arena = generateArena(random, new Date("2026-12-08T12:00:00.000Z"), false);
  assert.equal(arena.weatherEnabled, false);
  assert.equal(advanceArenaWeather(arena, 2, random).weather.id, arena.weather.id);
});

test("une nouvelle partie sauvegarde son arène et initialise les inventaires", () => {
  const tributes = makeTributes(4);
  const state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"), seededRandom(2026));
  assert.ok(BIOME_LIBRARY.some((biome) => biome.id === state.arena.biomeId));
  assert.ok(state.arena.resources.length >= 3);
  assert.ok(state.roster.every((entry) => Array.isArray(entry.resources) && entry.resources.length === 0));
  assert.ok(state.events[0].text.toLocaleLowerCase("fr").includes(state.arena.biomeName.toLocaleLowerCase("fr")));
});

test("les événements environnementaux sont préécrits et rattachés à des biomes", () => {
  const environmentEvents = EVENT_LIBRARY.filter((entry) => entry.id.startsWith("arena_"));
  assert.ok(environmentEvents.length >= 15);
  assert.ok(environmentEvents.some((entry) => entry.effect === "ressource"));
  assert.ok(environmentEvents.some((entry) => entry.hazardId));
  for (const event of environmentEvents) assert.ok(event.template.length > 0);
});

test("les ressources découvertes rejoignent l'inventaire du tribut", () => {
  const tributes = makeTributes(36);
  let acquiredEvent;
  for (let seed = 1; seed <= 24 && !acquiredEvent; seed += 1) {
    const random = seededRandom(seed * 19);
    let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"), random);
    for (let index = 0; index < 100 && state.status === "running"; index += 1) {
      const previousLength = state.events.length;
      state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
      const latest = state.events.length > previousLength ? state.events[state.events.length - 1] : undefined;
      if (latest?.outcome === "ressource") {
        acquiredEvent = latest;
        const holder = state.roster.find((entry) => entry.tributeId === latest.participantIds[0]);
        assert.ok(latest.resourceId);
        assert.ok(holder?.resources.includes(latest.resourceId));
        assert.ok(latest.text.length > 0);
        break;
      }
    }
  }
  assert.ok(acquiredEvent, "au moins une ressource devrait être découverte pendant les essais");
});

test("une ancienne sauvegarde de simulation sans arène est conservée et migrée", async () => {
  const { createInitialGame, parseGame } = await import("../lib/model.ts");
  const tributes = makeTributes(2);
  const oldSimulation = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"));
  const oldValue = JSON.parse(JSON.stringify({
    ...createInitialGame(),
    tributes,
    simulation: oldSimulation
  }));
  delete oldValue.simulation.arena;
  delete oldValue.simulation.roster[0].resources;
  const migrated = parseGame(oldValue);
  assert.ok(migrated.simulation);
  assert.equal(migrated.simulation.roster.length, 2);
  assert.equal(migrated.simulation.roster[0].resources.length, 0);
  assert.equal(migrated.simulation.arena.arenaName, "Arène d'une partie existante");
});


test("les sept vidéos MP4 d'introduction sont toutes candidates au tirage aléatoire", () => {
  assert.equal(INTRO_VIDEO_PATHS.length, 7);
  const selected = INTRO_VIDEO_PATHS.map((_, index) =>
    chooseIntroVideo(() => index / INTRO_VIDEO_PATHS.length)
  );
  assert.deepEqual(selected, [...INTRO_VIDEO_PATHS]);
  assert.equal(chooseIntroVideo(() => 0.999999), INTRO_VIDEO_PATHS[6]);
  assert.equal(chooseIntroVideo(() => -1), INTRO_VIDEO_PATHS[0]);
  assert.equal(chooseIntroVideo(() => Number.NaN), INTRO_VIDEO_PATHS[0]);
});

test("les six vidéos Mort du verrouillage sont candidates au tirage aléatoire", () => {
  assert.equal(PC_LOCK_VIDEO_PATHS.length, 6);
  assert.deepEqual(
    PC_LOCK_VIDEO_PATHS.map((_, index) =>
      choosePcLockVideo(() => index / PC_LOCK_VIDEO_PATHS.length)
    ),
    [...PC_LOCK_VIDEO_PATHS]
  );
  assert.equal(choosePcLockVideo(() => 0.999999), PC_LOCK_VIDEO_PATHS[5]);
  assert.equal(choosePcLockVideo(() => -1), PC_LOCK_VIDEO_PATHS[0]);
  assert.equal(choosePcLockVideo(() => Number.NaN), PC_LOCK_VIDEO_PATHS[0]);
  assert.ok(PC_LOCK_VIDEO_PATHS.every((path) => path.startsWith("/media/Pc%20verrouillage/")));
});


test("le catalogue sponsor couvre les cadeaux nommés des différentes éditions", () => {
  assert.ok(SPONSOR_GIFTS.length >= 25);
  for (const id of ["water_bottle", "apple", "cheese", "grape_juice", "district_11_bread", "district_3_rolls", "burn_ointment", "fog_ointment", "sleep_syrup", "spile", "golden_trident", "pudding", "chocolate", "milk_carafe"]) {
    assert.ok(SPONSOR_GIFTS.some((gift) => gift.id === id), "cadeau absent : " + id);
  }
  assert.ok(SPONSOR_GIFTS.every((gift) => gift.basePrice > 0 && gift.description.length > 0 && gift.source.length > 0));
});

test("le prix d'un cadeau augmente à chaque journée", () => {
  const firstDay = getSponsorGiftPrice("water_bottle", 1);
  assert.equal(firstDay, 250);
  assert.ok(getSponsorGiftPrice("water_bottle", 2) > firstDay);
  assert.ok(getSponsorGiftPrice("water_bottle", 8) > getSponsorGiftPrice("water_bottle", 4));
});

test("chaque district dispose de son propre fonds de mentor", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  assert.equal(getSponsorDistrictFund(initial, 1)?.balance, 2000);
  assert.equal(getSponsorDistrictFund(initial, 2)?.balance, 2000);
  assert.equal(getSponsorDistrictFund(initial, 5), undefined);
});

test("un mentor ne peut envoyer que dans son district tant qu'un de ses tributs vit", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  assert.deepEqual(getEligibleSponsorTributes(initial, tributes, 1).map((tribute) => tribute.id), ["tribute-1"]);
  assert.throws(() => sendSponsorGift(initial, tributes[1], "water_bottle", 1, tributes), /uniquement aider ton propre district/);
  const sent = sendSponsorGift(initial, tributes[0], "water_bottle", 1, tributes);
  assert.equal(getSponsorDistrictFund(sent, 1)?.balance, 1750);
  assert.equal(getSponsorDistrictFund(sent, 2)?.balance, 2000);
  assert.ok(getAvailableSponsorGifts(sent, 1).length > 0);
  assert.equal(getAvailableSponsorGifts(sent, 5).length, 0);
});

test("tous les tributs du district doivent être éliminés avant de débloquer les autres", () => {
  const tributes = makeTributes(4).map((tribute, index) => index === 1 ? { ...tribute, district: 1 } : tribute);
  const initial = startSponsorTestSimulation(tributes);
  const oneDead = { ...initial, roster: initial.roster.map((entry) => entry.tributeId === "tribute-1" ? { ...entry, alive: false } : entry) };
  assert.equal(isMentorDistrictEliminated(oneDead, tributes, 1), false);
  assert.deepEqual(getEligibleSponsorTributes(oneDead, tributes, 1).map((tribute) => tribute.id), ["tribute-2"]);
  assert.throws(() => sendSponsorGift(oneDead, tributes[2], "water_bottle", 1, tributes), /uniquement aider ton propre district/);
  const allDead = { ...oneDead, roster: oneDead.roster.map((entry) => entry.tributeId === "tribute-2" ? { ...entry, alive: false } : entry) };
  assert.equal(isMentorDistrictEliminated(allDead, tributes, 1), true);
  assert.deepEqual(getEligibleSponsorTributes(allDead, tributes, 1).map((tribute) => tribute.id), ["tribute-3", "tribute-4"]);
});

test("un mentor peut aider les autres districts uniquement après l'élimination de tous ses tributs", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  const eliminated = { ...initial, roster: initial.roster.map((entry) => entry.tributeId === "tribute-1" ? { ...entry, alive: false } : entry) };
  assert.equal(isMentorDistrictEliminated(eliminated, tributes, 1), true);
  assert.deepEqual(getEligibleSponsorTributes(eliminated, tributes, 1).map((tribute) => tribute.id), ["tribute-2", "tribute-3", "tribute-4"]);
  const sent = sendSponsorGift(eliminated, tributes[1], "water_bottle", 1, tributes);
  assert.equal(getSponsorDistrictFund(sent, 1)?.balance, 1750);
  assert.equal(getSponsorDistrictFund(sent, 2)?.balance, 2000);
});

test("le mentor ne peut transférer ses crédits qu'après l'élimination complète de son district", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  assert.throws(() => transferSponsorCredits(initial, tributes, 1, 2, 300), /dernier tribut.*encore vivant/);
  const eliminated = { ...initial, roster: initial.roster.map((entry) => entry.tributeId === "tribute-1" ? { ...entry, alive: false } : entry) };
  const transferred = transferSponsorCredits(eliminated, tributes, 1, 2, 300);
  assert.equal(getSponsorDistrictFund(transferred, 1)?.balance, 1700);
  assert.equal(getSponsorDistrictFund(transferred, 1)?.transferredOut, 300);
  assert.equal(getSponsorDistrictFund(transferred, 2)?.balance, 2300);
  assert.equal(getSponsorDistrictFund(transferred, 2)?.transferredIn, 300);
  assert.equal(transferred.sponsorship.transfers.length, 1);
});

test("un mentor éliminé peut transférer ses crédits à un autre mentor même si son district est déjà éliminé", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  const eliminatedDistricts = {
    ...initial,
    roster: initial.roster.map((entry) =>
      entry.tributeId === "tribute-1" || entry.tributeId === "tribute-2" ? { ...entry, alive: false } : entry
    )
  };
  assert.deepEqual(getTransferRecipientDistricts(eliminatedDistricts, tributes, 1), [2, 3, 4]);
  const transferred = transferSponsorCredits(eliminatedDistricts, tributes, 1, 2, 500);
  assert.equal(getSponsorDistrictFund(transferred, 2)?.balance, 2500);
  assert.equal(getSponsorDistrictFund(transferred, 2)?.transferredIn, 500);
});

test("le soutien sponsor est calculé et versé séparément à chaque district encore vivant", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  const dailyOne = getDailySponsorFunding(initial, tributes, 1);
  const dailyTwo = getDailySponsorFunding(initial, tributes, 2);
  assert.ok(dailyOne > 0 && dailyTwo > 0);
  const dayTwo = { ...initial, day: 2 };
  const funded = applyDailySponsorFunding(dayTwo, tributes, 2);
  assert.equal(getSponsorDistrictFund(funded, 1)?.balance, 2000 + dailyOne);
  assert.equal(getSponsorDistrictFund(funded, 2)?.balance, 2000 + dailyTwo);
  const repeated = applyDailySponsorFunding(funded, tributes, 2);
  assert.equal(getSponsorDistrictFund(repeated, 1)?.balance, getSponsorDistrictFund(funded, 1)?.balance);
});

test("un mentor envoie un cadeau à son district avec le parachute et le débit du bon fonds", () => {
  const tributes = makeTributes(4);
  const initial = startSponsorTestSimulation(tributes);
  const sent = sendSponsorGift(initial, tributes[1], "spile", 2, tributes, new Date("2026-12-08T12:05:00.000Z"));
  assert.equal(sent.sponsorship.deliveries.length, 1);
  assert.equal(sent.sponsorship.deliveries[0].giftName, "Robinet d'arbre (spile)");
  assert.deepEqual(sent.roster[1].sponsorItems, ["spile"]);
  assert.equal(sent.events.at(-1).outcome, "cadeau_sponsor");
  assert.match(sent.events.at(-1).text, /mentor du District 2/i);
  assert.equal(sent.events.at(-1).mentorName, "Mentor du District 2");
  assert.equal(sent.sequence, 2);
  assert.equal(sent.sponsorship.deliveries[0].cost, getSponsorGiftPrice("spile", 1));
  assert.equal(getSponsorDistrictFund(sent, 2)?.balance, 400);
  assert.equal(getSponsorDistrictFund(sent, 1)?.balance, 2000);
});

test("un mentor ne peut pas envoyer à un tribut éliminé ou après la fin des Jeux", () => {
  const tributes = makeTributes(2);
  const initial = startSponsorTestSimulation(tributes);
  const eliminated = { ...initial, roster: initial.roster.map((entry, index) => index === 0 ? { ...entry, alive: false } : entry) };
  assert.throws(() => sendSponsorGift(eliminated, tributes[0], "water_bottle", 1, tributes), /n'est plus vivant/);
  const finished = { ...initial, status: "finished", phase: "terminee" };
  assert.throws(() => sendSponsorGift(finished, tributes[0], "water_bottle", 1, tributes), /Jeux sont terminés/);
});

test("les soins sponsorisés entrent dans l’inventaire sans être utilisés automatiquement", () => {
  const tributes = makeTributes(2);
  const initial = startSponsorTestSimulation(tributes);
  const injured = { ...initial, roster: initial.roster.map((entry, index) => index === 0 ? { ...entry, condition: "blesse" } : entry) };
  const sent = sendSponsorGift(injured, tributes[0], "burn_ointment", 1, tributes);
  assert.equal(sent.roster[0].condition, "blesse");
  assert.ok(sent.roster[0].sponsorItems.includes("burn_ointment"));
  assert.equal(sent.roster[0].inventory.find((item) => item.itemId === "burn_ointment")?.quantity, 1);
});

test("la réserve des anciennes sauvegardes survit au rechargement puis est affectée au district choisi", () => {
  const tributes = makeTributes(2);
  const simulation = startSimulation(tributes);
  const legacy = JSON.parse(JSON.stringify({ ...createInitialGame(), tributes, simulation }));
  legacy.simulation.sponsorship = {
    balance: 1375,
    totalReceived: 2200,
    totalSpent: 825,
    lastFundingDay: 2,
    deliveries: []
  };
  const migrated = parseGame(legacy);
  assert.ok(migrated.simulation);
  assert.equal(migrated.simulation.sponsorship.legacyReserve?.balance, 1375);
  const reloaded = parseGame(JSON.parse(JSON.stringify(migrated)));
  assert.equal(reloaded.simulation?.sponsorship.legacyReserve?.balance, 1375);
  const district = tributes[0].district;
  const claimed = claimLegacySponsorReserve(reloaded.simulation, district);
  assert.equal(claimed.sponsorship.legacyReserve, null);
  assert.equal(getSponsorDistrictFund(claimed, district)?.balance, 1375);
  assert.equal(getSponsorDistrictFund(claimed, district)?.totalSpent, 825);
});
test("les anciennes sauvegardes perdent les cagnottes mais gardent l'historique des parachutes", () => {
  const tributes = makeTributes(2);
  const simulation = startSimulation(tributes);
  const legacy = JSON.parse(JSON.stringify({ ...createInitialGame(), tributes, simulation }));
  legacy.simulation.sponsorship = {
    fundsByTribute: { [tributes[0].id]: 12500 },
    mentors: { "12": "Haymitch Abernathy" },
    contributions: [{ id: "old-donation", sponsorName: "Sponsor", tributeId: tributes[0].id, amount: 400, day: 1, createdAt: new Date(0).toISOString() }],
    deliveries: [{
      id: "old-parachute", tributeId: tributes[0].id, giftId: "apple",
      giftName: "Pomme fraîche", mentorName: "Haymitch Abernathy",
      cost: 180, day: 1, createdAt: new Date(0).toISOString()
    }]
  };
  delete legacy.simulation.roster[0].sponsorItems;
  const parsed = parseGame(legacy);
  assert.ok(parsed.simulation);
  assert.equal(parsed.simulation.sponsorship.deliveries.length, 1);
  assert.equal(parsed.simulation.sponsorship.deliveries[0].id, "old-parachute");
  assert.equal(parsed.simulation.sponsorship.legacyReserve, null);
  assert.equal(getSponsorDistrictFund(parsed.simulation, 1)?.balance, 2000);
  assert.equal("fundsByTribute" in parsed.simulation.sponsorship, false);
  assert.equal("contributions" in parsed.simulation.sponsorship, false);
  assert.equal(parsed.simulation.roster[0].sponsorItems.length, 0);
});


test("une fiche joueur complète conserve portrait, statistiques, traits et relations après synchronisation JSON", () => {
  const tribute = {
    ...emptyTribute(7),
    id: "player-custom-tribute",
    name: "Tribut personnalisé",
    age: 24,
    pronouns: "elle",
    portrait: "data:image/jpeg;base64,portrait-compresse",
    description: "Une fiche créée par un joueur depuis un autre appareil.",
    stats: { force: 8, agilite: 7, intelligence: 6, survie: 9, charisme: 5, discretion: 4 },
    traits: ["Loyale", "Observatrice"],
    relations: [{ targetId: "another-tribute", type: "alliance" }]
  };
  const saved = { ...createInitialGame(), tributes: [tribute] };
  const restored = parseGame(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(restored.tributes[0], tribute);
});




test("les modes solo et multijoueur ont des sauvegardes distinctes", () => {
  assert.equal(getGameStorageKey("solo"), STORAGE_KEY);
  assert.equal(getGameStorageKey("multijoueur", "room-abc"), STORAGE_KEY + ":room:room-abc");
  assert.equal(getGameStorageKey("multijoueur"), null);
  assert.notEqual(getGameStorageKey("solo"), getGameStorageKey("multijoueur", "room-abc"));
});

test("une nouvelle partie multijoueur repart des réglages par défaut sans hériter du solo", () => {
  const multiplayerGame = createMultiplayerRoomGame();
  assert.equal(multiplayerGame.tributes.length, 0);
  assert.equal(multiplayerGame.settings.tributeLimit, 2);
  assert.equal(multiplayerGame.simulation, null);
  assert.equal(multiplayerGame.settings.weather, true);
});

test("une nouvelle salle multijoueur n'importe aucun personnage de la sauvegarde locale", () => {
  const offlineGame = {
    ...createInitialGame(),
    settings: { ...DEFAULT_SETTINGS, tributeLimit: 13 },
    tributes: makeTributes(13),
    simulation: null
  };
  const roomGame = createMultiplayerRoomGame();
  assert.equal(offlineGame.tributes.length, 13);
  assert.equal(offlineGame.settings.tributeLimit, 13);
  assert.deepEqual(roomGame.tributes, []);
  assert.equal(roomGame.settings.tributeLimit, 2);
  assert.equal(roomGame.simulation, null);
});

test("une salle en ligne avec deux personnages créés lance exactement deux tributs", () => {
  let roomGame = createMultiplayerRoomGame();
  for (let index = 0; index < 2; index += 1) {
    roomGame = registerPlayerTribute(roomGame, {
      ...emptyTribute(index + 1),
      id: "online-player-" + (index + 1),
      name: "Joueur en ligne " + (index + 1)
    });
  }
  assert.equal(roomGame.settings.tributeLimit, 2);
  assert.equal(roomGame.tributes.length, 2);
  const simulation = startSimulation(roomGame.tributes.filter((tribute) => tribute.selectedForGame));
  assert.equal(simulation.roster.length, 2);
  assert.deepEqual(simulation.roster.map((entry) => entry.tributeId), ["online-player-1", "online-player-2"]);
});

test("les joueurs remplacent automatiquement les emplacements vides des 12 tributs", () => {
  let game = createInitialGame();
  for (let index = 0; index < 12; index += 1) {
    game = registerPlayerTribute(game, {
      ...emptyTribute((index % 12) + 1),
      id: "player-" + (index + 1),
      name: "Personnage " + (index + 1)
    });
  }
  assert.equal(game.tributes.length, 12);
  assert.equal(game.settings.tributeLimit, 12);
  assert.equal(game.tributes.filter((entry) => entry.selectedForGame).length, 12);
  assert.deepEqual(game.tributes.map((entry) => entry.name), Array.from({ length: 12 }, (_, index) => "Personnage " + (index + 1)));
});

test("le 13e joueur rejoint automatiquement l'arène et augmente la limite sans écraser un personnage", () => {
  let game = createInitialGame();
  for (let index = 0; index < 13; index += 1) {
    game = registerPlayerTribute(game, {
      ...emptyTribute((index % 12) + 1),
      id: "player-" + (index + 1),
      name: "Personnage " + (index + 1)
    });
  }
  assert.equal(game.tributes.length, 13);
  assert.equal(game.settings.tributeLimit, 13);
  assert.equal(game.tributes.filter((entry) => entry.selectedForGame).length, 13);
  assert.ok(game.tributes.some((entry) => entry.id === "player-13" && entry.selectedForGame));
});

test("modifier un personnage joueur met à jour son slot sans créer de doublon", () => {
  const first = { ...emptyTribute(4), id: "player-edit", name: "Avant" };
  const initial = registerPlayerTribute(createInitialGame(), first);
  const updated = registerPlayerTribute(initial, { ...first, name: "Après", description: "Fiche mise à jour" });
  assert.equal(updated.tributes.length, initial.tributes.length);
  assert.equal(updated.tributes.filter((entry) => entry.id === "player-edit").length, 1);
  assert.equal(updated.tributes.find((entry) => entry.id === "player-edit")?.name, "Après");
});

test("les trois modes ne créent ni carte tactique ni coordonnées de position des tributs", () => {
  for (const origin of ["solo", "creative", "multijoueur"]) {
    const tributes = makeTributes(6);
    const simulation = startSimulation(
      tributes,
      new Date("2026-12-11T12:00:00.000Z"),
      seededRandom(20261211),
      true,
      { origin }
    );

    assert.equal(Object.hasOwn(simulation.arena, "tacticalMap"), false);
    assert.ok(simulation.roster.every((entry) =>
      !Object.hasOwn(entry, "mapX") &&
      !Object.hasOwn(entry, "mapY") &&
      !Object.hasOwn(entry, "mapCellX") &&
      !Object.hasOwn(entry, "mapCellY")
    ));

    const legacy = JSON.parse(JSON.stringify({
      ...createInitialGame(),
      tributes,
      simulation: {
        ...simulation,
        arena: { ...simulation.arena, tacticalMap: { seed: 1, width: 1, height: 1, cells: [], terrainTypes: [] } },
        roster: simulation.roster.map((entry) => ({ ...entry, mapX: 35, mapY: 70, mapCellX: 4, mapCellY: 8 }))
      }
    }));
    const restored = parseGame(legacy).simulation;
    assert.ok(restored, "une ancienne sauvegarde doit rester chargeable");
    assert.equal(Object.hasOwn(restored.arena, "tacticalMap"), false);
    assert.ok(restored.roster.every((entry) =>
      !Object.hasOwn(entry, "mapX") &&
      !Object.hasOwn(entry, "mapY") &&
      !Object.hasOwn(entry, "mapCellX") &&
      !Object.hasOwn(entry, "mapCellY")
    ));
  }
});


test("le rythme de narration accélère après un choc et ralentit après une scène d'alliance", () => {
  const tributes = makeTributes(6);
  const base = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), () => 0.5, true, { origin: "solo" });
  const slowState = {
    ...base,
    events: [...base.events, { ...base.events[0], id: "slow-scene", sequence: 2, outcome: "alliance", definitionId: "night_confession" }]
  };
  const fastState = {
    ...base,
    events: [...base.events, { ...base.events[0], id: "fast-scene", sequence: 2, outcome: "elimination", definitionId: "day_clash" }]
  };
  assert.ok(getNextEventIntervalSeconds(15, slowState) > 15);
  assert.ok(getNextEventIntervalSeconds(15, fastState) < 15);
});

test("la bibliothèque contient des trahisons et des interventions de l'arène qui ont des effets réels", () => {
  assert.ok(EVENT_LIBRARY.length >= 50);
  assert.ok(EVENT_LIBRARY.some((event) => event.requiresAlliance && event.breakAlliance));
  assert.ok(EVENT_LIBRARY.some((event) => event.effect === "catastrophe" && event.catastrophe === "mutts"));
  assert.ok(EVENT_LIBRARY.some((event) => event.effect === "catastrophe" && event.catastrophe === "brouillard"));
  assert.ok(EVENT_LIBRARY.some((event) => event.effect === "cadeau" && event.phase === "ravitaillement"), "les sponsors peuvent soutenir les districts sans mentor joueur");
});

test("les sponsors peuvent envoyer automatiquement des cadeaux aux autres districts en Solo et Créatif, jamais au district du mentor", () => {
  const tributes = makeTributes(12);
  for (const origin of ["solo", "creative"]) {
    let foundDelivery = false;
    for (let seed = 1; seed <= 45 && !foundDelivery; seed += 1) {
      const random = seededRandom(seed * 917);
      let state = startSimulation(
        tributes,
        new Date("2026-12-11T12:00:00.000Z"),
        random,
        true,
        {
          origin,
          mentorDistrict: 1,
          ...(origin === "solo" ? { memorialEligibleTributeIds: [tributes[0].id] } : {})
        }
      );
      for (let tick = 0; tick < 160 && state.status === "running" && !foundDelivery; tick += 1) {
        const before = state.sponsorship.deliveries.length;
        state = advanceSimulation(state, tributes, random, new Date("2026-12-11T12:00:00.000Z"));
        if (state.sponsorship.deliveries.length > before) {
          foundDelivery = true;
          const delivery = state.sponsorship.deliveries.at(-1);
          const recipient = tributes.find((tribute) => tribute.id === delivery.tributeId);
          assert.ok(recipient);
          assert.notEqual(recipient.district, 1, origin + " : le mentor ne reçoit jamais de colis automatique");
          assert.equal(delivery.mentorName, "Mécènes du Capitole");
          assert.equal(delivery.cost, 0);
          assert.ok(state.roster.find((entry) => entry.tributeId === delivery.tributeId)?.sponsorItems.includes(delivery.giftId));
          assert.ok(state.events.some((event) => event.id === delivery.id && event.outcome === "cadeau_sponsor"));
        }
      }
    }
    assert.ok(foundDelivery, origin + " : un cadeau automatique devrait arriver à un autre district pendant les simulations testées");
  }
});

test("en multijoueur, aucun cadeau sponsor automatique ne remplace les décisions des autres mentors joueurs", () => {
  const tributes = makeTributes(12);
  const random = seededRandom(20261211);
  let state = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), random, true, { origin: "multijoueur" });
  for (let tick = 0; tick < 140 && state.status === "running"; tick += 1) {
    state = advanceSimulation(state, tributes, random, new Date("2026-12-11T12:00:00.000Z"));
  }
  assert.equal(state.sponsorship.deliveries.length, 0);
  assert.ok(!state.events.some((event) => event.outcome === "cadeau_sponsor"));
});

test("les interventions des maîtres du jeu touchent plusieurs tributs sans créer de carte de positions", () => {
  const tributes = makeTributes(24);
  let foundIncident = false;
  for (let seed = 1; seed <= 40 && !foundIncident; seed += 1) {
    const random = seededRandom(seed * 1237);
    let state = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), random, true, { origin: "creative" });
    for (let tick = 0; tick < 150 && state.status === "running"; tick += 1) {
      const before = state.events.length;
      state = advanceSimulation(state, tributes, random, new Date("2026-12-11T12:00:00.000Z"));
      const event = state.events.length > before ? state.events[state.events.length - 1] : undefined;
      if (event?.definitionId.startsWith("arena_gamemaker_")) {
        foundIncident = true;
        assert.ok(event.participantIds.length >= 2);
        assert.ok(event.text.trim().length > 40);
        assert.ok(event.participantIds.every((id) => tributes.some((tribute) => tribute.id === id)));
        assert.ok(state.roster.some((entry) => event.participantIds.includes(entry.tributeId) && (!entry.alive || entry.condition === "blesse")));
      }
    }
  }
  assert.ok(foundIncident, "une intervention d'arène devrait survenir dans les simulations testées");
});

test("les envois sponsor automatiques restent désactivés en multijoueur où les mentors choisissent les colis", () => {
  const tributes = makeTributes(12);
  const random = seededRandom(20261211);
  let state = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), random, true, { origin: "multijoueur" });
  for (let tick = 0; tick < 120 && state.status === "running"; tick += 1) {
    state = advanceSimulation(state, tributes, random, new Date("2026-12-11T12:00:00.000Z"));
  }
  assert.equal(state.sponsorship.deliveries.length, 0);
  assert.ok(!state.events.some((event) => event.definitionId === "supply_drop" && event.outcome === "cadeau_sponsor"));
});
