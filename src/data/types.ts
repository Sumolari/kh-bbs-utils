// The types of the Birth by Sleep data: ids, names and records. The data itself is in the other
// files of this folder.

export type LocalizableString = Record<"es" | "en", string>;

export enum CommandId {
  aceroAlado = "aceroAlado",
  acosarrayos = "acosarrayos",
  aero = "aero",
  aeroPlus = "aeroPlus",
  aeroPlusPlus = "aeroPlusPlus",
  alhajainilla = "alhajainilla",
  apagon = "apagon",
  arteCosmica = "arteCosmica",
  asaltoGelido = "asaltoGelido",
  aspirarDano = "aspirarDano",
  ataqueVeloz = "ataqueVeloz",
  atraccion = "atraccion",
  atraeNexoD = "atraeNexoD",
  atraerriquezas = "atraerriquezas",
  atraeVt = "atraeVt",
  auraDeAceros = "auraDeAceros",
  barreraElectro = "barreraElectro",
  barreraHielo = "barreraHielo",
  barreraOscura = "barreraOscura",
  barreraPiro = "barreraPiro",
  batacazo = "batacazo",
  bayaReal = "bayaReal",
  biodescarga = "biodescarga",
  bloqueo = "bloqueo",
  bloqueoCura = "bloqueoCura",
  bloqueoShock = "bloqueoShock",
  bloqueoTino = "bloqueoTino",
  bloqueoToxis = "bloqueoToxis",
  bombaDePulso = "bombaDePulso",
  buenaSuerte = "buenaSuerte",
  buscador = "buscador",
  canonArtema = "canonArtema",
  cargaDeFe = "cargaDeFe",
  cargaElectrica = "cargaElectrica",
  cargaFotonica = "cargaFotonica",
  cargaPirica = "cargaPirica",
  cargaPostrera = "cargaPostrera",
  cargaRobusta = "cargaRobusta",
  cargaUlterior = "cargaUlterior",
  catastrofe = "catastrofe",
  celebracion = "celebracion",
  ceroAbsoluto = "ceroAbsoluto",
  chispalimon = "chispalimon",
  chispaSonada = "chispaSonada",
  chorroIrisado = "chorroIrisado",
  ciclon = "ciclon",
  cisco = "cisco",
  ciscoVolatil = "ciscoVolatil",
  columnataI = "columnataI",
  columnataIi = "columnataIi",
  comboAereoPlus = "comboAereoPlus",
  comboFinalUp = "comboFinalUp",
  comboPlus = "comboPlus",
  confeti = "confeti",
  confu = "confu",
  copaGoofy = "copaGoofy",
  coraza = "coraza",
  corazaConfu = "corazaConfu",
  corazaCura = "corazaCura",
  corazaParo = "corazaParo",
  corazaTino = "corazaTino",
  cortabrisas = "cortabrisas",
  crujinueces = "crujinueces",
  cuadroDeMinas = "cuadroDeMinas",
  cuartelillo = "cuartelillo",
  cura = "cura",
  curaPlus = "curaPlus",
  curaPlusPlus = "curaPlusPlus",
  curaTotal = "curaTotal",
  curaTotalPlus = "curaTotalPlus",
  curaTotalPlusPlus = "curaTotalPlusPlus",
  curaUp = "curaUp",
  danzaIdeal = "danzaIdeal",
  defensor = "defensor",
  demolicion = "demolicion",
  descargaIgnea = "descargaIgnea",
  dichaHelada = "dichaHelada",
  dobleCrujido = "dobleCrujido",
  donalCosmico = "donalCosmico",
  dracohalito = "dracohalito",
  dulceRecuerdo = "dulceRecuerdo",
  electro = "electro",
  electroPlus = "electroPlus",
  electroPlusPlus = "electroPlusPlus",
  electroUp = "electroUp",
  elixir = "elixir",
  embestida = "embestida",
  enlace = "enlace",
  escudoDeMinas = "escudoDeMinas",
  esna = "esna",
  esnaTotal = "esnaTotal",
  espirocanon = "espirocanon",
  espiroiman = "espiroiman",
  estampida = "estampida",
  estocadaVeloz = "estocadaVeloz",
  estratosfera = "estratosfera",
  estrellaOscuraI = "estrellaOscuraI",
  estrellaOscuraIi = "estrellaOscuraIi",
  eter = "eter",
  exacerbacion = "exacerbacion",
  exilio = "exilio",
  expAlAndar = "expAlAndar",
  explosion = "explosion",
  extraExp = "extraExp",
  fabracadabra = "fabracadabra",
  fiebreDelOro = "fiebreDelOro",
  final = "final",
  finalAqua = "finalAqua",
  finalTerra = "finalTerra",
  finalVentus = "finalVentus",
  finArbitrario = "finArbitrario",
  finta = "finta",
  fogonazo = "fogonazo",
  freno = "freno",
  frutibolazo = "frutibolazo",
  fulgorAereoI = "fulgorAereoI",
  fulgorAereoIi = "fulgorAereoIi",
  fulgorAereoIii = "fulgorAereoIii",
  fulgorAereoIv = "fulgorAereoIv",
  fulgorDonal = "fulgorDonal",
  furiaCiclon = "furiaCiclon",
  furiaConfusion = "furiaConfusion",
  furiaLigadora = "furiaLigadora",
  furiaPirica = "furiaPirica",
  giroTronador = "giroTronador",
  glaciar = "glaciar",
  globoRecadero = "globoRecadero",
  golpeFinalUp = "golpeFinalUp",
  golpeOhana = "golpeOhana",
  golpeSanador = "golpeSanador",
  gravedad = "gravedad",
  gravedadPlus = "gravedadPlus",
  gravedadPlusPlus = "gravedadPlusPlus",
  hielo = "hielo",
  hieloPlus = "hieloPlus",
  hieloPlusPlus = "hieloPlusPlus",
  hieloUp = "hieloUp",
  hilaEncantos = "hilaEncantos",
  hilatiempo = "hilatiempo",
  hipotermia = "hipotermia",
  hojaAfortunada = "hojaAfortunada",
  hojaAturdidora = "hojaAturdidora",
  hojaDelDeseo = "hojaDelDeseo",
  hojaGelida = "hojaGelida",
  hojaSana = "hojaSana",
  hojaToxica = "hojaToxica",
  honraHeroica = "honraHeroica",
  ignicion = "ignicion",
  iman = "iman",
  imanPlus = "imanPlus",
  imanPlusPlus = "imanPlusPlus",
  impactoCritico = "impactoCritico",
  impactoGelido = "impactoGelido",
  impactoTelurico = "impactoTelurico",
  impulso = "impulso",
  impulsoAereo = "impulsoAereo",
  impulsoGelido = "impulsoGelido",
  impulsoSonico = "impulsoSonico",
  impulsoUmbrio = "impulsoUmbrio",
  juicioDeLamu = "juicioDeLamu",
  lanceUlterior = "lanceUlterior",
  libra = "libra",
  limiteTormenta = "limiteTormenta",
  lluviaMeteorica = "lluviaMeteorica",
  lluviaPirica = "lluviaPirica",
  lluviaPiroPlusPlus = "lluviaPiroPlusPlus",
  luzDesmedida = "luzDesmedida",
  magnetochoque = "magnetochoque",
  malosoPete = "malosoPete",
  marchaEterea = "marchaEterea",
  mazaPostrera = "mazaPostrera",
  mazazoAereo = "mazazoAereo",
  megafulgor = "megafulgor",
  meteo = "meteo",
  mieliebrina = "mieliebrina",
  minaAstuta = "minaAstuta",
  minimalia = "minimalia",
  morfeo = "morfeo",
  multivortice = "multivortice",
  nigrobruma = "nigrobruma",
  nigroPiroPlusPlus = "nigroPiroPlusPlus",
  nivosito = "nivosito",
  objetosUp = "objetosUp",
  omnielixir = "omnielixir",
  omnieter = "omnieter",
  omnipocion = "omnipocion",
  omnivoltaje = "omnivoltaje",
  ondaPostrera = "ondaPostrera",
  orbevortice = "orbevortice",
  pancea = "pancea",
  paro = "paro",
  paroPlus = "paroPlus",
  paroPlusPlus = "paroPlusPlus",
  pira = "pira",
  piro = "piro",
  piroembestida = "piroembestida",
  piroplaneador = "piroplaneador",
  piroPlus = "piroPlus",
  piroPlusPlus = "piroPlusPlus",
  pirotecnia = "pirotecnia",
  piroUp = "piroUp",
  planeador = "planeador",
  pocion = "pocion",
  poderDesatado = "poderDesatado",
  polvoDeDiamante = "polvoDeDiamante",
  poseTriunfal = "poseTriunfal",
  premiosNexoUp = "premiosNexoUp",
  premiosVtUp = "premiosVtUp",
  prisaMagica = "prisaMagica",
  provocacion = "provocacion",
  pulsoGalvanico = "pulsoGalvanico",
  pulsoMagicoI = "pulsoMagicoI",
  pulsoMagicoIi = "pulsoMagicoIi",
  pulsoMagicoIii = "pulsoMagicoIii",
  pulsoMagicoIv = "pulsoMagicoIv",
  pulsoUlterior = "pulsoUlterior",
  quiebrarrocas = "quiebrarrocas",
  ragnarok = "ragnarok",
  rayoCaprichoso = "rayoCaprichoso",
  rayoCelere = "rayoCelere",
  ruedaElectrica = "ruedaElectrica",
  ruedaIgnea = "ruedaIgnea",
  ruedaVeloz = "ruedaVeloz",
  sacrificio = "sacrificio",
  salto = "salto",
  saltoDeAltura = "saltoDeAltura",
  salvacion = "salvacion",
  salvaIgnea = "salvaIgnea",
  sanctus = "sanctus",
  sieteBondades = "sieteBondades",
  sismo = "sismo",
  sombraSonica = "sombraSonica",
  sorbeteDonal = "sorbeteDonal",
  sorpresaI = "sorpresaI",
  sorpresaIi = "sorpresaIi",
  subitoCaos = "subitoCaos",
  superplaneador = "superplaneador",
  tajoPiricoI = "tajoPiricoI",
  tajoPiricoIi = "tajoPiricoIi",
  tajoZaguero = "tajoZaguero",
  tardoPiroPlusPlus = "tardoPiroPlusPlus",
  teleportador = "teleportador",
  telurisis = "telurisis",
  tenue = "tenue",
  tiempoTrabado = "tiempoTrabado",
  tiroBurbuja = "tiroBurbuja",
  tiroCentella = "tiroCentella",
  tiroElectroPlusPlus = "tiroElectroPlusPlus",
  tiroEolico = "tiroEolico",
  tiroGelido = "tiroGelido",
  tiroMortifero = "tiroMortifero",
  tiroPremiado = "tiroPremiado",
  tornado = "tornado",
  toxis = "toxis",
  trascendencia = "trascendencia",
  trepacielos = "trepacielos",
  trioImplacable = "trioImplacable",
  tripleHieloPlusPlus = "tripleHieloPlusPlus",
  triplePiroPlusPlus = "triplePiroPlusPlus",
  trompoGoofy = "trompoGoofy",
  tronada = "tronada",
  tundaAerea = "tundaAerea",
  turboGoofy = "turboGoofy",
  ultimoArcano = "ultimoArcano",
  ultimoEstertor = "ultimoEstertor",
  ultrapocion = "ultrapocion",
  ultrarrecarga = "ultrarrecarga",
  unaVezMas = "unaVezMas",
  unicoArcano = "unicoArcano",
  venganza = "venganza",
  venidaHeroica = "venidaHeroica",
  viaLactea = "viaLactea",
  volcanopia = "volcanopia",
  voleaMagica = "voleaMagica",
  voleaUmbria = "voleaUmbria",
  voltereta = "voltereta",
  vtUp = "vtUp",
  vueloDoble = "vueloDoble",
  zantetsuken = "zantetsuken",
}

export enum SkillTypeId {
  type1 = "type1",
  type2 = "type2",
  type3 = "type3",
  type4 = "type4",
  type5 = "type5",
  type6 = "type6",
  type7 = "type7",
  type8 = "type8",
  type9 = "type9",
  type10 = "type10",
  type11 = "type11",
  type12 = "type12",
  type13 = "type13",
  type14 = "type14",
  type15 = "type15",
  type16 = "type16",
}

export enum CharacterId {
  aqua = "aqua",
  terra = "terra",
  ventus = "ventus",
}

export const ALL_CHARACTER_IDS = Object.values(CharacterId);

export enum CommandCategory {
  attack = "attack",
  magic = "magic",
  item = "item",
  support = "support",
  movement = "movement",
  defense = "defense",
  reprisal = "reprisal",
  shotlock = "shotlock",
  dLink = "dLink",
  finish = "finish",
  ability = "ability",
}

export const ALL_COMMAND_CATEGORIES = Object.values(CommandCategory);

// A character that is not a key cannot use the recipe.
export type PercentageByCharacter = Partial<Record<CharacterId, number>>;

export interface CommandSynthesisRecipe {
  result: CommandId;
  firstIngredient: CommandId;
  secondIngredient: CommandId;
  skillType: SkillTypeId;
  percentage: PercentageByCharacter;
}

export interface ShotlockSynthesisRecipe {
  result: CommandId;
  firstIngredient: CommandId;
  secondIngredient: CommandId;
  percentage: PercentageByCharacter;
}

export enum SkillIngredientId {
  cristalPuro = "cristalPuro",
  cristalTemporal = "cristalTemporal",
  cristalDeFuerza = "cristalDeFuerza",
  cristalDePoder = "cristalDePoder",
  cristalVital = "cristalVital",
  cristalVoraz = "cristalVoraz",
  cristalHermanador = "cristalHermanador",
}

export const ALL_SKILL_INGREDIENT_IDS = Object.values(SkillIngredientId);

export enum SkillId {
  aspirarDano = "aspirarDano",
  ataqueVeloz = "ataqueVeloz",
  atraccion = "atraccion",
  barreraElectro = "barreraElectro",
  barreraHielo = "barreraHielo",
  barreraOscura = "barreraOscura",
  barreraPiro = "barreraPiro",
  buenaSuerte = "buenaSuerte",
  comboAereoPlus = "comboAereoPlus",
  comboFinalUp = "comboFinalUp",
  comboPlus = "comboPlus",
  curaUp = "curaUp",
  defensor = "defensor",
  electroUp = "electroUp",
  expAlAndar = "expAlAndar",
  extraExp = "extraExp",
  golpeFinalUp = "golpeFinalUp",
  hieloUp = "hieloUp",
  hojaSana = "hojaSana",
  objetosUp = "objetosUp",
  piroUp = "piroUp",
  premiosNexoUp = "premiosNexoUp",
  premiosVtUp = "premiosVtUp",
  prisaMagica = "prisaMagica",
  ultimoEstertor = "ultimoEstertor",
  ultrarrecarga = "ultrarrecarga",
  unaVezMas = "unaVezMas",
  vtUp = "vtUp",
}

export type MeldConflictDetail =
  | { kind: "type"; khworld: SkillTypeId; khwiki: SkillTypeId }
  | {
      kind: "percentage" | "characters";
      khworld: PercentageByCharacter;
      khwiki: PercentageByCharacter;
    }
  | {
      kind: "ingredients";
      khwiki: readonly [CommandId, CommandId];
    }
  | { kind: "singleSource" };

export interface MeldConflict {
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  detail: MeldConflictDetail;
}

export type GameTestFinding =
  | "typeConfirmed"
  | "typeCorrected"
  | "ingredientsCorrected"
  | "recipeConfirmed";

export interface GameTest {
  character: CharacterId;
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  finding: GameTestFinding;
  // When the test used a crystal: the crystal, and the ability that the result got.
  crystal?: SkillIngredientId;
  ability?: SkillId;
  // What the test shows, and how sure it is.
  note: string;
}

// A recipe that only khwiki has. It stays out of the meld data until a game test confirms it.
export interface KhwikiOnlyRecipe extends CommandSynthesisRecipe {
  note: string;
}
